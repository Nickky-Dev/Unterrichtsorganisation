import { o as __toESM } from "../_runtime.mjs";
import { g as Database } from "../_libs/lucide-react.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as retryUntisNotificationPortal, a as Field, b as usePortal, c as PageHeader, f as TextArea, g as getUntisNotificationAdminDataPortal, l as Panel, p as TextInput, t as Button, u as SelectInput, v as saveUntisNotificationSettingsPortal, y as sendUntisManualTestPortal } from "./ui-BwTACbxk.mjs";
import { r as emptyUntisNotificationSettingsForm } from "./untis-notifications-C2jmvl6S.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin.datenbank-CRR9Yo8E.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var deliveryStatusLabel = {
	pending: "Ausstehend",
	sending: "Wird gesendet",
	sent: "Gesendet",
	failed: "Fehlgeschlagen",
	unknown: "Status unklar"
};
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
	const [untisSettings, setUntisSettings] = (0, import_react.useState)(emptyUntisNotificationSettingsForm("2226600", "44"));
	const [untisDeliveries, setUntisDeliveries] = (0, import_react.useState)([]);
	const [untisPreviews, setUntisPreviews] = (0, import_react.useState)([]);
	const [untisCredentialsConfigured, setUntisCredentialsConfigured] = (0, import_react.useState)(false);
	const [untisSettingsError, setUntisSettingsError] = (0, import_react.useState)("");
	const [untisSettingsLoading, setUntisSettingsLoading] = (0, import_react.useState)(true);
	const [untisSettingsSaving, setUntisSettingsSaving] = (0, import_react.useState)(false);
	const eigene = db?.quelle === "eigene";
	const loadUntisSettings = (0, import_react.useCallback)(async () => {
		setUntisSettingsLoading(true);
		try {
			const result = await getUntisNotificationAdminDataPortal();
			if (!result.ok) {
				setUntisSettingsError(result.error);
				return;
			}
			setUntisSettings(result.settings);
			setUntisDeliveries(result.deliveries);
			setUntisPreviews(result.previews);
			setUntisCredentialsConfigured(result.credentialsConfigured);
			setUntisSettingsError("");
		} catch {
			setUntisSettingsError("Untis-Einstellungen konnten nicht geladen werden.");
		} finally {
			setUntisSettingsLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		loadUntisSettings();
	}, [loadUntisSettings]);
	function changeRecipient(field, value) {
		setUntisSettings((current) => {
			if (field === "secretariat" || field === "ssl" || field === "sl") return {
				...current,
				recipients: {
					...current.recipients,
					[field]: value
				}
			};
			return {
				...current,
				recipients: {
					...current.recipients,
					al: {
						...current.recipients.al,
						[field]: value
					}
				}
			};
		});
	}
	async function saveUntisSettings() {
		setUntisSettingsSaving(true);
		setUntisSettingsError("");
		try {
			const result = await saveUntisNotificationSettingsPortal({ data: { settings: untisSettings } });
			if (!result.ok) {
				setUntisSettingsError(result.error);
				return;
			}
			toast.success("Untis-Benachrichtigungseinstellungen gespeichert.");
			await loadUntisSettings();
		} catch {
			setUntisSettingsError("Die Untis-Einstellungen konnten nicht gespeichert werden.");
		} finally {
			setUntisSettingsSaving(false);
		}
	}
	async function retryDelivery(delivery) {
		const confirmNoDelivery = delivery.status === "unknown";
		if (confirmNoDelivery && !window.confirm("Der Versandstatus ist unklar. Prüfe zuerst den Untis-Posteingang. Nur wenn dort keine Nachricht angekommen ist, darfst du hier erneut senden.")) return;
		try {
			const result = await retryUntisNotificationPortal({ data: {
				id: delivery.id,
				confirmNoDelivery
			} });
			if (!result.ok) {
				toast.error(result.error);
				return;
			}
			if (result.notificationWarning) toast.error(result.notificationWarning);
			else toast.success("Untis-Nachricht wurde erneut versendet.");
			await loadUntisSettings();
		} catch {
			toast.error("Der erneute Untis-Versand ist fehlgeschlagen.");
		}
	}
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
						children: "Demo-Protokoll – nur Vorschau, kein Versand"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Wenn die Untis-Automatik ausgeschaltet ist, protokolliert die App hier die Nachricht, die der jeweilige Antragsschritt normalerweise an die zuständige Rolle senden würde. Dafür wird weder Untis aufgerufen noch eine Nachricht verschickt. Die Vorschau wird bei neuen Antragsschritten erstellt."
					}),
					untisPreviews.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 rounded-xl bg-paper p-4 text-sm text-muted",
						children: "Noch keine Vorschauen vorhanden. Reiche einen Antrag ein oder führe einen Freigabeschritt aus; die erzeugte Nachricht erscheint anschließend hier."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 space-y-3",
						children: untisPreviews.map((preview) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl bg-paper p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-ink",
										children: preview.subject
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-sheet px-2.5 py-1 text-xs font-semibold text-muted",
										children: "Simulation · nicht gesendet"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-muted",
									children: [
										new Date(preview.createdAt).toLocaleString(),
										" · Antrags-ID ",
										preview.antragId
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 text-sm text-ink",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: "Vorgesehene Rolle:"
										}),
										" ",
										preview.recipientLabels.join(", ") || "Keine passende Untis-Rolle"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-ink",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: "Untis-User-IDs:"
										}),
										" ",
										preview.recipientUserIds.length > 0 ? preview.recipientUserIds.join(", ") : "Noch nicht zugeordnet"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 whitespace-pre-wrap text-sm text-ink",
									children: preview.content
								})
							]
						}, preview.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl font-semibold text-ink",
						children: "Automatische Untis-Benachrichtigungen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Die vorhandene Freigabereihenfolge bleibt unverändert. Bei einem neuen Schritt wird eine WebUntis-Postfachnachricht an die hinterlegten Rollen-IDs geschickt. E-Mail oder Push kann Untis abhängig von den Empfängereinstellungen zusätzlich auslösen, wird von dieser App aber nicht garantiert."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-5 space-y-4",
						onSubmit: (event) => {
							event.preventDefault();
							saveUntisSettings();
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-start gap-3 text-sm text-ink",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: untisSettings.enabled,
									onChange: (event) => setUntisSettings((current) => ({
										...current,
										enabled: event.target.checked
									})),
									className: "mt-1 accent-pine"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Automatische Untis-Benachrichtigungen aktivieren" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Tenant-ID",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
										inputMode: "numeric",
										value: untisSettings.tenantId,
										onChange: (event) => setUntisSettings((current) => ({
											...current,
											tenantId: event.target.value
										})),
										required: true
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Schuljahr-ID",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
										inputMode: "numeric",
										value: untisSettings.schoolYearId,
										onChange: (event) => setUntisSettings((current) => ({
											...current,
											schoolYearId: event.target.value
										})),
										required: true
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: untisCredentialsConfigured ? "Das Server-Passwort ist konfiguriert." : "Das UNTIS_PASSWORD fehlt in der Server-.env; die Automatik kann erst danach aktiviert werden."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Sekretariat – Untis-User-IDs",
										hint: "Mehrere IDs mit Komma oder Leerzeichen trennen.",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
											value: untisSettings.recipients.secretariat,
											onChange: (event) => changeRecipient("secretariat", event.target.value),
											placeholder: "z. B. 12345"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Abteilungsleitung EMT – Untis-User-IDs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
											value: untisSettings.recipients.al.emt,
											onChange: (event) => changeRecipient("emt", event.target.value),
											placeholder: "z. B. 12345"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Abteilungsleitung IPT – Untis-User-IDs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
											value: untisSettings.recipients.al.ipt,
											onChange: (event) => changeRecipient("ipt", event.target.value),
											placeholder: "z. B. 12345"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Abteilungsleitung BBWQ – Untis-User-IDs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
											value: untisSettings.recipients.al.bbwq,
											onChange: (event) => changeRecipient("bbwq", event.target.value),
											placeholder: "z. B. 12345"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Stellvertretende Schulleitung – Untis-User-IDs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
											value: untisSettings.recipients.ssl,
											onChange: (event) => changeRecipient("ssl", event.target.value),
											placeholder: "z. B. 12345"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Schulleitung – Untis-User-IDs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
											value: untisSettings.recipients.sl,
											onChange: (event) => changeRecipient("sl", event.target.value),
											placeholder: "z. B. 12345"
										})
									})
								]
							}),
							untisSettingsError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper",
								role: "alert",
								children: untisSettingsError
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								disabled: untisSettingsLoading || untisSettingsSaving,
								children: untisSettingsSaving ? "Wird gespeichert …" : "Einstellungen speichern"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 border-t border-line pt-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold text-ink",
								children: "Letzte Versandversuche"
							}),
							untisSettingsLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted",
								children: "Wird geladen …"
							}) : null,
							!untisSettingsLoading && untisDeliveries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted",
								children: "Noch keine automatischen Nachrichten."
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 space-y-3",
								children: untisDeliveries.map((delivery) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-xl bg-paper p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-medium text-ink",
												children: delivery.subject
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm text-muted",
												children: deliveryStatusLabel[delivery.status]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-xs text-muted",
											children: [
												new Date(delivery.createdAt).toLocaleString(),
												" · ",
												delivery.recipientCount,
												" Empfänger"
											]
										}),
										delivery.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-sm text-copper",
											children: delivery.error
										}) : null,
										delivery.status === "pending" || delivery.status === "failed" || delivery.status === "unknown" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "mt-3",
											tone: "quiet",
											onClick: () => void retryDelivery(delivery),
											children: delivery.status === "unknown" ? "Nach Prüfung erneut versuchen" : delivery.status === "pending" ? "Jetzt senden" : "Erneut versuchen"
										}) : null
									]
								}, delivery.id))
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
						children: "Dieser manuelle Test verwendet den lokalen API_User und die im Schul-Leitfaden beschriebenen WebUntis-Endpunkte. Er sendet sofort eine echte Nachricht an genau eine Test-ID. Die Endpunkte sind intern und nicht offiziell dokumentiert; sie können sich durch WebUntis-Updates ändern. Die automatische Weiterleitung wird separat im obigen Bereich konfiguriert. Untis kann abhängig von den Empfängereinstellungen Push- oder E-Mail-Benachrichtigungen auslösen."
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
