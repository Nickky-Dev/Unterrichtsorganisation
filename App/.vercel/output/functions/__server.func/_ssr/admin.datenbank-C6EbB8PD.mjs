import { o as __toESM } from "../_runtime.mjs";
import { g as Database } from "../_libs/lucide-react.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as usePortal, a as Field, c as PageHeader, f as TextArea, g as sendUntisManualTestPortal, l as Panel, p as TextInput, t as Button, u as SelectInput } from "./ui-C3qJwcvy.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin.datenbank-C6EbB8PD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DatenbankPage() {
	const db = usePortal((s) => s.db);
	const [bezeichnung, setBezeichnung] = (0, import_react.useState)(db?.bezeichnung ?? "");
	const [notiz, setNotiz] = (0, import_react.useState)(db?.notiz ?? "");
	const [error, setError] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	const [recipientUserId, setRecipientUserId] = (0, import_react.useState)("");
	const [subject, setSubject] = (0, import_react.useState)("Testnachricht Unterrichtsorganisation");
	const [content, setContent] = (0, import_react.useState)("Manuell ausgelöste Testnachricht aus der Unterrichtsorganisation.");
	const [untisError, setUntisError] = (0, import_react.useState)("");
	const [untisWarning, setUntisWarning] = (0, import_react.useState)("");
	const [untisPending, setUntisPending] = (0, import_react.useState)(false);
	const [confirmed, setConfirmed] = (0, import_react.useState)(false);
	const eigene = db?.quelle === "eigene";
	async function sendTestMessage() {
		setUntisPending(true);
		setUntisError("");
		setUntisWarning("");
		try {
			const result = await sendUntisManualTestPortal({ data: {
				recipientUserId,
				subject,
				content
			} });
			if (!result.ok) {
				setUntisError(result.error);
				return;
			}
			setConfirmed(false);
			toast.success(`Untis-Testnachricht an ${result.numberOfRecipients} Empfänger gesendet.`);
			if (result.logoutWarning) setUntisWarning(result.logoutWarning);
		} catch {
			setUntisError("Der Serveraufruf ist fehlgeschlagen. Prüfe die Verbindung und versuche es erneut.");
		} finally {
			setUntisPending(false);
		}
	}
	async function save() {
		setPending(true);
		setError("");
		const res = await usePortal.getState().saveDatabase(bezeichnung, notiz);
		setPending(false);
		if (!res.ok) {
			setError(res.error);
			return;
		}
		toast.success("Angaben gespeichert.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-3xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "Datenbankverbindung",
				lede: "Benutzer, Rollen und Anträge liegen in PostgreSQL. Die Verbindung wird über DATABASE_URL in der .env des App-Servers festgelegt."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex size-11 shrink-0 items-center justify-center rounded-xl bg-pine-soft text-pine",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "size-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold text-ink",
					children: eigene ? "PostgreSQL-Datenbank verbunden" : "Datenbankverbindung nicht verfügbar"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Bei eigenen App-Starts auf mehreren Rechnern muss in jeder .env dieselbe vollständige DATABASE_URL stehen. Die Angaben unten sind nur Bezeichnung und Notiz; sie ändern die Verbindung nicht."
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3",
				children: (db?.tabellen ?? []).map((table) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl bg-paper px-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs font-semibold tracking-wide text-muted uppercase",
						children: table.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-1 font-display text-2xl font-semibold text-ink",
						children: table.zeilen
					})]
				}, table.name))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl font-semibold text-ink",
						children: "Datenbestand beschreiben"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Diese Bezeichnung wird in der verbundenen Datenbank gespeichert. Für die Verbindung selbst ist ausschließlich DATABASE_URL in der .env maßgeblich."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-5 space-y-4",
						onSubmit: (event) => {
							event.preventDefault();
							save();
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Anzeigename",
								hint: "Pflicht, zum Beispiel BBZ Musterstadt",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									value: bezeichnung,
									onChange: (event) => setBezeichnung(event.target.value),
									placeholder: "BBZ Musterstadt",
									maxLength: 80
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Notiz",
								hint: "Optional. Wofür dieser Bestand gedacht ist.",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
									value: notiz,
									onChange: (event) => setNotiz(event.target.value),
									rows: 3,
									maxLength: 280,
									placeholder: "Produktivdaten Unterrichtsorganisation"
								})
							}),
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper",
								role: "alert",
								children: error
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								disabled: pending,
								children: pending ? "Wird gespeichert …" : "Angaben speichern"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl font-semibold text-ink",
						children: "WebUntis-Test nach Schul-Leitfaden"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Dieser manuelle Test verwendet den lokalen API_User und die im Schul-Leitfaden beschriebenen WebUntis-Endpunkte. Er sendet sofort eine echte Nachricht an genau eine Test-ID. Die Endpunkte sind intern und nicht offiziell dokumentiert; sie können sich durch WebUntis-Updates ändern. Es werden keine Portal-Benachrichtigungen automatisch weitergeleitet. Untis kann abhängig von den Empfängereinstellungen Push- oder E-Mail-Benachrichtigungen auslösen."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-5 space-y-4",
						onSubmit: (event) => {
							event.preventDefault();
							sendTestMessage();
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Test-Empfänger-ID",
								hint: "Laut Schul-Leitfaden zum Testen nur 37 oder 136 verwenden. Vorher Zustimmung prüfen.",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectInput, {
									value: recipientUserId,
									onChange: (event) => setRecipientUserId(event.target.value),
									required: true,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Bitte auswählen"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "37",
											children: "37"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "136",
											children: "136"
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Betreff",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									value: subject,
									onChange: (event) => setSubject(event.target.value),
									maxLength: 255,
									required: true
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Nachricht",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
									value: content,
									onChange: (event) => setContent(event.target.value),
									maxLength: 16e3,
									rows: 4,
									required: true
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-start gap-3 text-sm text-ink",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: confirmed,
									onChange: (event) => setConfirmed(event.target.checked),
									className: "mt-1 accent-pine"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ich habe die Zustimmung für diese Testnachricht und die Empfänger-ID geprüft." })]
							}),
							untisError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper",
								role: "alert",
								children: untisError
							}) : null,
							untisWarning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper",
								role: "status",
								children: untisWarning
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								disabled: untisPending || !confirmed,
								children: untisPending ? "Wird gesendet …" : "Echte Testnachricht senden"
							})
						]
					})
				]
			})
		]
	});
}
export { DatenbankPage as component };
