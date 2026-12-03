import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { l as defaultRolePermissions } from "./domain-Bcv_dsHW.mjs";
import { _ as usePortal, a as Field, c as PageHeader, f as TextArea, l as Panel, p as TextInput, s as Modal, t as Button, u as SelectInput } from "./ui-C3qJwcvy.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin.rollen-BRGNdlWf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAGE_OPTIONS = [
	{
		key: "inbox",
		label: "Posteingang"
	},
	{
		key: "applications",
		label: "Anträge"
	},
	{
		key: "drafts",
		label: "Entwürfe"
	},
	{
		key: "own",
		label: "Eigene Anträge"
	},
	{
		key: "logs",
		label: "Logdaten"
	}
];
var ACTION_OPTIONS = [
	{
		key: "editDraft",
		label: "Eigene Entwürfe bearbeiten"
	},
	{
		key: "withdraw",
		label: "Eigene Anträge zurückziehen"
	},
	{
		key: "saveK",
		label: "Feld K speichern"
	},
	{
		key: "signAl",
		label: "Als Abteilungsleitung abzeichnen"
	},
	{
		key: "reroute",
		label: "Anträge an andere Abteilungen umleiten"
	},
	{
		key: "signSsl",
		label: "Als stellvertretende Schulleitung abzeichnen"
	},
	{
		key: "approve",
		label: "Anträge genehmigen"
	},
	{
		key: "reject",
		label: "Anträge ablehnen"
	},
	{
		key: "rollbackSl",
		label: "Genehmigungen zurücknehmen"
	},
	{
		key: "rollbackSsl",
		label: "Rückgaben der stellvertretenden Schulleitung bearbeiten"
	},
	{
		key: "rollbackAl",
		label: "Rückgaben der Abteilungsleitung bearbeiten"
	},
	{
		key: "signSek",
		label: "Als Sekretariat abschließend abzeichnen"
	},
	{
		key: "kenntnis",
		label: "Ablehnungen zur Kenntnis nehmen"
	}
];
var VIEW_SCOPE_OPTIONS = [
	{
		value: "none",
		label: "Keine Anträge"
	},
	{
		value: "own",
		label: "Eigene Anträge"
	},
	{
		value: "department",
		label: "Eigene Abteilung"
	},
	{
		value: "all",
		label: "Alle Anträge"
	},
	{
		value: "completed",
		label: "Abgeschlossene und entschiedene Anträge"
	}
];
function RollenPage() {
	const roles = usePortal((s) => s.roles);
	const users = usePortal((s) => s.users);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [bezeichnung, setBezeichnung] = (0, import_react.useState)("");
	const [beschreibung, setBeschreibung] = (0, import_react.useState)("");
	const [permissions, setPermissions] = (0, import_react.useState)(() => defaultRolePermissions(null));
	const [remove, setRemove] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const open = creating || editing !== null;
	function openCreate() {
		setBezeichnung("");
		setBeschreibung("");
		setPermissions(defaultRolePermissions(null));
		setError("");
		setCreating(true);
	}
	function openEdit(role) {
		setBezeichnung(role.bezeichnung);
		setBeschreibung(role.beschreibung);
		setPermissions({
			...role.permissions,
			pages: { ...role.permissions.pages },
			actions: { ...role.permissions.actions }
		});
		setError("");
		setEditing(role);
	}
	function closeEditor() {
		setCreating(false);
		setEditing(null);
		setError("");
	}
	const locked = editing?.systemRole === "admin";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Rollenverwaltung",
			lede: "Seitenzugriffe, Datensicht und Workflow-Rechte lassen sich je Rolle festlegen. Der Administrator bleibt geschützt.",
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
			description: "Bezeichnung, Seitenzugriff und Berechtigungen dieser Rolle.",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Sichtbare Anträge",
						hint: "Begrenzt zusätzlich, welche Anträge die Rolle öffnen und bearbeiten kann.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectInput, {
							value: permissions.viewScope,
							disabled: locked,
							onChange: (event) => setPermissions((current) => ({
								...current,
								viewScope: event.target.value
							})),
							children: VIEW_SCOPE_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: option.value,
								children: option.label
							}, option.value))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						disabled: locked,
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "mb-2 text-sm font-semibold",
							children: "Seitenzugriff"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-2 sm:grid-cols-2",
							children: PAGE_OPTIONS.map(({ key, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									className: "size-4 accent-pine",
									checked: permissions.pages[key],
									onChange: (event) => setPermissions((current) => ({
										...current,
										pages: {
											...current.pages,
											[key]: event.target.checked
										}
									}))
								}), label]
							}, key))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						disabled: locked,
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "mb-2 text-sm font-semibold",
								children: "Antragsrechte"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									className: "size-4 accent-pine",
									checked: permissions.createAntrag,
									onChange: (event) => setPermissions((current) => ({
										...current,
										createAntrag: event.target.checked
									}))
								}), "Anträge erstellen"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-2 sm:grid-cols-2",
								children: ACTION_OPTIONS.map(({ key, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "size-4 accent-pine",
										checked: permissions.actions[key],
										onChange: (event) => setPermissions((current) => ({
											...current,
											actions: {
												...current.actions,
												[key]: event.target.checked
											}
										}))
									}), label]
								}, key))
							})
						]
					}),
					locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Rechte der Administrator-Rolle können nicht geändert werden."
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
					onClick: closeEditor,
					children: "Abbrechen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => {
						usePortal.getState().saveRole({
							bezeichnung,
							beschreibung,
							permissions
						}, editing?.id).then((res) => {
							if (!res.ok) {
								setError(res.error);
								return;
							}
							toast.success("Rolle gespeichert.");
							closeEditor();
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
