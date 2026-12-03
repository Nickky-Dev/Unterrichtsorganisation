import { useEffect } from "react";
import { create } from "zustand";
import type { AbteilungId, AntragForm, DbInfo, LoginCard, Persisted, RolePermissions, UserInput } from "@/lib/domain";
import {
  antragAction,
  createEntwurfPortal,
  deleteEntwurfPortal,
  deleteRolePortal,
  deleteUserPortal,
  loadPortal,
  loginPortal,
  logoutPortal,
  resetPortal,
  saveDatabasePortal,
  saveRolePortal,
  saveUserPortal,
  submitEntwurfPortal,
  updateEntwurfPortal,
} from "@/lib/portal.functions";
import type { AppPath } from "@/lib/domain";

export type { UserInput } from "@/lib/domain";

export type Err = { ok: false; error: string };
export type Ok = { ok: true; notificationWarning?: string };
export type Result = Ok | Err;

const empty = (): Persisted => ({
  users: [],
  roles: [],
  antraege: [],
  logs: [],
  nachrichten: [],
  seq: 0,
  sessionUserId: null,
});

const offline = (): Err => ({ ok: false, error: "Die Datenbank ist gerade nicht erreichbar." });

interface PortalState extends Persisted {
  ready: boolean;
  loadError: string;
  directory: LoginCard[];
  db: DbInfo | null;
  refresh: () => Promise<void>;
  login: (benutzername: string, passwort: string) => Promise<{ ok: true; to: AppPath } | Err>;
  logout: () => Promise<void>;
  resetDemo: () => Promise<Result>;
  saveUser: (input: UserInput, id?: string) => Promise<Result>;
  deleteUser: (id: string) => Promise<Result>;
  saveRole: (input: { bezeichnung: string; beschreibung: string; permissions: RolePermissions }, id?: string) => Promise<Result>;
  deleteRole: (id: string) => Promise<Result>;
  createEntwurf: (abteilungId: AbteilungId) => Promise<{ ok: true; id: string } | Err>;
  updateEntwurf: (id: string, patch: AntragForm) => Promise<Result>;
  deleteEntwurf: (id: string) => Promise<Result>;
  submitEntwurf: (id: string) => Promise<Result>;
  withdraw: (id: string, bemerkung: string) => Promise<Result>;
  setKFeld: (id: string, kFeld: boolean) => Promise<Result>;
  signAl: (id: string, bemerkung: string, kFeld: boolean) => Promise<Result>;
  reroute: (id: string, abteilungId: AbteilungId, bemerkung: string) => Promise<Result>;
  signSsl: (id: string, bemerkung: string) => Promise<Result>;
  approve: (id: string, bemerkung: string) => Promise<Result>;
  reject: (id: string, bemerkung: string) => Promise<Result>;
  signSek: (id: string, bemerkung: string) => Promise<Result>;
  rollback: (id: string, bemerkung: string) => Promise<Result>;
  kenntnis: (id: string) => Promise<Result>;
  markGelesen: (id: string) => Promise<void>;
  markAllGelesen: () => Promise<void>;
  saveDatabase: (bezeichnung: string, notiz: string) => Promise<Result>;
}

function apply(snap: { session: Persisted; directory: LoginCard[]; db: DbInfo | null }) {
  return {
    ...snap.session,
    directory: snap.directory,
    db: snap.db,
    ready: true,
    loadError: "",
  };
}

async function settle<T>(run: () => Promise<T>): Promise<T | Err> {
  try {
    return await run();
  } catch {
    return offline();
  }
}

