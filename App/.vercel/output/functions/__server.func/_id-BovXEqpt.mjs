import { o as __toESM } from "./_runtime.mjs";
import { y as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { v as ChevronLeft } from "./_libs/lucide-react.mjs";
import { n as require_react } from "./_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { _ as pipelineIndex, c as capabilities, i as abteilungOf, r as PIPELINE, s as canView, t as ABTEILUNGEN, v as pipelineMode, y as statusHint } from "./_ssr/domain-Bcv_dsHW.mjs";
import { n as formatWhen, t as formatDay } from "./_ssr/format-t9EugPnN.mjs";
import { S as useSession, a as Field, b as usePortal, c as PageHeader, d as StatusPill, f as TextArea, h as cn, l as Panel, m as buttonClass, n as ConfirmDialog, o as KMark, r as DoubleConfirm, s as Modal, t as Button } from "./_ssr/ui-BwTACbxk.mjs";
import { n as require_jsx_runtime } from "./_libs/radix-ui__react-context+react.mjs";
import { i as Route$3 } from "./_ssr/router-BTn6yceh.mjs";
// node_modules/.nitro/vite/services/ssr/assets/_id-BovXEqpt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Pipeline({ status }) {
	const index = pipelineIndex(status);
	const mode = pipelineMode(status);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "grid gap-2 sm:grid-cols-3 lg:grid-cols-6",
		children: PIPELINE.map((label, step) => {
			const done = mode === "done" || mode === "run" && step < index || mode === "stopped" && step < index;
			const current = mode !== "done" && step === index;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: cn("rounded-xl border px-3 py-2", current && "border-copper bg-copper-soft", done && !current && "border-pine/30 bg-pine-soft", !done && !current && "border-line bg-paper"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs font-semibold text-muted",
					children: step + 1
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("block text-sm font-semibold", current ? "text-copper" : done ? "text-pine" : "text-muted"),
					children: label
				})]
			}, label);
		})
	});
}
function AntragPage() {
	const { id } = Route$3.useParams();
	const { user, role } = useSession();
	const antrag = usePortal((s) => s.antraege.find((item) => item.id === id));
	const logs = usePortal((s) => s.logs).filter((item) => item.antragId === id);
	const [kFeld, setKFeld] = (0, import_react.useState)(false);
	const [dialog, setDialog] = (0, import_react.useState)(null);
	const [rerouteOpen, setRerouteOpen] = (0, import_react.useState)(false);
	const [targetDept, setTargetDept] = (0, import_react.useState)("ipt");
	const [rerouteNote, setRerouteNote] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (antrag) setKFeld(antrag.kFeld);
	}, [antrag]);
	if (!antrag || !user || !role || !canView(user, role, antrag)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl font-semibold",
			children: "Kein Zugriff"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Dieser Antrag ist für Ihre Rolle nicht sichtbar."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/antraege",
			className: buttonClass("quiet", "mt-6"),
			children: "Zur Übersicht"
		})
	] });
	const caps = capabilities(user, role, antrag);
	const dept = abteilungOf(antrag.abteilungId);
	const back = antrag.erstellerId === user.id && role.permissions.pages.own ? "/eigene" : role.permissions.pages.applications ? "/antraege" : role.permissions.pages.inbox ? "/posteingang" : role.permissions.pages.logs ? "/log" : "/entwuerfe";
	function run(result, success) {
		result.then((res) => {
			if (!res.ok) toast.error(res.error ?? "Das hat nicht geklappt.");
			else {
				toast.success(success);
				if (res.notificationWarning) toast.error(res.notificationWarning);
				setDialog(null);
				setRerouteOpen(false);
			}
		}, () => toast.error("Die Datenbank ist gerade nicht erreichbar."));
	}
	const facts = [
		["Anlass", antrag.anlass || "—"],
		["Klasse", antrag.klasse || "—"],
		["Datum", antrag.datum ? formatDay(antrag.datum) : "—"],
		["Antragsteller", antrag.erstellerName],
		["Abteilung", `${dept.kuerzel} · ${dept.name}`]
	];
	if (antrag.abteilungId === "emt") facts.push(["Stunden", antrag.stunden || "—"]);
	if (antrag.abteilungId === "ipt") facts.push(["Raum", antrag.raum || "—"]);
	if (antrag.abteilungId === "bbwq") facts.push(["Partner", antrag.partner || "—"]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: back,
				className: "mb-4 inline-flex items-center gap-1 text-sm font-semibold text-pine",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4" }), "Zurück"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: antrag.titel || antrag.nummer,
				lede: `${antrag.nummer} · ${statusHint(antrag.status)}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [antrag.kFeld ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KMark, {}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, { status: antrag.status })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pipeline, { status: antrag.status }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-semibold",
							children: "Formular"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "mt-4 grid gap-4 sm:grid-cols-2",
							children: facts.map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-xs font-semibold tracking-wide text-muted uppercase",
								children: label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1 text-sm font-semibold",
								children: value
							})] }, label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-5 whitespace-pre-wrap text-sm leading-relaxed",
							children: antrag.beschreibung
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-semibold",
						children: "Protokoll"
					}), logs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: "Zu diesem Antrag gibt es noch keinen Eintrag."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-4 space-y-4",
						children: logs.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "border-l-2 border-pine pl-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold",
									children: entry.aktion
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted",
									children: [
										entry.benutzerName,
										" · ",
										formatWhen(entry.zeitpunkt)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm",
									children: entry.details
								})
							]
						}, entry.id))
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					className: "space-y-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-semibold",
							children: "Aktionen"
						}),
						antrag.erstellerId === user.id && antrag.status !== "entwurf" && !caps.withdraw ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted",
							children: "Zurückziehen ist nicht mehr möglich, weil die Abteilungsleitung bereits abgezeichnet hat oder der Vorgang abgeschlossen ist."
						}) : null,
						caps.saveK ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-4 flex items-start gap-3 rounded-xl border border-line bg-paper p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "mt-1 size-4 accent-pine",
								checked: kFeld,
								onChange: (event) => setKFeld(event.target.checked)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm font-semibold",
								children: "Feld K neben Untis setzen"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted",
								children: "Bei gesetztem Feld wird das Sekretariat extra informiert."
							})] })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm",
							children: ["Feld K: ", antrag.kFeld ? "gesetzt" : "nicht gesetzt"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-col gap-2",
							children: [
								caps.saveK ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "quiet",
									onClick: () => run(usePortal.getState().setKFeld(antrag.id, kFeld), "Gespeichert."),
									children: "Speichern"
								}) : null,
								caps.signAl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: () => setDialog("signAl"),
									children: "Abzeichnen"
								}) : null,
								caps.reroute ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "quiet",
									onClick: () => {
										const other = ABTEILUNGEN.find((item) => item.id !== antrag.abteilungId);
										if (other) setTargetDept(other.id);
										setRerouteNote("");
										setRerouteOpen(true);
									},
									children: "Umleiten"
								}) : null,
								caps.signSsl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: () => setDialog("signSsl"),
									children: "Abzeichnen"
								}) : null,
								caps.approve ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: () => setDialog("approve"),
									children: "Genehmigen"
								}) : null,
								caps.reject ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "danger",
									onClick: () => setDialog("reject"),
									children: "Ablehnen"
								}) : null,
								caps.signSek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: () => setDialog("signSek"),
									children: "Abzeichnen"
								}) : null,
								caps.kenntnis ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: () => setDialog("kenntnis"),
									children: "Kenntnisnahme"
								}) : null,
								caps.withdraw ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "danger",
									onClick: () => setDialog("withdraw"),
									children: "Zurückziehen"
								}) : null,
								caps.rollbackSl || caps.rollbackSsl || caps.rollbackAl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "danger",
									onClick: () => setDialog("rollback"),
									children: caps.rollbackSl ? "Genehmigung zurückziehen" : "Abzeichnung zurückziehen"
								}) : null,
								!caps.saveK && !caps.signAl && !caps.reroute && !caps.signSsl && !caps.approve && !caps.signSek && !caps.kenntnis && !caps.withdraw && !caps.rollbackSl && !caps.rollbackSsl && !caps.rollbackAl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: "Für Sie gibt es an diesem Antrag gerade nichts zu entscheiden."
								}) : null
							]
						})
					] })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoubleConfirm, {
				open: dialog === "signAl" || dialog === "signSsl" || dialog === "signSek",
				onOpenChange: (open) => {
					if (!open) setDialog(null);
				},
				title: dialog === "signSek" ? "Antrag doppelt abzeichnen?" : "Antrag abzeichnen?",
				step1: dialog === "signSek" ? "Wollen Sie diesen Antrag als Sekretariat abzeichnen?" : "Wollen Sie diesen Antrag abzeichnen?",
				step2: "Bitte bestätigen Sie die Abzeichnung ein zweites Mal. Der Schritt wird protokolliert.",
				confirmLabel: "Endgültig abzeichnen",
				onConfirm: (bemerkung) => {
					const api = usePortal.getState();
					if (dialog === "signAl") run(api.signAl(antrag.id, bemerkung, kFeld), "Abgezeichnet.");
					if (dialog === "signSsl") run(api.signSsl(antrag.id, bemerkung), "Abgezeichnet.");
					if (dialog === "signSek") run(api.signSek(antrag.id, bemerkung), "Vom Sekretariat abgezeichnet.");
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: dialog === "approve",
				onOpenChange: (open) => !open && setDialog(null),
				title: "Antrag genehmigen?",
				body: "Wollen Sie diesen Antrag genehmigen? Danach zeichnet das Sekretariat ab.",
				confirmLabel: "Genehmigen",
				onConfirm: (bemerkung) => run(usePortal.getState().approve(antrag.id, bemerkung), "Genehmigt.")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: dialog === "reject",
				onOpenChange: (open) => !open && setDialog(null),
				title: "Antrag ablehnen?",
				body: "Wollen Sie diesen Antrag ablehnen? Die Abteilungsleitung wird zur Kenntnisnahme gebeten.",
				confirmLabel: "Ablehnen",
				tone: "copper",
				onConfirm: (bemerkung) => run(usePortal.getState().reject(antrag.id, bemerkung), "Abgelehnt.")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: dialog === "withdraw",
				onOpenChange: (open) => !open && setDialog(null),
				title: "Antrag zurückziehen?",
				body: "Der Antrag wird archiviert, weil die Abteilungsleitung noch nicht abgezeichnet hat.",
				confirmLabel: "Zurückziehen",
				tone: "copper",
				onConfirm: (bemerkung) => run(usePortal.getState().withdraw(antrag.id, bemerkung), "Zurückgezogen.")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: dialog === "rollback",
				onOpenChange: (open) => !open && setDialog(null),
				title: "Rückabwicklung",
				body: caps.rollbackSl ? "Die Genehmigung wird zurückgenommen. Als Nächstes zieht die stellvertretende Schulleitung ihre Abzeichnung zurück." : caps.rollbackSsl ? "Ihre Abzeichnung wird zurückgenommen. Danach ist die Abteilungsleitung an der Reihe." : "Ihre Abzeichnung wird zurückgenommen. Der Antrag wird mit der vollständigen Historie archiviert.",
				confirmLabel: "Zurücknehmen",
				tone: "copper",
				onConfirm: (bemerkung) => run(usePortal.getState().rollback(antrag.id, bemerkung), "Rückabwicklung fortgesetzt.")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: dialog === "kenntnis",
				onOpenChange: (open) => !open && setDialog(null),
				title: "Kenntnisnahme bestätigen?",
				body: "Sie bestätigen, dass die Abteilungsleitung über die Ablehnung informiert ist.",
				confirmLabel: "Kenntnis genommen",
				onConfirm: () => run(usePortal.getState().kenntnis(antrag.id), "Kenntnisnahme gespeichert.")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
				open: rerouteOpen,
				onOpenChange: setRerouteOpen,
				title: "Antrag umleiten?",
				description: "Wollen Sie den Antrag zur folgenden Abteilung umleiten?",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: ABTEILUNGEN.map((item) => {
							const current = item.id === antrag.abteilungId;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: cn("flex min-h-11 items-center gap-3 rounded-xl border px-3 py-3", current ? "border-line opacity-50" : targetDept === item.id ? "border-pine bg-pine-soft" : "border-line"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "radio",
									name: "ziel",
									disabled: current,
									checked: !current && targetDept === item.id,
									onChange: () => setTargetDept(item.id),
									className: "accent-pine"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-semibold",
									children: item.kuerzel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm text-muted",
									children: current ? "Aktuelle Abteilung" : item.name
								})] })]
							}, item.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Bemerkung für das Protokoll",
						hint: "Optional",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
							value: rerouteNote,
							onChange: (event) => setRerouteNote(event.target.value),
							rows: 3
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							tone: "quiet",
							onClick: () => setRerouteOpen(false),
							children: "Abbrechen"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => run(usePortal.getState().reroute(antrag.id, targetDept, rerouteNote), "Antrag umgeleitet."),
							children: "Umleiten"
						})]
					})
				]
			})
		]
	});
}
export { AntragPage as component };
