import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canView,
  capabilities,
  antraegeFor,
  defaultRolePermissions,
  needsAction,
  parseRolePermissions,
  pathAllowed,
  type Antrag,
  type Benutzer,
  type Rolle,
  type RolePermissions,
} from "./domain.ts";

function makeUser(overrides: Partial<Benutzer> = {}): Benutzer {
  return {
    id: "u-al",
    benutzername: "al",
    passwort: "hash",
    vorname: "Ada",
    nachname: "Muster",
    email: "ada@example.test",
    rolleId: "r-al",
    abteilungId: "emt",
    ...overrides,
  };
}

function makeRole(
  systemRole: Rolle["systemRole"],
  permissions = defaultRolePermissions(systemRole),
): Rolle {
  return {
    id: "r-test",
    bezeichnung: "Testrolle",
    beschreibung: "",
    systemRole,
    permissions,
  };
}

function makeAntrag(overrides: Partial<Antrag> = {}): Antrag {
  return {
    id: "a-1",
    nummer: "A-1",
    erstellerId: "u-lehrer",
    erstellerName: "Lehrkraft",
    abteilungId: "emt",
    anlass: "Exkursion",
    titel: "Testantrag",
    beschreibung: "Eine ausreichende Beschreibung.",
    klasse: "12a",
    datum: "2026-12-12",
    raum: "",
    stunden: "2",
    partner: "",
    kFeld: false,
    alKenntnis: false,
    status: "beim_sl",
    erstelltAm: "2026-12-01T10:00:00.000Z",
    aktualisiertAm: "2026-12-01T10:00:00.000Z",
    ...overrides,
  };
}

describe("role permissions", () => {
  it("keeps the existing system-role defaults", () => {
    assert.equal(defaultRolePermissions("al").actions.signAl, true);
    assert.equal(defaultRolePermissions("al").actions.approve, false);
    assert.equal(defaultRolePermissions("sl").actions.approve, true);
    assert.equal(defaultRolePermissions("sekretariat").viewScope, "completed");
    assert.equal(defaultRolePermissions(null).viewScope, "own");
  });

  it("gates workflow actions by configured rights, data scope, and status", () => {
    const user = makeUser();
    const request = makeAntrag();
    const sl = makeRole("sl");
    assert.equal(capabilities(user, sl, request).approve, true);

    const withoutApprove: RolePermissions = {
      ...sl.permissions,
      actions: { ...sl.permissions.actions, approve: false },
    };
    assert.equal(capabilities(user, makeRole("sl", withoutApprove), request).approve, false);
    assert.equal(
      capabilities(user, sl, makeAntrag({ status: "beim_ssl" })).approve,
      false,
    );

    const ownOnly: RolePermissions = { ...sl.permissions, viewScope: "own" };
    assert.equal(capabilities(user, makeRole("sl", ownOnly), request).approve, false);

    const secretaryPermissions = {
      ...defaultRolePermissions("sekretariat"),
      actions: { ...defaultRolePermissions("sekretariat").actions, signAl: true },
    };
    const secretary = makeRole("sekretariat", secretaryPermissions);
    assert.equal(
      capabilities(
        user,
        secretary,
        makeAntrag({ erstellerId: user.id, status: "beim_al" }),
      ).signAl,
      false,
    );
  });

  it("limits record visibility and page routes to the configured scope", () => {
    const user = makeUser();
    const al = makeRole("al");
    assert.equal(canView(user, al, makeAntrag()), true);
    assert.equal(canView(user, al, makeAntrag({ abteilungId: "ipt" })), false);
    assert.equal(pathAllowed("/antraege/a-1", al), true);
    assert.equal(pathAllowed("/log", al), false);

    const withLogs: RolePermissions = {
      ...al.permissions,
      pages: { ...al.permissions.pages, logs: true },
    };
    assert.equal(pathAllowed("/log", makeRole("al", withLogs)), true);
    assert.equal(pathAllowed("/admin/rollen", makeRole("al", withLogs)), false);
    assert.equal(pathAllowed("/admin/rollen", makeRole("admin")), true);
    assert.equal(pathAllowed("/log", makeRole("admin")), false);
  });

  it("only lists records allowed by the role's data scope", () => {
    const user = makeUser();
    const ownRequest = makeAntrag({ id: "own", erstellerId: user.id });
    const otherRequest = makeAntrag({ id: "other", abteilungId: "ipt" });
    const role = makeRole("lehrer");
    assert.deepEqual(
      antraegeFor(user, role, [ownRequest, otherRequest], "all").map((item) => item.id),
      ["own"],
    );
  });

  it("shows a request in the queue when any configured decision right applies", () => {
    const user = makeUser();
    const base = defaultRolePermissions("sl");
    const rejectOnly = {
      ...base,
      actions: { ...base.actions, approve: false, reject: true },
    };
    const rollbackOnly = {
      ...base,
      actions: { ...base.actions, approve: false, reject: false, rollbackSl: true },
    };
    assert.equal(needsAction(user, makeRole("sl", rejectOnly), makeAntrag()), true);
    assert.equal(
      needsAction(user, makeRole("sl", rollbackOnly), makeAntrag({ status: "genehmigt" })),
      true,
    );
  });

  it("validates permission payloads before accepting them", () => {
    const permissions = defaultRolePermissions(null);
    assert.deepEqual(parseRolePermissions(permissions), permissions);
    assert.equal(parseRolePermissions({ ...permissions, actions: {} }), null);
  });
});
