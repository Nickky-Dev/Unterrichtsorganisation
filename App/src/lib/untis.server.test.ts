import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  sendUntisMessage,
  sendUntisWorkflowMessage,
  UntisDeliveryError,
  untisConfigFromEnv,
  type UntisConfig,
} from "./untis.server.ts";

const config: UntisConfig = {
  host: "tgbbz1-sb.webuntis.com",
  school: "tgbbz1-sb",
  tenantId: "2226600",
  schoolYearId: "44",
  user: "API_User",
  password: "do-not-log",
  client: "TestClient",
};

describe("WebUntis school-guide messaging", () => {
  it("reports a missing password without exposing its value", () => {
    assert.throws(
      () => untisConfigFromEnv({}),
      (error: unknown) =>
        error instanceof Error &&
        error.message.includes("UNTIS_PASSWORD"),
    );
  });

  it("uses saved tenant and school-year IDs ahead of environment defaults", () => {
    const resolved = untisConfigFromEnv(
      { UNTIS_PASSWORD: "test-password", UNTIS_TENANT_ID: "100", UNTIS_SCHOOL_YEAR_ID: "10" },
      { tenantId: "200", schoolYearId: "20" },
    );
    assert.equal(resolved.tenantId, "200");
    assert.equal(resolved.schoolYearId, "20");
  });

  it("logs safe diagnostics for rejected credentials without logging either credential", async () => {
    const records: unknown[][] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => records.push(args);
    const fetcher: typeof fetch = async () =>
      new Response(JSON.stringify({ error: { code: -8504, message: "Invalid credentials" } }), {
        status: 200,
      });

    try {
      await assert.rejects(
        sendUntisMessage(
          { recipientUserId: 37, subject: "Test", content: "Test" },
          { ...config, user: "private-test-user", password: "private-test-password " },
          fetcher,
        ),
        /WebUntis-Login fehlgeschlagen \(-8504\)/,
      );
    } finally {
      console.error = originalError;
    }

    assert.equal(records.length, 1);
    assert.equal(records[0][0], "[WebUntis] Authenticate rejected");
    assert.deepEqual(records[0][1], {
      httpStatus: 200,
      rpcErrorCode: -8504,
      usernameConfigured: true,
      passwordConfigured: true,
      passwordHasSurroundingWhitespace: true,
      clientConfigured: true,
    });
    assert.doesNotMatch(JSON.stringify(records), /private-test-user|private-test-password/);
  });

  it("performs login, token, multipart send and logout for one approved test ID", async () => {
    const calls: Request[] = [];
    const responses = [
      new Response(JSON.stringify({ result: { sessionId: "test-session" } }), { status: 200 }),
      new Response("eyJtest-token", { status: 200 }),
      new Response(JSON.stringify({ numberOfRecipients: 1 }), { status: 200 }),
      new Response(JSON.stringify({ result: null }), { status: 200 }),
    ];
    const fetcher: typeof fetch = async (input, init) => {
      calls.push(new Request(input, init));
      const response = responses.shift();
      assert.ok(response);
      return response;
    };

    const result = await sendUntisMessage(
      {
        recipientUserId: 37,
        subject: "Test",
        content: "Manuell ausgelöste Testnachricht.",
      },
      config,
      fetcher,
    );

    assert.deepEqual(result, { numberOfRecipients: 1 });
    assert.equal(calls.length, 4);
    assert.equal(new URL(calls[0].url).pathname, "/WebUntis/jsonrpc.do");
    assert.equal(new URL(calls[0].url).searchParams.get("school"), "tgbbz1-sb");
    assert.deepEqual(await calls[0].clone().json(), {
      id: "1",
      method: "authenticate",
      params: { user: "API_User", password: "do-not-log", client: "TestClient" },
      jsonrpc: "2.0",
    });

    assert.equal(new URL(calls[1].url).pathname, "/WebUntis/api/token/new");
    assert.equal(
      calls[1].headers.get("cookie"),
      'JSESSIONID=test-session; schoolname="_dGdiYnoxLXNi"; Tenant-Id="2226600"',
    );
    assert.equal(new URL(calls[2].url).pathname, "/WebUntis/api/rest/view/v2/messages/users");
    assert.equal(calls[2].headers.get("authorization"), "Bearer eyJtest-token");
    assert.equal(calls[2].headers.get("tenant-id"), "2226600");
    assert.equal(calls[2].headers.get("x-webuntis-api-school-year-id"), "44");
    assert.match(calls[2].headers.get("content-type") ?? "", /^multipart\/form-data; boundary=/);

    const form = await calls[2].formData();
    const part = form.get("request");
    assert.ok(part instanceof File);
    assert.equal(part.name, "blob");
    assert.equal(part.type, "application/json");
    assert.deepEqual(JSON.parse(await part.text()), {
      subject: "Test",
      content: "Manuell ausgelöste Testnachricht.",
      requestConfirmation: false,
      recipientUserIds: [37],
      oneDriveAttachments: [],
      forbidReply: true,
    });

    assert.equal(new URL(calls[3].url).pathname, "/WebUntis/jsonrpc.do");
    assert.equal(calls[3].headers.get("cookie"), "JSESSIONID=test-session");
    assert.deepEqual(await calls[3].clone().json(), {
      id: "2",
      method: "logout",
      params: {},
      jsonrpc: "2.0",
    });
  });

  it("sends a workflow notification to multiple configured IDs", async () => {
    const calls: Request[] = [];
    const responses = [
      new Response(JSON.stringify({ result: { sessionId: "workflow-session" } }), { status: 200 }),
      new Response("eyJworkflow-token", { status: 200 }),
      new Response(JSON.stringify({ numberOfRecipients: 2 }), { status: 200 }),
      new Response(JSON.stringify({ result: null }), { status: 200 }),
    ];
    const fetcher: typeof fetch = async (input, init) => {
      calls.push(new Request(input, init));
      const response = responses.shift();
      assert.ok(response);
      return response;
    };

    const result = await sendUntisWorkflowMessage(
      { recipientUserIds: [202, 203], subject: "Neuer Antrag", content: "Bitte prüfen." },
      config,
      fetcher,
    );

    assert.deepEqual(result, { numberOfRecipients: 2 });
    const form = await calls[2].formData();
    const part = form.get("request");
    assert.ok(part instanceof File);
    assert.deepEqual(JSON.parse(await part.text()).recipientUserIds, [202, 203]);
    assert.equal(calls.length, 4);
  });

  it("marks an interrupted workflow send as having an unknown delivery status", async () => {
    let call = 0;
    const fetcher: typeof fetch = async () => {
      call += 1;
      if (call === 1) return new Response(JSON.stringify({ result: { sessionId: "session" } }), { status: 200 });
      if (call === 2) return new Response("eyJtoken", { status: 200 });
      if (call === 3) throw new Error("transport details must not escape");
      return new Response(JSON.stringify({ result: null }), { status: 200 });
    };

    await assert.rejects(
      sendUntisWorkflowMessage(
        { recipientUserIds: [202], subject: "Neuer Antrag", content: "Bitte prüfen." },
        config,
        fetcher,
      ),
      (error: unknown) =>
        error instanceof UntisDeliveryError &&
        error.deliveryStatus === "unknown" &&
        !error.message.includes("transport details"),
    );
    assert.equal(call, 4);
  });

  it("rejects recipient IDs other than the two authorized test IDs before login", async () => {
    let calls = 0;
    const fetcher: typeof fetch = async () => {
      calls += 1;
      return new Response();
    };

    await assert.rejects(
      sendUntisMessage({ recipientUserId: 999, subject: "Test", content: "" }, config, fetcher),
      /nur die Empfänger-IDs 37 oder 136/,
    );
    assert.equal(calls, 0);
  });

  it("rejects an empty message before login", async () => {
    let calls = 0;
    const fetcher: typeof fetch = async () => {
      calls += 1;
      return new Response();
    };

    await assert.rejects(
      sendUntisMessage({ recipientUserId: 37, subject: "Test", content: "  " }, config, fetcher),
      /Nachrichtentext darf nicht leer sein/,
    );
    assert.equal(calls, 0);
  });

  it("attempts logout after a token error without exposing the session ID", async () => {
    const calls: Request[] = [];
    const responses = [
      new Response(JSON.stringify({ result: { sessionId: "private-session" } }), { status: 200 }),
      new Response("<html>anonym</html>", { status: 200 }),
      new Response(JSON.stringify({ result: null }), { status: 200 }),
    ];
    const fetcher: typeof fetch = async (input, init) => {
      calls.push(new Request(input, init));
      const response = responses.shift();
      assert.ok(response);
      return response;
    };

    await assert.rejects(
      sendUntisMessage({ recipientUserId: 136, subject: "Test", content: "Test" }, config, fetcher),
      (error: unknown) =>
        error instanceof Error &&
        error.message.includes("Kein WebUntis-Token") &&
        !error.message.includes("private-session"),
    );
    assert.equal(calls.length, 3);
    assert.equal(JSON.parse(await calls[2].clone().text()).method, "logout");
  });
});
