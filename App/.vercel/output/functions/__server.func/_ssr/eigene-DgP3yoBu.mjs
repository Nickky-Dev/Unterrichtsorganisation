import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { a as antraegeFor, p as matchesQuery } from "./domain-Bcv_dsHW.mjs";
import { S as useSession, b as usePortal, c as PageHeader, i as EmptyState, l as Panel, p as TextInput } from "./ui-BwTACbxk.mjs";
import { t as AntragRows } from "./antrag-rows-C2qwiLDH.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/eigene-DgP3yoBu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EigenePage() {
	const { user, role } = useSession();
	const antraege = usePortal((s) => s.antraege);
	const [query, setQuery] = (0, import_react.useState)("");
	const items = (0, import_react.useMemo)(() => {
		if (!user || !role) return [];
		return antraegeFor(user, role, antraege, "own").filter((item) => matchesQuery(item, query));
	}, [
		user,
		role,
		antraege,
		query
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Eigene Anträge",
		lede: "Anträge, die Sie selbst gestellt haben. Die Prüfung läuft über die Abteilung, nicht über Ihre Leitungsrolle.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
			value: query,
			onChange: (event) => setQuery(event.target.value),
			placeholder: "Suche …",
			"aria-label": "Eigene Anträge durchsuchen",
			className: "w-full sm:w-64"
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
		className: "p-2 md:p-4",
		children: items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Noch keine eigenen Anträge",
			text: "Entwürfe finden Sie unter Entwürfe, abgeschickte Anträge erscheinen hier."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AntragRows, {
			items,
			kind: "antrag"
		})
	})] });
}
export { EigenePage as component };
