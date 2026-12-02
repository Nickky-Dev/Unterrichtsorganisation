import { o as Sun, u as Moon } from "../_libs/lucide-react.mjs";
import { a as useTheme } from "./router-BiwnkVDM.mjs";
import { h as cn } from "./ui-CYVKmbio.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/theme-toggle-BBwRJs_A.js
var import_jsx_runtime = require_jsx_runtime();
function ThemeToggle({ compact = false }) {
	const { theme, toggleTheme } = useTheme();
	const dark = theme === "dark";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: toggleTheme,
		"aria-pressed": dark,
		"aria-label": dark ? "Tagmodus aktivieren" : "Nachtmodus aktivieren",
		className: cn("flex items-center gap-3 rounded-xl border border-line bg-paper text-left transition-colors hover:border-pine/50", dark ? "hover:bg-paper" : "hover:bg-pine-soft", compact ? "min-h-11 px-2.5" : "min-h-14 w-full px-3"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("grid shrink-0 place-items-center rounded-lg bg-pine-soft text-pine", compact ? "size-8" : "size-9"),
				children: dark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "size-4" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm font-semibold text-ink",
					children: "Nachtmodus"
				}), !compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs text-muted",
					children: dark ? "Eingeschaltet" : "Dunkles Design aktivieren"
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: cn("flex h-6 w-11 shrink-0 items-center rounded-full p-1 transition-colors", dark ? "bg-pine" : "bg-line"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-4 rounded-full bg-sheet shadow-sm transition-transform", dark && "translate-x-5") })
			})
		]
	});
}
export { ThemeToggle as t };
