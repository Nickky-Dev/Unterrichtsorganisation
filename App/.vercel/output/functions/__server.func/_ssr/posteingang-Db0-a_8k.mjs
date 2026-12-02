import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as formatWhen } from "./format-t9EugPnN.mjs";
import { c as PageHeader, g as usePortal, h as cn, i as EmptyState, l as Panel, t as Button, v as useSession } from "./ui-CYVKmbio.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/posteingang-Db0-a_8k.js
var import_jsx_runtime = require_jsx_runtime();
function PosteingangPage() {
	const { user } = useSession();
	const mine = usePortal((s) => s.nachrichten).filter((item) => item.empfaengerId === user?.id).sort((a, b) => b.erstelltAm.localeCompare(a.erstelltAm));
	const unread = mine.filter((item) => !item.gelesen).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Posteingang",
		lede: unread > 0 ? `${unread} ungelesene Nachricht${unread === 1 ? "" : "en"}.` : "Keine ungelesenen Nachrichten.",
		children: unread > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			tone: "quiet",
			onClick: () => void usePortal.getState().markAllGelesen(),
			children: "Alle gelesen"
		}) : null
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
		className: "p-2 md:p-3",
		children: mine.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Posteingang ist leer",
			text: "Sobald ein Antrag Ihre Station erreicht, liegt die Nachricht hier."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "divide-y divide-line",
			children: mine.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/nachrichten/$id",
				params: { id: item.id },
				className: cn("flex min-h-14 flex-col justify-center rounded-xl px-3 py-3 hover:bg-paper", !item.gelesen && "bg-pine-soft/60"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-2",
						children: [!item.gelesen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-2 rounded-full bg-copper",
							"aria-label": "Ungelesen"
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-ink",
							children: item.titel
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 line-clamp-2 text-sm text-muted",
						children: item.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 text-xs text-muted",
						children: formatWhen(item.erstelltAm)
					})
				]
			}) }, item.id))
		})
	})] });
}
export { PosteingangPage as component };
