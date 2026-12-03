import { o as __toESM } from "../_runtime.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { b as statusLabel, x as statusTone } from "./domain-Bcv_dsHW.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as X } from "../_libs/lucide-react.mjs";
import { t as create } from "../_libs/zustand.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { a as DialogOverlay, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/ui-BwTACbxk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var loadPortal = createServerFn({ method: "POST" }).handler(createSsrRpc("2bbd13e5e6bc0ed2bca4781092bd12087a038746ff44fc75ac4a0be9f5fdc641"));
var loginPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("ca6d81f3a109da4ab6989aa058e601818eee455a45d003fc829c3bf122f32c27"));
var logoutPortal = createServerFn({ method: "POST" }).handler(createSsrRpc("f4ba6062a6173e304d82a8154f311367eae2269c098e6d0f905f41591511567e"));
var resetPortal = createServerFn({ method: "POST" }).handler(createSsrRpc("a859629eba58ead059dd3dbb77fe87e244b922503a910fb86ef6517c627ab2b4"));
var saveUserPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("6f64254923ed5117e43f579f2c52c75af65deda801eb9545432ca369f6d90ae6"));
var deleteUserPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("76d369e8b7cb9519cc73a6e0ac1811d46925d43ccb154837e67883a01a2804f4"));
var saveRolePortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("e59f8184c1edac0c20c03f757b4a904fbacc83611c0ca696a85f40de04a53568"));
var deleteRolePortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("a880ed542be60a35aaa3c8bdde066a627367b503d793ffdf600b2c05bd547b28"));
var createEntwurfPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("8373611da69309c54e95b2dfb52207e5701869eef4b5a8d1faabea9cd5fc02b9"));
var updateEntwurfPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("f0129cbd73d9fec400024df199b0361153156f162e80c7449c4a3bf1ee9fd6cb"));
var deleteEntwurfPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("4e60eac8f96963f9547339f8c180427c3e8250735f37c664db9ab0d9fac28b38"));
var submitEntwurfPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("5492304dc3700b992330081099b308b2e9ba34be6ccda3f52049772f60f6ec56"));
var antragAction = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("b80e186e47a58ab39cc72ad5c7977b69cfbba1255192df8e8b8d1c10c93b11e1"));
var saveDatabasePortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("9ac897d9a7655836d79b7048b3c4dd98ef93df6b7b3043c7a7becd1638162f58"));
var sendUntisManualTestPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("af238284979464eafe83fc2c05c964141729d99e449d6de02f1ed516394d8bba"));
var getUntisNotificationAdminDataPortal = createServerFn({ method: "POST" }).handler(createSsrRpc("e883f33c4291cffe0e9d5345fdbdba7da3093196864e020feecdd74620abaa83"));
var saveUntisNotificationSettingsPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("d18fbde4df1411b9d6b9fc5ad03caa9fee003999cb68ccefaae953af8129096c"));
var retryUntisNotificationPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("8b6085658556a79f18ca8c494da529b28cf60463bf19b2a70f55fe7eef9859ef"));
var empty = () => ({
	users: [],
	roles: [],
	antraege: [],
	logs: [],
	nachrichten: [],
	seq: 0,
	sessionUserId: null
});
var offline = () => ({
	ok: false,
	error: "Die Datenbank ist gerade nicht erreichbar."
});
function apply(snap) {
	return {
		...snap.session,
		directory: snap.directory,
		db: snap.db,
		ready: true,
		loadError: ""
	};
}
async function settle(run) {
	try {
		return await run();
	} catch {
		return offline();
	}
}
var usePortal = create()((set, get) => ({
	...empty(),
	ready: false,
	loadError: "",
	directory: [],
	db: null,
	refresh: async () => {
		const res = await settle(() => loadPortal());
		if (!res || !("session" in res)) {
			set({
				ready: true,
				loadError: "ok" in res ? res.error : offline().error
			});
			return;
		}
		set(apply(res));
	},
	login: async (benutzername, passwort) => {
		const res = await settle(() => loginPortal({ data: {
			benutzername,
			passwort
		} }));
		if (!("ok" in res) || !res.ok) return "ok" in res ? res : offline();
		set(apply(res.snap));
		return {
			ok: true,
			to: res.to
		};
	},
	logout: async () => {
		const res = await settle(() => logoutPortal());
		if ("ok" in res && res.ok) set(apply(res.snap));
		else set({
			...empty(),
			directory: get().directory,
			ready: true,
			sessionUserId: null
		});
	},
	resetDemo: async () => {
		const res = await settle(() => resetPortal());
		if (!("ok" in res)) return offline();
		if (!res.ok) return res;
		set(apply(res.snap));
		return { ok: true };
	},
	saveUser: async (input, id) => {
		const res = await settle(() => saveUserPortal({ data: {
			input,
			id
		} }));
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
		const res = await settle(() => saveRolePortal({ data: {
			...input,
			id
		} }));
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
		return {
			ok: true,
			id: res.id
		};
	},
	updateEntwurf: async (id, patch) => {
		const res = await settle(() => updateEntwurfPortal({ data: {
			id,
			patch
		} }));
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
		return {
			ok: true,
			...res.notificationWarning ? { notificationWarning: res.notificationWarning } : {}
		};
	},
	withdraw: (id, bemerkung) => action({
		kind: "withdraw",
		id,
		bemerkung
	}),
	setKFeld: (id, kFeld) => action({
		kind: "k",
		id,
		kFeld
	}),
	signAl: (id, bemerkung, kFeld) => action({
		kind: "signAl",
		id,
		bemerkung,
		kFeld
	}),
	reroute: (id, abteilungId, bemerkung) => action({
		kind: "reroute",
		id,
		abteilungId,
		bemerkung
	}),
	signSsl: (id, bemerkung) => action({
		kind: "signSsl",
		id,
		bemerkung
	}),
	approve: (id, bemerkung) => action({
		kind: "approve",
		id,
		bemerkung
	}),
	reject: (id, bemerkung) => action({
		kind: "reject",
		id,
		bemerkung
	}),
	signSek: (id, bemerkung) => action({
		kind: "signSek",
		id,
		bemerkung
	}),
	rollback: (id, bemerkung) => action({
		kind: "rollback",
		id,
		bemerkung
	}),
	kenntnis: (id) => action({
		kind: "kenntnis",
		id
	}),
	markGelesen: async (id) => {
		await action({
			kind: "read",
			id
		});
	},
	markAllGelesen: async () => {
		await action({
			kind: "readAll",
			id: ""
		});
	},
	saveDatabase: async (bezeichnung, notiz) => {
		const res = await settle(() => saveDatabasePortal({ data: {
			bezeichnung,
			notiz
		} }));
		if (!("ok" in res)) return offline();
		if (!res.ok) return res;
		set(apply(res.snap));
		return { ok: true };
	}
}));
async function action(data) {
	const res = await settle(() => antragAction({ data }));
	if (!("ok" in res)) return offline();
	if (!res.ok) return res;
	usePortal.setState(apply(res.snap));
	return {
		ok: true,
		...res.notificationWarning ? { notificationWarning: res.notificationWarning } : {}
	};
}
function usePortalReady() {
	const ready = usePortal((s) => s.ready);
	const sessionUserId = usePortal((s) => s.sessionUserId);
	(0, import_react.useEffect)(() => {
		if (!ready) {
			usePortal.getState().refresh();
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
		const interval = window.setInterval(() => void refreshIfVisible(), 1e4);
		document.addEventListener("visibilitychange", refreshIfVisible);
		return () => {
			window.clearInterval(interval);
			document.removeEventListener("visibilitychange", refreshIfVisible);
		};
	}, [ready, sessionUserId]);
	return ready;
}
function useSession() {
	const sessionUserId = usePortal((s) => s.sessionUserId);
	const users = usePortal((s) => s.users);
	const roles = usePortal((s) => s.roles);
	const user = users.find((item) => item.id === sessionUserId) ?? null;
	return {
		user,
		role: user ? roles.find((item) => item.id === user.rolleId) ?? null : null
	};
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var tones = {
	primary: "bg-pine text-sheet hover:bg-pine-deep",
	quiet: "border border-line bg-sheet text-ink hover:bg-paper",
	copper: "bg-copper text-sheet hover:bg-copper/90",
	danger: "border border-line bg-sheet text-copper hover:bg-copper-soft",
	ghost: "text-ink hover:bg-paper"
};
function buttonClass(tone = "primary", className) {
	return cn("inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors", "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine", "disabled:pointer-events-none disabled:opacity-40", tones[tone], className);
}
var fieldClass = "w-full rounded-lg border border-line bg-sheet px-3 text-base text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-pine";
function Button({ tone = "primary", className, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: buttonClass(tone, className),
		...props
	});
}
function Field({ label, hint, error, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mb-1.5 block text-sm font-semibold text-ink",
				children: label
			}),
			children,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-sm text-copper",
				children: error
			}) : null,
			!error && hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-sm text-muted",
				children: hint
			}) : null
		]
	});
}
function TextInput(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		...props,
		className: cn(fieldClass, "h-11", props.className)
	});
}
function TextArea(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		...props,
		className: cn(fieldClass, "min-h-32 py-2", props.className)
	});
}
function SelectInput(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		...props,
		className: cn(fieldClass, "h-11", props.className)
	});
}
var pill = {
	wait: "bg-copper-soft text-copper",
	ok: "bg-pine-soft text-pine",
	stop: "bg-copper-soft text-copper",
	draft: "bg-paper text-muted",
	mute: "bg-paper text-muted"
};
function StatusPill({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", pill[statusTone(status)]),
		children: statusLabel(status)
	});
}
function KMark({ title = "Feld K gesetzt" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		title,
		className: "inline-flex size-7 shrink-0 items-center justify-center rounded-sm border-2 border-copper font-display text-sm font-semibold text-copper",
		children: "K"
	});
}
function PageHeader({ title, lede, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6 flex flex-wrap items-end justify-between gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl",
				children: title
			}), lede ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted md:text-base",
				children: lede
			}) : null]
		}), children]
	});
}
function EmptyState({ title, text }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-dashed border-line bg-paper px-6 py-12 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-xl text-ink",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mx-auto mt-2 max-w-md text-sm text-muted",
			children: text
		})]
	});
}
function Panel({ children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: cn("rounded-2xl border border-line bg-sheet p-5 shadow-sm md:p-6", className),
		children
	});
}
function Modal({ open, onOpenChange, title, description, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-ink/40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed top-1/2 left-1/2 z-50 max-h-[min(100%-2rem,40rem)] w-[min(100%-1.5rem,32rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-line bg-sheet p-6 text-ink shadow-lg focus:outline-none",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
					className: "absolute top-4 right-4 inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-pine",
					"aria-label": "Schließen",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "pr-10 font-display text-2xl font-semibold",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: description ? "mt-2 text-sm text-muted" : "sr-only",
					children: description ?? title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5",
					children
				})
			]
		})] })
	});
}
function ConfirmDialog({ open, onOpenChange, title, body, confirmLabel, tone = "primary", onConfirm, children }) {
	const [bemerkung, setBemerkung] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (open) setBemerkung("");
	}, [open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
		open,
		onOpenChange,
		title,
		description: body,
		children: [
			children,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Bemerkung für das Protokoll",
				hint: "Optional",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
					value: bemerkung,
					onChange: (event) => setBemerkung(event.target.value),
					rows: 3
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex flex-wrap justify-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "quiet",
					onClick: () => onOpenChange(false),
					children: "Abbrechen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone,
					onClick: () => onConfirm(bemerkung),
					children: confirmLabel
				})]
			})
		]
	});
}
function DoubleConfirm({ open, onOpenChange, title, step1, step2, confirmLabel, onConfirm }) {
	const [step, setStep] = (0, import_react.useState)(1);
	const [bemerkung, setBemerkung] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (open) {
			setStep(1);
			setBemerkung("");
		}
	}, [open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
		open,
		onOpenChange,
		title,
		description: step === 1 ? step1 : step2,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mb-4 text-xs font-semibold tracking-wide text-muted uppercase",
				children: [
					"Bestätigung ",
					step,
					" von 2"
				]
			}),
			step === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Bemerkung für das Protokoll",
				hint: "Optional",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
					value: bemerkung,
					onChange: (event) => setBemerkung(event.target.value),
					rows: 3
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-pine-soft px-4 py-3 text-sm text-pine",
				children: "Der Vorgang wird erst jetzt geschrieben und kann nicht stillschweigend überschrieben werden."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex flex-wrap justify-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "quiet",
					onClick: () => {
						if (step === 2) setStep(1);
						else onOpenChange(false);
					},
					children: step === 2 ? "Zurück" : "Abbrechen"
				}), step === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => setStep(2),
					children: "Weiter"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => onConfirm(bemerkung),
					children: confirmLabel
				})]
			})
		]
	});
}
export { useSession as S, retryUntisNotificationPortal as _, Field as a, usePortal as b, PageHeader as c, StatusPill as d, TextArea as f, getUntisNotificationAdminDataPortal as g, cn as h, EmptyState as i, Panel as l, buttonClass as m, ConfirmDialog as n, KMark as o, TextInput as p, DoubleConfirm as r, Modal as s, Button as t, SelectInput as u, saveUntisNotificationSettingsPortal as v, usePortalReady as x, sendUntisManualTestPortal as y };
