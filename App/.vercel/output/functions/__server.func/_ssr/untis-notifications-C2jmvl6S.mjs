// node_modules/.nitro/vite/services/ssr/assets/untis-notifications-C2jmvl6S.js
var NOTIFIED_ROLES = /* @__PURE__ */ new Set([
	"sekretariat",
	"al",
	"ssl",
	"sl"
]);
function emptyUntisRecipientMappings() {
	return {
		secretariat: [],
		al: {
			emt: [],
			ipt: [],
			bbwq: []
		},
		ssl: [],
		sl: []
	};
}
function emptyUntisNotificationSettingsForm(tenantId, schoolYearId) {
	return {
		enabled: false,
		tenantId,
		schoolYearId,
		recipients: {
			secretariat: "",
			al: {
				emt: "",
				ipt: "",
				bbwq: ""
			},
			ssl: "",
			sl: ""
		}
	};
}
function parseUntisRecipientIds(value, label) {
	const entries = value.trim().split(/[,\s;]+/).filter(Boolean);
	if (entries.length > 100) throw new Error(`${label}: höchstens 100 Empfänger-IDs eintragen.`);
	const ids = entries.map((entry) => {
		if (!/^\d{1,10}$/.test(entry)) throw new Error(`${label}: IDs als positive Zahlen, getrennt durch Komma, eingeben.`);
		const id = Number(entry);
		if (!Number.isSafeInteger(id) || id < 1) throw new Error(`${label}: jede Empfänger-ID muss eine positive Zahl sein.`);
		return id;
	});
	return [...new Set(ids)];
}
function untisSettingsFromForm(form) {
	const tenantId = form.tenantId.trim();
	const schoolYearId = form.schoolYearId.trim();
	if (!/^\d{1,20}$/.test(tenantId)) throw new Error("Die Tenant-ID muss eine positive Zahl sein.");
	if (!/^\d{1,20}$/.test(schoolYearId)) throw new Error("Die Schuljahr-ID muss eine positive Zahl sein.");
	const recipients = {
		secretariat: parseUntisRecipientIds(form.recipients.secretariat, "Sekretariat"),
		al: {
			emt: parseUntisRecipientIds(form.recipients.al.emt, "Abteilungsleitung EMT"),
			ipt: parseUntisRecipientIds(form.recipients.al.ipt, "Abteilungsleitung IPT"),
			bbwq: parseUntisRecipientIds(form.recipients.al.bbwq, "Abteilungsleitung BBWQ")
		},
		ssl: parseUntisRecipientIds(form.recipients.ssl, "Stellvertretende Schulleitung"),
		sl: parseUntisRecipientIds(form.recipients.sl, "Schulleitung")
	};
	if (form.enabled) {
		const missing = [
			{
				name: "Sekretariat",
				ids: recipients.secretariat
			},
			{
				name: "Abteilungsleitung EMT",
				ids: recipients.al.emt
			},
			{
				name: "Abteilungsleitung IPT",
				ids: recipients.al.ipt
			},
			{
				name: "Abteilungsleitung BBWQ",
				ids: recipients.al.bbwq
			},
			{
				name: "Stellvertretende Schulleitung",
				ids: recipients.ssl
			},
			{
				name: "Schulleitung",
				ids: recipients.sl
			}
		].filter((item) => item.ids.length === 0).map((item) => item.name);
		if (missing.length > 0) throw new Error(`Vor dem Aktivieren Empfänger-IDs eintragen für: ${missing.join(", ")}.`);
	}
	return {
		enabled: form.enabled,
		tenantId,
		schoolYearId,
		recipients
	};
}
function untisSettingsToForm(settings) {
	const list = (ids) => ids.join(", ");
	return {
		enabled: settings.enabled,
		tenantId: settings.tenantId,
		schoolYearId: settings.schoolYearId,
		recipients: {
			secretariat: list(settings.recipients.secretariat),
			al: {
				emt: list(settings.recipients.al.emt),
				ipt: list(settings.recipients.al.ipt),
				bbwq: list(settings.recipients.al.bbwq)
			},
			ssl: list(settings.recipients.ssl),
			sl: list(settings.recipients.sl)
		}
	};
}
function normalizeUntisRecipientMappings(value) {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return emptyUntisRecipientMappings();
	const raw = value;
	const rawAl = typeof raw.al === "object" && raw.al !== null && !Array.isArray(raw.al) ? raw.al : {};
	const ids = (candidate) => {
		if (!Array.isArray(candidate)) return [];
		return [...new Set(candidate.filter((id) => typeof id === "number" && Number.isSafeInteger(id) && id > 0))];
	};
	return {
		secretariat: ids(raw.secretariat),
		al: {
			emt: ids(rawAl.emt),
			ipt: ids(rawAl.ipt),
			bbwq: ids(rawAl.bbwq)
		},
		ssl: ids(raw.ssl),
		sl: ids(raw.sl)
	};
}
function recipientIdsForRole(role, departmentId, recipients) {
	switch (role) {
		case "sekretariat": return recipients.secretariat;
		case "al": return departmentId ? recipients.al[departmentId] : [];
		case "ssl": return recipients.ssl;
		case "sl": return recipients.sl;
		default: return [];
	}
}
function buildUntisWorkflowNotifications(before, after, settings) {
	if (!settings.enabled) return [];
	return buildWorkflowNotifications(before, after, settings, false);
}
function buildUntisWorkflowPreview(before, after, settings) {
	return buildWorkflowNotifications(before, after, settings, true);
}
function buildWorkflowNotifications(before, after, settings, allowUnmappedRecipients) {
	const oldMessageIds = new Set(before.nachrichten.map((item) => item.id));
	const newMessages = after.nachrichten.filter((item) => !oldMessageIds.has(item.id));
	if (newMessages.length === 0) return [];
	const oldLogIds = new Set(before.logs.map((item) => item.id));
	const eventKey = after.logs.find((item) => !oldLogIds.has(item.id))?.id ?? newMessages[0].id;
	const grouped = /* @__PURE__ */ new Map();
	for (const note of newMessages) {
		const recipient = after.users.find((item) => item.id === note.empfaengerId);
		const role = recipient ? after.roles.find((item) => item.id === recipient.rolleId) : void 0;
		if (!recipient || !role?.systemRole || !NOTIFIED_ROLES.has(role.systemRole)) continue;
		const recipientIds = recipientIdsForRole(role.systemRole, recipient.abteilungId, settings.recipients);
		if (recipientIds.length === 0 && !allowUnmappedRecipients) throw new Error(`Für die Untis-Benachrichtigung fehlt eine Empfänger-ID für die Rolle ${role.bezeichnung}.`);
		const key = `${note.titel}\u0000${note.text}`;
		const group = grouped.get(key) ?? {
			note,
			recipientIds: /* @__PURE__ */ new Set(),
			recipientLabels: /* @__PURE__ */ new Set()
		};
		recipientIds.forEach((id) => group.recipientIds.add(id));
		const departmentLabel = role.systemRole === "al" && recipient.abteilungId ? ` (${recipient.abteilungId.toUpperCase()})` : "";
		group.recipientLabels.add(`${role.bezeichnung}${departmentLabel}`);
		grouped.set(key, group);
	}
	return [...grouped.values()].map(({ note, recipientIds, recipientLabels }, index) => {
		if (!note.antragId) throw new Error("Eine Workflow-Benachrichtigung hat keine Antrags-ID.");
		return {
			eventKey: `${eventKey}:${index}`,
			antragId: note.antragId,
			subject: note.titel.slice(0, 255),
			content: note.text.slice(0, 16e3),
			recipientUserIds: [...recipientIds],
			recipientLabels: [...recipientLabels]
		};
	});
}
export { untisSettingsFromForm as a, normalizeUntisRecipientMappings as i, buildUntisWorkflowPreview as n, untisSettingsToForm as o, emptyUntisNotificationSettingsForm as r, buildUntisWorkflowNotifications as t };
