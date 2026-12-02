import { o as __toESM } from "./_runtime.mjs";
import { b as useNavigate, y as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { v as ChevronLeft } from "./_libs/lucide-react.mjs";
import { n as require_react } from "./_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { S as validateForm, i as abteilungOf, n as ANLAESSE, t as ABTEILUNGEN } from "./_ssr/domain-DfT7M38A.mjs";
import { a as Field, c as PageHeader, f as TextArea, g as usePortal, l as Panel, m as buttonClass, n as ConfirmDialog, p as TextInput, t as Button, u as SelectInput, v as useSession } from "./_ssr/ui-CYVKmbio.mjs";
import { n as require_jsx_runtime } from "./_libs/radix-ui__react-context+react.mjs";
import { r as Route$1 } from "./_ssr/router-BObKPCR5.mjs";
// node_modules/.nitro/vite/services/ssr/assets/_id-Bi5NUhp0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AntragFields({ abteilungId, value, onChange, disabled }) {
	const dept = ABTEILUNGEN.find((item) => item.id === abteilungId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Anlass",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectInput, {
					value: value.anlass,
					disabled,
					onChange: (event) => onChange({ anlass: event.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Anlass wählen"
					}), ANLAESSE.map((anlass) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: anlass,
						children: anlass
					}, anlass))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Titel des Antrags",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					value: value.titel,
					disabled,
					onChange: (event) => onChange({ titel: event.target.value }),
					placeholder: "Worum geht es?"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Beschreibung",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
					value: value.beschreibung,
					disabled,
					onChange: (event) => onChange({ beschreibung: event.target.value }),
					placeholder: "Klasse, Grund und was die Schule dafür tun muss."
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Klasse",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						value: value.klasse,
						disabled,
						onChange: (event) => onChange({ klasse: event.target.value }),
						placeholder: "z. B. ET-10"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Datum",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						type: "date",
						value: value.datum,
						disabled,
						onChange: (event) => onChange({ datum: event.target.value })
					})
				})]
			}),
			abteilungId === "emt" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Unterrichtsstunden",
				hint: dept?.hinweis,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					value: value.stunden,
					disabled,
					onChange: (event) => onChange({ stunden: event.target.value }),
					placeholder: "z. B. 6"
				})
			}) : null,
			abteilungId === "ipt" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Raum",
				hint: dept?.hinweis,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					value: value.raum,
					disabled,
					onChange: (event) => onChange({ raum: event.target.value }),
					placeholder: "z. B. Labor 2"
				})
			}) : null,
			abteilungId === "bbwq" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Partnerbetrieb",
				hint: dept?.hinweis,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					value: value.partner,
					disabled,
					onChange: (event) => onChange({ partner: event.target.value }),
					placeholder: "Name des Betriebs"
				})
			}) : null
		]
	});
}
function EntwurfEditor() {
	const { id } = Route$1.useParams();
	const navigate = useNavigate();
	const { user } = useSession();
	const antrag = usePortal((s) => s.antraege.find((item) => item.id === id));
	const [form, setForm] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!antrag) return;
		setForm({
			anlass: antrag.anlass,
			titel: antrag.titel,
			beschreibung: antrag.beschreibung,
			klasse: antrag.klasse,
			datum: antrag.datum,
			raum: antrag.raum,
			stunden: antrag.stunden,
			partner: antrag.partner
		});
	}, [antrag]);
	if (!antrag || !user || antrag.erstellerId !== user.id || antrag.status !== "entwurf") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl font-semibold",
			children: "Entwurf nicht verfügbar"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Er gehört Ihnen nicht oder wurde schon abgeschickt."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/entwuerfe",
			className: buttonClass("quiet", "mt-6"),
			children: "Zu den Entwürfen"
		})
	] });
	const shown = form ?? {
		anlass: antrag.anlass,
		titel: antrag.titel,
		beschreibung: antrag.beschreibung,
		klasse: antrag.klasse,
		datum: antrag.datum,
		raum: antrag.raum,
		stunden: antrag.stunden,
		partner: antrag.partner
	};
	const dept = abteilungOf(antrag.abteilungId);
	async function persist() {
		const res = await usePortal.getState().updateEntwurf(id, shown);
		if (!res.ok) {
			setError(res.error);
			return false;
		}
		return true;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-3xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/entwuerfe",
				className: "mb-4 inline-flex items-center gap-1 text-sm font-semibold text-pine",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4" }), "Entwürfe"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: `Entwurf ${antrag.nummer}`,
				lede: `${dept.kuerzel} · ${dept.name}. ${dept.hinweis}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AntragFields, {
					abteilungId: antrag.abteilungId,
					value: shown,
					onChange: (patch) => {
						setError("");
						setForm((current) => ({
							...current ?? shown,
							...patch
						}));
					}
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper",
					role: "alert",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							tone: "danger",
							onClick: () => setConfirmDelete(true),
							children: "Löschen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							tone: "quiet",
							onClick: () => {
								persist().then((saved) => {
									if (saved) toast.success("Entwurf gespeichert.");
								});
							},
							children: "Speichern"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								(async () => {
									if (!await persist()) return;
									const current = usePortal.getState().antraege.find((item) => item.id === id);
									if (!current) return;
									const problem = validateForm(current);
									if (problem) {
										setError(problem);
										return;
									}
									const res = await usePortal.getState().submitEntwurf(id);
									if (!res.ok) {
										setError(res.error);
										return;
									}
									toast.success("Antrag abgeschickt.");
									navigate({
										to: "/antraege/$id",
										params: { id }
									});
								})();
							},
							children: "Senden"
						})
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: confirmDelete,
				onOpenChange: setConfirmDelete,
				title: `Entwurf ${antrag.nummer} löschen?`,
				body: "Der Entwurf wird unwiderruflich entfernt.",
				confirmLabel: "Löschen",
				tone: "copper",
				onConfirm: () => {
					usePortal.getState().deleteEntwurf(id).then((res) => {
						if (!res.ok) toast.error(res.error);
						else {
							toast.success("Entwurf gelöscht.");
							navigate({ to: "/entwuerfe" });
						}
					});
				}
			})
		]
	});
}
export { EntwurfEditor as component };
