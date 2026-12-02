import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as Field, c as PageHeader, f as TextArea, g as usePortal, l as Panel, p as TextInput, s as Modal, t as Button } from "./ui-XgGFX66f.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin.rollen-_4rrKOi4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function RollenPage() {
	const roles = usePortal((s) => s.roles);
	const users = usePortal((s) => s.users);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [bezeichnung, setBezeichnung] = (0, import_react.useState)("");
	const [beschreibung, setBeschreibung] = (0, import_react.useState)("");
	const [remove, setRemove] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const open = creating || editing !== null;
	function openCreate() {
		setBezeichnung("");
		setBeschreibung("");
		setError("");
		setCreating(true);
	}
	function openEdit(role) {
		setBezeichnung(role.bezeichnung);
		setBeschreibung(role.beschreibung);
		setError("");
		setEditing(role);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Rollenverwaltung",
			lede: "Die sechs Systemrollen tragen den Workflow. Zusätzliche Rollen sind nur Bezeichnungen ohne eigene Rechte.",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: openCreate,
				children: "Neue Rolle"
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			className: "p-2 md:p-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-line",
				children: roles.map((role) => {
					const count = users.filter((user) => user.rolleId === role.id).length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center gap-3 px-2 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-semibold",
										children: [role.bezeichnung, role.systemRole ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-2 rounded-full bg-pine-soft px-2 py-0.5 text-xs font-semibold text-pine",
											children: "System"
										}) : null]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted",
										children: role.beschreibung || "Keine Beschreibung."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted",
										children: [count, " Benutzer"]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								tone: "quiet",
								onClick: () => openEdit(role),
								children: "Bearbeiten"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								tone: "danger",
								onClick: () => setRemove(role),
								disabled: role.systemRole !== null,
								children: "Löschen"
							})
						]
					}, role.id);
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
			open,
			onOpenChange: (next) => {
				if (!next) {
					setCreating(false);
					setEditing(null);
				}
			},
			title: editing ? "Rolle verwalten" : "Neue Rolle",
			description: "Bezeichnung und kurze Beschreibung der Aufgabe.",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Bezeichnung",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: bezeichnung,
							onChange: (event) => setBezeichnung(event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Beschreibung",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
							value: beschreibung,
							onChange: (event) => setBeschreibung(event.target.value),
							rows: 4
						})
					}),
					editing?.systemRole ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Systemrollen bleiben im Workflow, auch wenn Sie den Namen ändern."
					}) : null,
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper",
						children: error
					}) : null
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex justify-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "quiet",
					onClick: () => {
						setCreating(false);
						setEditing(null);
					},
					children: "Abbrechen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => {
						usePortal.getState().saveRole({
							bezeichnung,
							beschreibung
						}, editing?.id).then((res) => {
							if (!res.ok) {
								setError(res.error);
								return;
							}
							toast.success("Rolle gespeichert.");
							setCreating(false);
							setEditing(null);
						});
					},
					children: "Speichern"
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			open: remove !== null,
			onOpenChange: (next) => {
				if (!next) setRemove(null);
			},
			title: "Rolle löschen?",
			description: remove ? `Wollen Sie die Rolle „${remove.bezeichnung}“ löschen?` : "",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "quiet",
					onClick: () => setRemove(null),
					children: "Abbrechen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "copper",
					onClick: () => {
						if (!remove) return;
						const id = remove.id;
						setRemove(null);
						usePortal.getState().deleteRole(id).then((res) => {
							if (!res.ok) toast.error(res.error);
							else toast.success("Rolle gelöscht.");
						});
					},
					children: "Löschen"
				})]
			})
		})
	] });
}
export { RollenPage as component };
