import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as ChevronRight, a as Trash2 } from "../_libs/lucide-react.mjs";
import { i as abteilungOf } from "./domain-Bhp50a9b.mjs";
import { n as formatWhen, t as formatDay } from "./format-t9EugPnN.mjs";
import { d as StatusPill, o as KMark } from "./ui-XgGFX66f.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/antrag-rows-D6NZm663.js
var import_jsx_runtime = require_jsx_runtime();
function AntragRows({ items, kind, onDelete }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "divide-y divide-line",
		children: items.map((antrag) => {
			const dept = abteilungOf(antrag.abteilungId);
			const title = antrag.titel.trim() || "Ohne Titel";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-stretch gap-2 py-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: kind === "entwurf" ? "/entwuerfe/$id" : "/antraege/$id",
					params: { id: antrag.id },
					className: "flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-3 hover:bg-paper",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-xs text-muted",
											children: antrag.nummer
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-paper px-2 py-0.5 text-xs font-semibold text-ink",
											children: dept.kuerzel
										}),
										antrag.kFeld ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KMark, {}) : null
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate font-semibold text-ink",
									children: title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "truncate text-sm text-muted",
									children: [
										antrag.anlass || "Anlass offen",
										antrag.klasse ? ` · ${antrag.klasse}` : "",
										antrag.datum ? ` · ${formatDay(antrag.datum)}` : "",
										kind === "antrag" ? ` · ${antrag.erstellerName}` : ` · ${formatWhen(antrag.aktualisiertAm)}`
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, { status: antrag.status }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							className: "size-4 shrink-0 text-muted",
							"aria-hidden": "true"
						})
					]
				}), onDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onDelete(antrag),
					className: "inline-flex size-11 shrink-0 items-center justify-center self-center rounded-lg text-copper hover:bg-copper-soft focus-visible:outline-2 focus-visible:outline-pine",
					"aria-label": `${antrag.nummer} löschen`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
				}) : null]
			}, antrag.id);
		})
	});
}
export { AntragRows as t };
