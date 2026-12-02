import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as PageHeader, g as usePortal, i as EmptyState, l as Panel, n as ConfirmDialog, v as useSession } from "./ui-CYVKmbio.mjs";
import { t as AntragRows } from "./antrag-rows-2nKK0lBD.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/entwuerfe-DuRZ9Ay3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EntwuerfePage() {
	const { user } = useSession();
	const antraege = usePortal((s) => s.antraege);
	const [target, setTarget] = (0, import_react.useState)(null);
	const drafts = antraege.filter((item) => item.erstellerId === user?.id && item.status === "entwurf").sort((a, b) => b.aktualisiertAm.localeCompare(a.aktualisiertAm));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Entwürfe",
			lede: "Gespeicherte Anträge, die noch nicht abgeschickt wurden. Zurückziehen ist danach nur bis zur Abzeichnung der Abteilungsleitung möglich."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			className: "p-2 md:p-4",
			children: drafts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "Keine Entwürfe",
				text: "Über „Neuer Antrag“ legen Sie ein Formular für EMT, IPT oder BBWQ an."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AntragRows, {
				items: drafts,
				kind: "entwurf",
				onDelete: setTarget
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
			open: target !== null,
			onOpenChange: (open) => {
				if (!open) setTarget(null);
			},
			title: target ? `Entwurf ${target.nummer} löschen?` : "Löschen",
			body: "Der Entwurf wird entfernt. Abgeschickte Anträge bleiben unberührt.",
			confirmLabel: "Löschen",
			tone: "copper",
			onConfirm: () => {
				if (!target) return;
				const id = target.id;
				setTarget(null);
				usePortal.getState().deleteEntwurf(id).then((res) => {
					if (!res.ok) toast.error(res.error);
					else toast.success("Entwurf gelöscht.");
				});
			}
		})
	] });
}
export { EntwuerfePage as component };
