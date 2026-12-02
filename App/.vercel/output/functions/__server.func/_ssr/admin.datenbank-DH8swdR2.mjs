import { o as __toESM } from "../_runtime.mjs";
import { g as Database } from "../_libs/lucide-react.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as Field, c as PageHeader, f as TextArea, g as usePortal, l as Panel, p as TextInput, t as Button } from "./ui-CYVKmbio.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin.datenbank-DH8swdR2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DatenbankPage() {
	const db = usePortal((s) => s.db);
	const [bezeichnung, setBezeichnung] = (0, import_react.useState)(db?.bezeichnung ?? "");
	const [notiz, setNotiz] = (0, import_react.useState)(db?.notiz ?? "");
	const [error, setError] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	const eigene = db?.quelle === "eigene";
	async function save() {
		setPending(true);
		setError("");
		const res = await usePortal.getState().saveDatabase(bezeichnung, notiz);
		setPending(false);
		if (!res.ok) {
			setError(res.error);
			return;
		}
		toast.success("Datenbank eingetragen.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-3xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "Datenbank",
				lede: "Hier trägst du deine Datenbank ein. Benutzer, Rollen und Anträge werden dort gespeichert — nicht nur in diesem Browser."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex size-11 shrink-0 items-center justify-center rounded-xl bg-pine-soft text-pine",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "size-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold text-ink",
					children: eigene ? "Eigene Datenbank verbunden" : "Vorschau-Datenbank aktiv"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: eigene ? "Die veröffentlichte App schreibt in deine Datenbank. Name und Notiz unten gehören zu diesem Datenbestand." : "Solange die App noch nicht veröffentlicht ist, liegt alles in einer eingebauten Postgres-Datenbank. Nach dem Veröffentlichen wird deine eigene Datenbank automatisch verbunden. Den Namen trägst du hier ein."
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3",
				children: (db?.tabellen ?? []).map((table) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl bg-paper px-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs font-semibold tracking-wide text-muted uppercase",
						children: table.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-1 font-display text-2xl font-semibold text-ink",
						children: table.zeilen
					})]
				}, table.name))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl font-semibold text-ink",
						children: "Datenbank eintragen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Zum Beispiel der Name deiner Schule. Neue Kollegen legst du danach unter Benutzerverwaltung an — die landen in derselben Datenbank."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-5 space-y-4",
						onSubmit: (event) => {
							event.preventDefault();
							save();
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Name der Datenbank",
								hint: "Pflicht, zum Beispiel BBZ Musterstadt",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									value: bezeichnung,
									onChange: (event) => setBezeichnung(event.target.value),
									placeholder: "BBZ Musterstadt",
									maxLength: 80
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Notiz",
								hint: "Optional. Wofür dieser Bestand gedacht ist.",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
									value: notiz,
									onChange: (event) => setNotiz(event.target.value),
									rows: 3,
									maxLength: 280,
									placeholder: "Produktivdaten Unterrichtsorganisation"
								})
							}),
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper",
								role: "alert",
								children: error
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								disabled: pending,
								children: pending ? "Wird gespeichert …" : "Datenbank eintragen"
							})
						]
					})
				]
			})
		]
	});
}
export { DatenbankPage as component };
