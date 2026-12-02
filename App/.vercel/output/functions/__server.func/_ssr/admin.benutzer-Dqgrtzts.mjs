import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { d as fullName, t as ABTEILUNGEN } from "./domain-DfT7M38A.mjs";
import { a as Field, c as PageHeader, g as usePortal, h as cn, i as EmptyState, l as Panel, p as TextInput, s as Modal, t as Button, u as SelectInput } from "./ui-CYVKmbio.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin.benutzer-Dqgrtzts.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var empty = {
	benutzername: "",
	passwort: "",
	vorname: "",
	nachname: "",
	email: "",
	rolleId: "r-lehrer",
	abteilungId: "emt"
};
function BenutzerPage() {
	const users = usePortal((s) => s.users);
	const roles = usePortal((s) => s.roles);
	const [query, setQuery] = (0, import_react.useState)("");
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)(empty);
	const [remove, setRemove] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const visible = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return users.filter((user) => {
			const role = roles.find((item) => item.id === user.rolleId);
			return [
				user.benutzername,
				fullName(user),
				user.email,
				role?.bezeichnung ?? ""
			].join(" ").toLowerCase().includes(q);
		});
	}, [
		users,
		roles,
		query
	]);
	function openCreate() {
		setForm({
			...empty,
			rolleId: roles.find((item) => item.systemRole === "lehrer")?.id ?? roles[0]?.id ?? ""
		});
		setError("");
		setCreating(true);
	}
	function openEdit(user) {
		setForm({
			benutzername: user.benutzername,
			passwort: "",
			vorname: user.vorname,
			nachname: user.nachname,
			email: user.email,
			rolleId: user.rolleId,
			abteilungId: user.abteilungId
		});
		setError("");
		setEditing(user);
	}
	const role = roles.find((item) => item.id === form.rolleId);
	const departmentRequired = role?.systemRole === "al" || role?.permissions.viewScope === "department";
	const needsDept = departmentRequired || role?.systemRole === "lehrer";
	const dialogOpen = creating || editing !== null;
	async function save() {
		const res = await usePortal.getState().saveUser({
			...form,
			abteilungId: needsDept ? form.abteilungId : null
		}, editing?.id);
		if (!res.ok) {
			setError(res.error);
			return;
		}
		toast.success(editing ? "Benutzer gespeichert." : "Benutzer angelegt.");
		setCreating(false);
		setEditing(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Benutzerverwaltung",
			lede: "Zugänge für Lehre, Leitung und Sekretariat. Neue Personen werden in der Datenbank gespeichert, nicht nur in diesem Browser.",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Suche nach Benutzer …",
					"aria-label": "Benutzer suchen",
					className: "w-full sm:w-64"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: openCreate,
					children: "Neuer Benutzer"
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			className: "p-2 md:p-4",
			children: visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "Niemand gefunden",
				text: "Passen Sie die Suche an oder legen Sie einen Benutzer an."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-line",
				children: visible.map((user) => {
					const userRole = roles.find((item) => item.id === user.rolleId);
					const dept = user.abteilungId ? ABTEILUNGEN.find((item) => item.id === user.abteilungId)?.kuerzel : null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center gap-3 px-2 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: fullName(user)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted",
									children: [
										user.benutzername,
										" · ",
										userRole?.bezeichnung ?? "ohne Rolle",
										dept ? ` · ${dept}` : ""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								tone: "quiet",
								onClick: () => openEdit(user),
								children: "Bearbeiten"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								tone: "danger",
								onClick: () => setRemove(user),
								children: "Löschen"
							})
						]
					}, user.id);
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
			open: dialogOpen,
			onOpenChange: (open) => {
				if (!open) {
					setCreating(false);
					setEditing(null);
				}
			},
			title: editing ? "Benutzer verwalten" : "Neuer Benutzer",
			description: "Benutzername, Rolle und – bei Abteilungsleitung – die Abteilung.",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Vorname",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
								value: form.vorname,
								onChange: (event) => setForm({
									...form,
									vorname: event.target.value
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Nachname",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
								value: form.nachname,
								onChange: (event) => setForm({
									...form,
									nachname: event.target.value
								})
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Benutzername",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.benutzername,
							onChange: (event) => setForm({
								...form,
								benutzername: event.target.value
							}),
							autoComplete: "off"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "E-Mail",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							type: "email",
							value: form.email,
							onChange: (event) => setForm({
								...form,
								email: event.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Passwort",
						hint: editing ? "Leer lassen, um das bisherige Passwort zu behalten." : void 0,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							type: "text",
							value: form.passwort,
							onChange: (event) => setForm({
								...form,
								passwort: event.target.value
							}),
							autoComplete: "new-password"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Rolle",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectInput, {
							value: form.rolleId,
							onChange: (event) => setForm({
								...form,
								rolleId: event.target.value
							}),
							children: roles.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.bezeichnung
							}, item.id))
						})
					}),
					needsDept ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Abteilung",
						hint: departmentRequired ? "Für diese Rolle ist eine Abteilung erforderlich." : "Fachliche Heimat, optional für Lehrkräfte.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectInput, {
							value: form.abteilungId ?? "",
							onChange: (event) => setForm({
								...form,
								abteilungId: event.target.value || null
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: departmentRequired ? "Bitte auswählen" : "Keine"
							}), ABTEILUNGEN.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: item.id,
								children: [
									item.kuerzel,
									" · ",
									item.name
								]
							}, item.id))]
						})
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
					onClick: save,
					children: "Speichern"
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			open: remove !== null,
			onOpenChange: (open) => {
				if (!open) setRemove(null);
			},
			title: "Benutzer löschen?",
			description: remove ? `Wollen Sie den Nutzer „${fullName(remove)}“ löschen?` : "",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("flex justify-end gap-2"),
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
						usePortal.getState().deleteUser(id).then((res) => {
							if (!res.ok) toast.error(res.error);
							else toast.success("Benutzer gelöscht.");
						});
					},
					children: "Löschen"
				})]
			})
		})
	] });
}
export { BenutzerPage as component };
