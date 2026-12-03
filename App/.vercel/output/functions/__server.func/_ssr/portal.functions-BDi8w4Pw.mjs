import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/portal.functions-BDi8w4Pw.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function isRecord(value) {
	return typeof value === "object" && value !== null;
}
function str(value, max = 4e3) {
	return typeof value === "string" ? value.slice(0, max) : "";
}
function isAbteilung(value) {
	return value === "emt" || value === "ipt" || value === "bbwq";
}
function formOf(value) {
	const raw = isRecord(value) ? value : {};
	return {
		anlass: str(raw.anlass, 80),
		titel: str(raw.titel, 160),
		beschreibung: str(raw.beschreibung, 4e3),
		klasse: str(raw.klasse, 40),
		datum: str(raw.datum, 20),
		raum: str(raw.raum, 80),
		stunden: str(raw.stunden, 20),
		partner: str(raw.partner, 160)
	};
}
function untisSettingsFormOf(value) {
	const raw = isRecord(value) ? value : {};
	const recipients = isRecord(raw.recipients) ? raw.recipients : {};
	const al = isRecord(recipients.al) ? recipients.al : {};
	return {
		enabled: raw.enabled === true,
		tenantId: str(raw.tenantId, 20),
		schoolYearId: str(raw.schoolYearId, 20),
		recipients: {
			secretariat: str(recipients.secretariat, 2e3),
			al: {
				emt: str(al.emt, 2e3),
				ipt: str(al.ipt, 2e3),
				bbwq: str(al.bbwq, 2e3)
			},
			ssl: str(recipients.ssl, 2e3),
			sl: str(recipients.sl, 2e3)
		}
	};
}
function userOf(value) {
	const raw = isRecord(value) ? value : {};
	const abteilung = raw.abteilungId;
	return {
		benutzername: str(raw.benutzername, 32),
		passwort: str(raw.passwort, 200),
		vorname: str(raw.vorname, 80),
		nachname: str(raw.nachname, 80),
		email: str(raw.email, 160),
		rolleId: str(raw.rolleId, 40),
		abteilungId: isAbteilung(abteilung) ? abteilung : null
	};
}
var loadPortal_createServerFn_handler = createServerRpc({
	id: "2bbd13e5e6bc0ed2bca4781092bd12087a038746ff44fc75ac4a0be9f5fdc641",
	name: "loadPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => loadPortal.__executeServer(opts));
var loadPortal = createServerFn({ method: "POST" }).handler(loadPortal_createServerFn_handler, async () => {
	return (await import("./portal.server-mVIjX4u-.mjs")).loadPortal();
});
var loginPortal_createServerFn_handler = createServerRpc({
	id: "ca6d81f3a109da4ab6989aa058e601818eee455a45d003fc829c3bf122f32c27",
	name: "loginPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => loginPortal.__executeServer(opts));
var loginPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(loginPortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).login(str(data?.benutzername, 80), str(data?.passwort, 200));
});
var logoutPortal_createServerFn_handler = createServerRpc({
	id: "f4ba6062a6173e304d82a8154f311367eae2269c098e6d0f905f41591511567e",
	name: "logoutPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => logoutPortal.__executeServer(opts));
var logoutPortal = createServerFn({ method: "POST" }).handler(logoutPortal_createServerFn_handler, async () => {
	return (await import("./portal.server-mVIjX4u-.mjs")).logout();
});
var resetPortal_createServerFn_handler = createServerRpc({
	id: "a859629eba58ead059dd3dbb77fe87e244b922503a910fb86ef6517c627ab2b4",
	name: "resetPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => resetPortal.__executeServer(opts));
var resetPortal = createServerFn({ method: "POST" }).handler(resetPortal_createServerFn_handler, async () => {
	return (await import("./portal.server-mVIjX4u-.mjs")).resetDemo();
});
var saveUserPortal_createServerFn_handler = createServerRpc({
	id: "6f64254923ed5117e43f579f2c52c75af65deda801eb9545432ca369f6d90ae6",
	name: "saveUserPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => saveUserPortal.__executeServer(opts));
var saveUserPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(saveUserPortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).saveUser(userOf(data?.input), data?.id ? str(data.id, 40) : void 0);
});
var deleteUserPortal_createServerFn_handler = createServerRpc({
	id: "76d369e8b7cb9519cc73a6e0ac1811d46925d43ccb154837e67883a01a2804f4",
	name: "deleteUserPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => deleteUserPortal.__executeServer(opts));
var deleteUserPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(deleteUserPortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).deleteUser(str(data?.id, 40));
});
var saveRolePortal_createServerFn_handler = createServerRpc({
	id: "e59f8184c1edac0c20c03f757b4a904fbacc83611c0ca696a85f40de04a53568",
	name: "saveRolePortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => saveRolePortal.__executeServer(opts));
var saveRolePortal = createServerFn({ method: "POST" }).validator((data) => data).handler(saveRolePortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).saveRole({
		bezeichnung: str(data?.bezeichnung, 80),
		beschreibung: str(data?.beschreibung, 500),
		permissions: data.permissions
	}, data?.id ? str(data.id, 40) : void 0);
});
var deleteRolePortal_createServerFn_handler = createServerRpc({
	id: "a880ed542be60a35aaa3c8bdde066a627367b503d793ffdf600b2c05bd547b28",
	name: "deleteRolePortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => deleteRolePortal.__executeServer(opts));
var deleteRolePortal = createServerFn({ method: "POST" }).validator((data) => data).handler(deleteRolePortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).deleteRole(str(data?.id, 40));
});
var createEntwurfPortal_createServerFn_handler = createServerRpc({
	id: "8373611da69309c54e95b2dfb52207e5701869eef4b5a8d1faabea9cd5fc02b9",
	name: "createEntwurfPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => createEntwurfPortal.__executeServer(opts));
var createEntwurfPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(createEntwurfPortal_createServerFn_handler, async ({ data }) => {
	if (!isAbteilung(data?.abteilungId)) return {
		ok: false,
		error: "Bitte eine Abteilung wählen."
	};
	return (await import("./portal.server-mVIjX4u-.mjs")).createEntwurf(data.abteilungId);
});
var updateEntwurfPortal_createServerFn_handler = createServerRpc({
	id: "f0129cbd73d9fec400024df199b0361153156f162e80c7449c4a3bf1ee9fd6cb",
	name: "updateEntwurfPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => updateEntwurfPortal.__executeServer(opts));
var updateEntwurfPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(updateEntwurfPortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).updateEntwurf(str(data?.id, 40), formOf(data?.patch));
});
var deleteEntwurfPortal_createServerFn_handler = createServerRpc({
	id: "4e60eac8f96963f9547339f8c180427c3e8250735f37c664db9ab0d9fac28b38",
	name: "deleteEntwurfPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => deleteEntwurfPortal.__executeServer(opts));
var deleteEntwurfPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(deleteEntwurfPortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).deleteEntwurf(str(data?.id, 40));
});
var submitEntwurfPortal_createServerFn_handler = createServerRpc({
	id: "5492304dc3700b992330081099b308b2e9ba34be6ccda3f52049772f60f6ec56",
	name: "submitEntwurfPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => submitEntwurfPortal.__executeServer(opts));
var submitEntwurfPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(submitEntwurfPortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).submitEntwurf(str(data?.id, 40));
});
var antragAction_createServerFn_handler = createServerRpc({
	id: "b80e186e47a58ab39cc72ad5c7977b69cfbba1255192df8e8b8d1c10c93b11e1",
	name: "antragAction",
	filename: "src/lib/portal.functions.ts"
}, (opts) => antragAction.__executeServer(opts));
var antragAction = createServerFn({ method: "POST" }).validator((data) => data).handler(antragAction_createServerFn_handler, async ({ data }) => {
	const api = await import("./portal.server-mVIjX4u-.mjs");
	const id = str(data?.id, 40);
	const bemerkung = str(data?.bemerkung, 1e3);
	switch (data?.kind) {
		case "withdraw": return api.withdraw(id, bemerkung);
		case "k": return api.setKFeld(id, Boolean(data.kFeld));
		case "signAl": return api.signAl(id, bemerkung, Boolean(data.kFeld));
		case "reroute":
			if (!isAbteilung(data.abteilungId)) return {
				ok: false,
				error: "Bitte eine Abteilung wählen."
			};
			return api.reroute(id, data.abteilungId, bemerkung);
		case "signSsl": return api.signSsl(id, bemerkung);
		case "approve": return api.approve(id, bemerkung);
		case "reject": return api.reject(id, bemerkung);
		case "signSek": return api.signSek(id, bemerkung);
		case "rollback": return api.rollback(id, bemerkung);
		case "kenntnis": return api.kenntnis(id);
		case "read": return api.markGelesen(id);
		case "readAll": return api.markAllGelesen();
		default: return {
			ok: false,
			error: "Unbekannte Aktion."
		};
	}
});
var saveDatabasePortal_createServerFn_handler = createServerRpc({
	id: "9ac897d9a7655836d79b7048b3c4dd98ef93df6b7b3043c7a7becd1638162f58",
	name: "saveDatabasePortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => saveDatabasePortal.__executeServer(opts));
var saveDatabasePortal = createServerFn({ method: "POST" }).validator((data) => data).handler(saveDatabasePortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).saveDatabase(str(data?.bezeichnung, 80), str(data?.notiz, 280));
});
var sendUntisManualTestPortal_createServerFn_handler = createServerRpc({
	id: "af238284979464eafe83fc2c05c964141729d99e449d6de02f1ed516394d8bba",
	name: "sendUntisManualTestPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => sendUntisManualTestPortal.__executeServer(opts));
var sendUntisManualTestPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(sendUntisManualTestPortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).sendUntisManualTest({
		recipientUserId: Number(str(data?.recipientUserId, 10)),
		subject: str(data?.subject, 255),
		content: str(data?.content, 16e3)
	});
});
var getUntisNotificationAdminDataPortal_createServerFn_handler = createServerRpc({
	id: "e883f33c4291cffe0e9d5345fdbdba7da3093196864e020feecdd74620abaa83",
	name: "getUntisNotificationAdminDataPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => getUntisNotificationAdminDataPortal.__executeServer(opts));
var getUntisNotificationAdminDataPortal = createServerFn({ method: "POST" }).handler(getUntisNotificationAdminDataPortal_createServerFn_handler, async () => {
	return (await import("./portal.server-mVIjX4u-.mjs")).getUntisNotificationAdminData();
});
var saveUntisNotificationSettingsPortal_createServerFn_handler = createServerRpc({
	id: "d18fbde4df1411b9d6b9fc5ad03caa9fee003999cb68ccefaae953af8129096c",
	name: "saveUntisNotificationSettingsPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => saveUntisNotificationSettingsPortal.__executeServer(opts));
var saveUntisNotificationSettingsPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(saveUntisNotificationSettingsPortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).saveUntisNotificationSettings(untisSettingsFormOf(data?.settings));
});
var retryUntisNotificationPortal_createServerFn_handler = createServerRpc({
	id: "8b6085658556a79f18ca8c494da529b28cf60463bf19b2a70f55fe7eef9859ef",
	name: "retryUntisNotificationPortal",
	filename: "src/lib/portal.functions.ts"
}, (opts) => retryUntisNotificationPortal.__executeServer(opts));
var retryUntisNotificationPortal = createServerFn({ method: "POST" }).validator((data) => data).handler(retryUntisNotificationPortal_createServerFn_handler, async ({ data }) => {
	return (await import("./portal.server-mVIjX4u-.mjs")).retryUntisNotification(str(data?.id, 80), data?.confirmNoDelivery === true);
});
export { antragAction_createServerFn_handler, createEntwurfPortal_createServerFn_handler, deleteEntwurfPortal_createServerFn_handler, deleteRolePortal_createServerFn_handler, deleteUserPortal_createServerFn_handler, getUntisNotificationAdminDataPortal_createServerFn_handler, loadPortal_createServerFn_handler, loginPortal_createServerFn_handler, logoutPortal_createServerFn_handler, resetPortal_createServerFn_handler, retryUntisNotificationPortal_createServerFn_handler, saveDatabasePortal_createServerFn_handler, saveRolePortal_createServerFn_handler, saveUntisNotificationSettingsPortal_createServerFn_handler, saveUserPortal_createServerFn_handler, sendUntisManualTestPortal_createServerFn_handler, submitEntwurfPortal_createServerFn_handler, updateEntwurfPortal_createServerFn_handler };
