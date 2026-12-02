import { o as __toESM } from "../_runtime.mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { i as abteilungOf, v as statusLabel } from "./domain-Bhp50a9b.mjs";
import { n as formatWhen } from "./format-t9EugPnN.mjs";
import { c as PageHeader, g as usePortal, i as EmptyState, l as Panel, p as TextInput, t as Button } from "./ui-XgGFX66f.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/log-BPIXRDW7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cell(value) {
	if (/[;"\n\r]/.test(value)) return `"${value.replace(/"/g, "\"\"")}"`;
	return value;
}
function downloadCsv(filename, rows) {
	const body = rows.map((row) => row.map((value) => cell(value ?? "")).join(";")).join("\r\n");
	const blob = new Blob([`\uFEFF${body}`], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
function rowForAntrag(antrag) {
	const dept = abteilungOf(antrag.abteilungId);
	return [
		antrag.nummer,
		antrag.titel,
		antrag.anlass,
		dept.kuerzel,
		antrag.klasse,
		antrag.erstellerName,
		statusLabel(antrag.status),
		antrag.kFeld ? "ja" : "nein",
		antrag.erstelltAm,
		antrag.aktualisiertAm
	];
}
function LogPage() {
	const logs = usePortal((s) => s.logs);
	const antraege = usePortal((s) => s.antraege);
	const [query, setQuery] = (0, import_react.useState)("");
	const filtered = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		if (!q) return logs;
		return logs.filter((item) => [
			item.aktion,
			item.benutzerName,
			item.details,
			item.antragNummer ?? ""
		].join(" ").toLowerCase().includes(q));
	}, [logs, query]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Logdaten",
			lede: "Jede Anmeldung, Abzeichnung und Entscheidung bleibt hier stehen. Abgeschlossene Vorgänge werden nicht überschrieben.",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "quiet",
					onClick: () => downloadCsv("logdaten.csv", [[
						"Zeitpunkt",
						"Benutzer",
						"Aktion",
						"Antrag",
						"Details"
					], ...logs.map((item) => [
						item.zeitpunkt,
						item.benutzerName,
						item.aktion,
						item.antragNummer ?? "",
						item.details
					])]),
					children: "Logdaten exportieren"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => {
						const rows = [[
							"Nummer",
							"Titel",
							"Anlass",
							"Abteilung",
							"Klasse",
							"Antragsteller",
							"Status",
							"Feld K",
							"Erstellt",
							"Aktualisiert",
							"Logzeit",
							"Logbenutzer",
							"Logaktion",
							"Logdetails"
						]];
						for (const antrag of antraege) {
							const related = logs.filter((item) => item.antragId === antrag.id);
							if (related.length === 0) rows.push([
								...rowForAntrag(antrag),
								"",
								"",
								"",
								""
							]);
							else for (const item of related) rows.push([
								...rowForAntrag(antrag),
								item.zeitpunkt,
								item.benutzerName,
								item.aktion,
								item.details
							]);
						}
						downloadCsv("antraege-mit-logdaten.csv", rows);
					},
					children: "Anträge mit Logdaten"
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Protokoll durchsuchen …",
				"aria-label": "Logdaten durchsuchen",
				className: "w-full sm:w-80"
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			className: "p-2 md:p-4",
			children: filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "Keine Einträge",
				text: "Das Protokoll ist leer oder die Suche trifft nichts."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-line",
				children: filtered.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "px-2 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-baseline justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: item.aktion
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: formatWhen(item.zeitpunkt)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [item.benutzerName, item.antragId && item.antragNummer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/antraege/$id",
								params: { id: item.antragId },
								className: "font-semibold text-pine",
								children: item.antragNummer
							})] }) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm",
							children: item.details
						})
					]
				}, item.id))
			})
		})
	] });
}
export { LogPage as component };
