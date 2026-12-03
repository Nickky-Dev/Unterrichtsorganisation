export interface UntisConfig {
  host: string;
  school: string;
  tenantId: string;
  schoolYearId: string;
  user: string;
  password: string;
  client: string;
}

export interface UntisManualMessage {
  recipientUserId: number;
  subject: string;
  content: string;
}

export interface UntisWorkflowMessage {
  recipientUserIds: number[];
  subject: string;
  content: string;
}

export interface UntisSendResult {
  numberOfRecipients: number;
  logoutWarning?: string;
}

export class UntisDeliveryError extends Error {
  readonly deliveryStatus: "failed" | "unknown";

  constructor(
    message: string,
    deliveryStatus: "failed" | "unknown",
  ) {
    super(message);
    this.name = "UntisDeliveryError";
    this.deliveryStatus = deliveryStatus;
  }
}

type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
type TenantSettings = { tenantId: string; schoolYearId: string };

const TEST_RECIPIENT_IDS = new Set([37, 136]);
const MIN_SEND_INTERVAL_MS = 1_200;
let sendQueue: Promise<void> = Promise.resolve();
let lastSendAt = 0;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function untisConfigFromEnv(
  env: Record<string, string | undefined> = process.env,
  tenantSettings?: TenantSettings,
): UntisConfig {
  if (!env.UNTIS_PASSWORD?.trim()) {
    throw new Error("WebUntis ist noch nicht konfiguriert. Es fehlt: UNTIS_PASSWORD.");
  }

  const host = (env.UNTIS_HOST?.trim() || "tgbbz1-sb.webuntis.com").toLowerCase();
  const school = env.UNTIS_SCHOOL?.trim() || "tgbbz1-sb";
  const tenantId = tenantSettings?.tenantId.trim() || env.UNTIS_TENANT_ID?.trim() || "2226600";
  const schoolYearId = tenantSettings?.schoolYearId.trim() || env.UNTIS_SCHOOL_YEAR_ID?.trim() || "44";
  const user = env.UNTIS_USER?.trim() || "API_User";
  if (!/^[a-z0-9.-]+$/.test(host) || !host.endsWith(".webuntis.com")) {
    throw new Error("UNTIS_HOST muss ein WebUntis-Host ohne https:// oder Pfad sein.");
  }
  if (!/^\d+$/.test(tenantId)) {
    throw new Error("UNTIS_TENANT_ID muss eine numerische Mandanten-ID sein.");
  }
  if (!/^\d+$/.test(schoolYearId)) {
    throw new Error("UNTIS_SCHOOL_YEAR_ID muss eine numerische Schuljahr-ID sein.");
  }

  return {
    host,
    school,
    tenantId,
    schoolYearId,
    user,
    password: env.UNTIS_PASSWORD,
    client: env.UNTIS_CLIENT?.trim() || "Unterrichtsorganisation-Elias",
  };
}

async function fetchResponse(
  fetcher: Fetcher,
  url: URL,
  init: RequestInit,
  failureMessage: string,
): Promise<Response> {
  try {
    return await fetcher(url, {
      ...init,
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error(`${failureMessage} (Zeitlimit erreicht).`);
    }
    throw new Error(failureMessage);
  }
}

async function readJson(response: Response, description: string): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error(`${description}: WebUntis lieferte keine gültige JSON-Antwort.`);
  }
  if (!isRecord(body)) {
    throw new Error(`${description}: WebUntis lieferte eine unerwartete Antwort.`);
  }
  return body;
}

function jsonRpcUrl(config: UntisConfig): URL {
  const url = new URL(`https://${config.host}/WebUntis/jsonrpc.do`);
  url.searchParams.set("school", config.school);
  return url;
}

function sessionCookie(config: UntisConfig, sessionId: string): string {
  const schoolCookie = `_${Buffer.from(config.school, "utf8").toString("base64")}`;
  return `JSESSIONID=${sessionId}; schoolname="${schoolCookie}"; Tenant-Id="${config.tenantId}"`;
}

