import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { a as antraegeFor, f as matchesQuery } from "./domain-Bhp50a9b.mjs";
import { c as PageHeader, g as usePortal, h as cn, i as EmptyState, l as Panel, p as TextInput, v as useSession } from "./ui-XgGFX66f.mjs";
import { t as AntragRows } from "./antrag-rows-D6NZm663.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/antraege-CbjgzMQM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AntraegePage() {
	const { user, role } = useSession();
	const antraege = usePortal((s) => s.antraege);
	const [query, setQuery] = (0, import_react.useState)("");
	const [scope, setScope] = (0, import_react.useState)("open");
	const queueRole = role?.systemRole === "al" || role?.systemRole === "ssl" || role?.systemRole === "sl" || role?.systemRole === "sekretariat";
	const items = (0, import_react.useMemo)(() => {
		if (!user || !role) return [];
		return antraegeFor(user, role, antraege, queueRole ? scope : "own").filter((item) => matchesQuery(item, query));
	}, [
		user,
		role,
		antraege,
		queueRole,
		scope,
		query
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: queueRole ? "Anträge" : "Meine Anträge",
			lede: queueRole ? "Offen zeigt nur Vorgänge, die auf Sie warten. Alle zeigt die übrigen sichtbaren Anträge." : "Ihre abgeschickten Anträge. Zurückziehen geht nur, solange die Abteilungsleitung noch nicht abgezeichnet hat.",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Suche nach Titel, Nummer, Klasse …",
				"aria-label": "Anträge durchsuchen",
				className: "w-full sm:w-72"
			})
		}),
		queueRole ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-4 flex gap-2",
			children: [["open", "Offen"], ["all", "Alle"]].map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setScope(value),
				className: cn("h-11 rounded-full px-4 text-sm font-semibold", scope === value ? "bg-pine text-sheet" : "border border-line bg-sheet text-ink"),
				children: label
			}, value))
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			className: "p-2 md:p-4",
			children: items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "Keine Anträge",
				text: query ? "Nichts passt zur Suche." : "Hier liegt gerade nichts, was Sie bearbeiten müssen."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AntragRows, {
				items,
				kind: "antrag"
			})
		})
	] });
}
export { AntraegePage as component };