export const usePortal = create<PortalState>()((set, get) => ({
  ...empty(),
  ready: false,
  loadError: "",
  directory: [],
  db: null,

  refresh: async () => {
    const res = await settle(() => loadPortal());
    if (!res || !("session" in res)) {
      set({ ready: true, loadError: "ok" in res ? res.error : offline().error });
      return;
    }
    set(apply(res));
  },

  login: async (benutzername, passwort) => {
    const res = await settle(() => loginPortal({ data: { benutzername, passwort } }));
    if (!("ok" in res) || !res.ok) return "ok" in res ? res : offline();
    set(apply(res.snap));
    return { ok: true, to: res.to };
  },

  logout: async () => {
    const res = await settle(() => logoutPortal());
    if ("ok" in res && res.ok) set(apply(res.snap));
    else set({ ...empty(), directory: get().directory, ready: true, sessionUserId: null });
  },

  resetDemo: async () => {
    const res = await settle(() => resetPortal());
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true };
  },

  saveUser: async (input, id) => {
    const res = await settle(() => saveUserPortal({ data: { input, id } }));
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true };
  },

  deleteUser: async (id) => {
    const res = await settle(() => deleteUserPortal({ data: { id } }));
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true };
  },

  saveRole: async (input, id) => {
    const res = await settle(() => saveRolePortal({ data: { ...input, id } }));
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true };
  },

  deleteRole: async (id) => {
    const res = await settle(() => deleteRolePortal({ data: { id } }));
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true };
  },

  createEntwurf: async (abteilungId) => {
    const res = await settle(() => createEntwurfPortal({ data: { abteilungId } }));
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true, id: res.id };
  },

  updateEntwurf: async (id, patch) => {
    const res = await settle(() => updateEntwurfPortal({ data: { id, patch } }));
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true };
  },

  deleteEntwurf: async (id) => {
    const res = await settle(() => deleteEntwurfPortal({ data: { id } }));
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true };
  },

  submitEntwurf: async (id) => {
    const res = await settle(() => submitEntwurfPortal({ data: { id } }));
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true, ...(res.notificationWarning ? { notificationWarning: res.notificationWarning } : {}) };
  },

  withdraw: (id, bemerkung) => action({ kind: "withdraw", id, bemerkung }),
  setKFeld: (id, kFeld) => action({ kind: "k", id, kFeld }),
  signAl: (id, bemerkung, kFeld) => action({ kind: "signAl", id, bemerkung, kFeld }),
  reroute: (id, abteilungId, bemerkung) => action({ kind: "reroute", id, abteilungId, bemerkung }),
  signSsl: (id, bemerkung) => action({ kind: "signSsl", id, bemerkung }),
  approve: (id, bemerkung) => action({ kind: "approve", id, bemerkung }),
  reject: (id, bemerkung) => action({ kind: "reject", id, bemerkung }),
  signSek: (id, bemerkung) => action({ kind: "signSek", id, bemerkung }),
  rollback: (id, bemerkung) => action({ kind: "rollback", id, bemerkung }),
  kenntnis: (id) => action({ kind: "kenntnis", id }),

  markGelesen: async (id) => {
    await action({ kind: "read", id });
  },

  markAllGelesen: async () => {
    await action({ kind: "readAll", id: "" });
  },

  saveDatabase: async (bezeichnung, notiz) => {
    const res = await settle(() => saveDatabasePortal({ data: { bezeichnung, notiz } }));
    if (!("ok" in res)) return offline();
    if (!res.ok) return res;
    set(apply(res.snap));
    return { ok: true };
  },
}));

async function action(data: {
  kind: string;
  id: string;
  bemerkung?: string;
  kFeld?: boolean;
  abteilungId?: AbteilungId;
}): Promise<Result> {
  const res = await settle(() => antragAction({ data }));
  if (!("ok" in res)) return offline();
  if (!res.ok) return res;
  usePortal.setState(apply(res.snap));
  return { ok: true, ...(res.notificationWarning ? { notificationWarning: res.notificationWarning } : {}) };
}

export function usePortalReady(): boolean {
  const ready = usePortal((s) => s.ready);
  const sessionUserId = usePortal((s) => s.sessionUserId);
  useEffect(() => {
    if (!ready) {
      void usePortal.getState().refresh();
      return;
    }
    if (!sessionUserId) return;

    let refreshing = false;
    const refreshIfVisible = async () => {
      if (document.visibilityState !== "visible" || refreshing) return;
      refreshing = true;
      try {
        await usePortal.getState().refresh();
      } finally {
        refreshing = false;
      }
    };

    const interval = window.setInterval(() => void refreshIfVisible(), 10_000);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [ready, sessionUserId]);
  return ready;
}

export function useSession() {
  const sessionUserId = usePortal((s) => s.sessionUserId);
  const users = usePortal((s) => s.users);
  const roles = usePortal((s) => s.roles);
  const user = users.find((item) => item.id === sessionUserId) ?? null;
  const role = user ? (roles.find((item) => item.id === user.rolleId) ?? null) : null;
  return { user, role };
}