async function login(config: UntisConfig, fetcher: Fetcher): Promise<string> {
  const response = await fetchResponse(
    fetcher,
    jsonRpcUrl(config),
    {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        id: "1",
        method: "authenticate",
        params: { user: config.user, password: config.password, client: config.client },
        jsonrpc: "2.0",
      }),
    },
    "Verbindung zum WebUntis-Login fehlgeschlagen.",
  );
  if (response.status !== 200) {
    console.error("[WebUntis] Authenticate request failed", {
      httpStatus: response.status,
    });
    throw new Error(`WebUntis-Login fehlgeschlagen (HTTP ${response.status}).`);
  }

  const body = await readJson(response, "WebUntis-Login fehlgeschlagen");
  if (isRecord(body.error)) {
    const code = body.error.code;
    const safeCode =
      typeof code === "number" && Number.isFinite(code)
        ? code
        : typeof code === "string" && /^-?\d+$/.test(code)
          ? Number(code)
          : null;
    console.error("[WebUntis] Authenticate rejected", {
      httpStatus: response.status,
      rpcErrorCode: safeCode,
      usernameConfigured: Boolean(config.user.trim()),
      passwordConfigured: Boolean(config.password.trim()),
      passwordHasSurroundingWhitespace: config.password !== config.password.trim(),
      clientConfigured: Boolean(config.client.trim()),
    });
    const hint =
      safeCode === -8504
        ? "Prüfe UNTIS_USER auf den exakten Login-Namen und UNTIS_PASSWORD auf Tippfehler oder Leerzeichen am Rand. UNTIS_CLIENT ist nur der Anwendungsname."
        : safeCode === -8500
          ? "Schulname prüfen."
          : "";
    throw new Error(`WebUntis-Login fehlgeschlagen (${safeCode ?? "unbekannter Fehler"}). ${hint}`.trim());
  }
  if (!isRecord(body.result) || typeof body.result.sessionId !== "string" || !body.result.sessionId) {
    console.error("[WebUntis] Authenticate response did not contain a session ID", {
      httpStatus: response.status,
    });
    throw new Error("WebUntis-Login fehlgeschlagen: Keine Session erhalten.");
  }
  return body.result.sessionId;
}

async function getToken(config: UntisConfig, sessionId: string, fetcher: Fetcher): Promise<string> {
  const url = new URL(`https://${config.host}/WebUntis/api/token/new`);
  const response = await fetchResponse(
    fetcher,
    url,
    { method: "GET", headers: { cookie: sessionCookie(config, sessionId) } },
    "Verbindung zum WebUntis-Token-Endpunkt fehlgeschlagen.",
  );
  const token = (await response.text()).trim();
  if (response.status !== 200 || !token.startsWith("eyJ")) {
    throw new Error(`Kein WebUntis-Token erhalten (HTTP ${response.status}); Session oder Cookie prüfen.`);
  }
  return token;
}

async function withSendRateLimit<T>(send: () => Promise<T>): Promise<T> {
  const previous = sendQueue;
  let release = () => {};
  sendQueue = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    const wait = lastSendAt + MIN_SEND_INTERVAL_MS - Date.now();
    if (wait > 0) await new Promise<void>((resolve) => setTimeout(resolve, wait));
    lastSendAt = Date.now();
    return await send();
  } finally {
    release();
  }
}

async function postMessage(
  config: UntisConfig,
  sessionId: string,
  token: string,
  message: UntisWorkflowMessage,
  fetcher: Fetcher,
): Promise<number> {
  const request = new FormData();
  request.append(
    "request",
    new Blob(
      [
        JSON.stringify({
          subject: message.subject.trim(),
          content: message.content,
          requestConfirmation: false,
          recipientUserIds: message.recipientUserIds,
          oneDriveAttachments: [],
          forbidReply: true,
        }),
      ],
      { type: "application/json" },
    ),
    "blob",
  );

  const url = new URL(`https://${config.host}/WebUntis/api/rest/view/v2/messages/users`);
  let response: Response;
  try {
    response = await fetchResponse(
      fetcher,
      url,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          cookie: sessionCookie(config, sessionId),
          "tenant-id": config.tenantId,
          "x-webuntis-api-school-year-id": config.schoolYearId,
          accept: "application/json",
        },
        body: request,
      },
      "Verbindung beim Nachrichtensenden unterbrochen.",
    );
  } catch {
    throw new UntisDeliveryError(
      "Verbindung beim Senden fehlgeschlagen; Versandstatus unklar. Prüfe WebUntis, bevor du erneut sendest.",
      "unknown",
    );
  }

  if (response.status === 401) {
    throw new UntisDeliveryError("WebUntis hat den Token abgelehnt (HTTP 401).", "failed");
  }
  if (response.status === 403) {
    throw new UntisDeliveryError("Der API_User darf vermutlich keine Mitteilungen senden (HTTP 403).", "failed");
  }
  if (response.status !== 200) {
    throw new UntisDeliveryError(
      `WebUntis-Nachricht fehlgeschlagen (HTTP ${response.status}). Versandstatus vor einem erneuten Versuch prüfen.`,
      response.status >= 500 ? "unknown" : "failed",
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await readJson(response, "WebUntis-Nachricht");
  } catch {
    throw new UntisDeliveryError(
      "WebUntis hat geantwortet, aber den Versand nicht eindeutig bestätigt. Versandstatus prüfen.",
      "unknown",
    );
  }
  if (typeof body.numberOfRecipients !== "number") {
    throw new UntisDeliveryError(
      "WebUntis hat geantwortet, aber den Versand nicht eindeutig bestätigt. Versandstatus prüfen.",
      "unknown",
    );
  }
  if (body.numberOfRecipients !== message.recipientUserIds.length) {
    throw new UntisDeliveryError(
      `WebUntis meldet ${body.numberOfRecipients} statt ${message.recipientUserIds.length} Empfänger. Versandstatus prüfen.`,
      "unknown",
    );
  }
  return body.numberOfRecipients;
}

