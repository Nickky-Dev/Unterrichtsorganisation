import { o as __toESM } from "../_runtime.mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { v as ChevronLeft } from "../_libs/lucide-react.mjs";
import { n as formatWhen } from "./format-t9EugPnN.mjs";
import { c as PageHeader, g as usePortal, l as Panel, m as buttonClass, v as useSession } from "./ui-CYVKmbio.mjs";
import { n as Route } from "./router-BiwnkVDM.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/nachrichten._id-CXS9Hbl3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NachrichtPage() {
	const { id } = Route.useParams();
	const { user } = useSession();
	const nachricht = usePortal((s) => s.nachrichten.find((item) => item.id === id));
	(0, import_react.useEffect)(() => {
		if (nachricht && user && nachricht.empfaengerId === user.id && !nachricht.gelesen) usePortal.getState().markGelesen(nachricht.id);
	}, [nachricht, user]);
	if (!nachricht || !user || nachricht.empfaengerId !== user.id) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl font-semibold",
			children: "Nachricht nicht gefunden"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Sie gehört nicht zu Ihrem Posteingang."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/posteingang",
			className: buttonClass("quiet", "mt-6"),
			children: "Zurück zum Posteingang"
		})
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-3xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/posteingang",
				className: "mb-4 inline-flex items-center gap-1 text-sm font-semibold text-pine",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4" }), "Posteingang"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: nachricht.titel,
				lede: formatWhen(nachricht.erstelltAm)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "whitespace-pre-wrap text-base leading-relaxed",
				children: nachricht.text
			}), nachricht.antragId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/antraege/$id",
				params: { id: nachricht.antragId },
				className: buttonClass("primary", "mt-6"),
				children: "Antrag öffnen"
			}) : null] })
		]
	});
}
export { NachrichtPage as component };