async function logout(config: UntisConfig, sessionId: string, fetcher: Fetcher): Promise<void> {
  const response = await fetchResponse(
    fetcher,
    jsonRpcUrl(config),
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: `JSESSIONID=${sessionId}`,
      },
      body: JSON.stringify({
        id: "2",
        method: "logout",
        params: {},
        jsonrpc: "2.0",
      }),
    },
    "WebUntis-Abmeldung fehlgeschlagen.",
  );
  if (response.status !== 200) {
    throw new Error(`WebUntis-Abmeldung fehlgeschlagen (HTTP ${response.status}).`);
  }
}

export async function sendUntisMessage(
  message: UntisManualMessage,
  config: UntisConfig,
  fetcher: Fetcher = fetch,
): Promise<UntisSendResult> {
  if (!TEST_RECIPIENT_IDS.has(message.recipientUserId)) {
    throw new Error("Zum Testen sind laut Schul-Leitfaden nur die Empfänger-IDs 37 oder 136 erlaubt.");
  }
  return sendUntisWorkflowMessage(
    { recipientUserIds: [message.recipientUserId], subject: message.subject, content: message.content },
    config,
    fetcher,
  );
}

export async function sendUntisWorkflowMessage(
  message: UntisWorkflowMessage,
  config: UntisConfig,
  fetcher: Fetcher = fetch,
): Promise<UntisSendResult> {
  const recipientUserIds = [...new Set(message.recipientUserIds)];
  if (recipientUserIds.length === 0 || recipientUserIds.length > 100) {
    throw new Error("Für eine Untis-Nachricht müssen 1 bis 100 Empfänger-IDs angegeben sein.");
  }
  if (recipientUserIds.some((id) => !Number.isSafeInteger(id) || id < 1)) {
    throw new Error("Untis-Empfänger-IDs müssen positive Ganzzahlen sein.");
  }
  if (recipientUserIds.length !== message.recipientUserIds.length) {
    throw new Error("Die Empfänger-Liste enthält doppelte Untis-IDs.");
  }
  const subject = message.subject.trim();
  if (!subject || subject.length > 255) {
    throw new Error("Der Betreff muss zwischen 1 und 255 Zeichen lang sein.");
  }
  if (!message.content.trim()) {
    throw new Error("Der Nachrichtentext darf nicht leer sein.");
  }
  if (message.content.length > 16_000) {
    throw new Error("Der Nachrichtentext darf höchstens 16.000 Zeichen lang sein.");
  }

  let sessionId: string | null = null;
  let numberOfRecipients: number | null = null;
  let sendError: Error | null = null;
  try {
    sessionId = await login(config, fetcher);
    const token = await getToken(config, sessionId, fetcher);
    numberOfRecipients = await withSendRateLimit(() =>
      postMessage(config, sessionId!, token, { ...message, recipientUserIds, subject }, fetcher),
    );
  } catch (error) {
    sendError = error instanceof Error ? error : new Error("WebUntis-Versand fehlgeschlagen.");
  }

  let logoutWarning: string | undefined;
  if (sessionId) {
    try {
      await logout(config, sessionId, fetcher);
    } catch {
      logoutWarning = "Die Nachricht wurde gesendet, aber WebUntis-Abmeldung fehlgeschlagen.";
    }
  }

  if (sendError) {
    if (logoutWarning) {
      const message = `${sendError.message} Zusätzlich ist die WebUntis-Abmeldung fehlgeschlagen.`;
      if (sendError instanceof UntisDeliveryError) {
        throw new UntisDeliveryError(message, sendError.deliveryStatus);
      }
      throw new Error(message);
    }
    throw sendError;
  }
  if (numberOfRecipients === null) {
    throw new Error("WebUntis hat den Versand nicht bestätigt.");
  }
  return logoutWarning ? { numberOfRecipients, logoutWarning } : { numberOfRecipients };
}
