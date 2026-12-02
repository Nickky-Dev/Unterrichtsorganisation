import { o as __toESM } from "../_runtime.mjs";
import { b as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { d as homeFor, i as abteilungOf, u as fullName } from "./domain-Bhp50a9b.mjs";
import { _ as usePortalReady, g as usePortal, p as TextInput, t as Button, v as useSession } from "./ui-XgGFX66f.mjs";
import { t as ThemeToggle } from "./theme-toggle-CNrpNbvC.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-BC5LEd53.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STEPS = [
	"Lehrkraft stellt den Antrag. Er liegt sofort in der Datenbank.",
	"Die Abteilungsleitung zeichnet zweifach ab, setzt Feld K oder leitet um.",
	"Die stellvertretende Schulleitung zeichnet zweifach ab.",
	"Die Schulleitung genehmigt oder lehnt ab.",
	"Das Sekretariat zeichnet ab. Danach ist der Antrag abgeschlossen."
];
function LoginPage() {
	const ready = usePortalReady();
	const navigate = useNavigate();
	const { user, role } = useSession();
	const directory = usePortal((s) => s.directory);
	const loadError = usePortal((s) => s.loadError);
	const [benutzername, setBenutzername] = (0, import_react.useState)("");
	const [passwort, setPasswort] = (0, import_react.useState)("");
	const [show, setShow] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!ready || !user || !role) return;
		navigate({
			to: homeFor(role.systemRole),
			replace: true
		});
	}, [
		ready,
		user,
		role,
		navigate
	]);
	async function enter(name, password) {
		const res = await usePortal.getState().login(name, password);
		if (!res.ok) {
			setError(res.error);
			return;
		}
		setError("");
		navigate({ to: res.to });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-paper",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "bg-pine px-5 py-8 text-sheet md:hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl leading-tight font-semibold",
				children: "TGBBZ 1"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-sm text-sm text-sheet/85",
				children: "Anträge vom Stellen bis zur Abzeichnung im Sekretariat — gespeichert in der Datenbank."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "md:grid md:min-h-screen md:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "hidden flex-col justify-between bg-pine px-12 py-16 text-sheet md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "max-w-md font-display text-5xl leading-none font-semibold text-balance",
						children: "TGBBZ 1"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 max-w-md text-lg text-sheet/85",
						children: "Ein Vorgang, fünf Stationen. Jede Abzeichnung wird protokolliert."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-10 max-w-md space-y-4",
						children: STEPS.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex size-8 shrink-0 items-center justify-center rounded-full bg-sheet/15 font-semibold",
								children: index + 1
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "pt-1 text-sm leading-relaxed text-sheet/90",
								children: step
							})]
						}, step))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-10 max-w-md text-sm text-sheet/70",
						children: "Eine Genehmigung kann die Schulleitung zurücknehmen, solange das Sekretariat noch nicht abgezeichnet hat. Danach wandert die Rückabwicklung über Stellvertretung und Abteilungsleitung ins Archiv."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "flex items-center px-5 py-8 md:px-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto w-full max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-5 flex justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, { compact: true })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-3xl font-semibold text-ink",
							children: "Anmelden"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "Zugänge liegen in der Datenbank. Nach der Anmeldung als Administration trägst du den Namen deiner Datenbank ein und legst echte Benutzer an."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-6 space-y-4",
							onSubmit: (event) => {
								event.preventDefault();
								enter(benutzername, passwort);
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mb-1.5 block text-sm font-semibold",
										children: "Benutzername"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
										autoComplete: "username",
										value: benutzername,
										onChange: (event) => setBenutzername(event.target.value),
										placeholder: "z. B. lehrer"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mb-1.5 flex items-center justify-between text-sm font-semibold",
										children: ["Passwort", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "font-semibold text-pine",
											onClick: () => setShow((value) => !value),
											children: show ? "Verbergen" : "Anzeigen"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
										type: show ? "text" : "password",
										autoComplete: "current-password",
										value: passwort,
										onChange: (event) => setPasswort(event.target.value)
									})]
								}),
								error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper",
									role: "alert",
									children: error
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									className: "w-full",
									children: "Anmelden"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-ink",
									children: "Demozugänge"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted",
									children: "Zum Ausprobieren. Echte Konten legt die Administration danach in der Datenbank an."
								}),
								loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 rounded-lg bg-copper-soft px-3 py-2 text-sm text-copper",
									role: "alert",
									children: loadError
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 grid grid-cols-2 gap-2",
									children: directory.map((account) => {
										const dept = account.abteilungId ? abteilungOf(account.abteilungId).kuerzel : null;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: !ready,
											onClick: () => enter(account.benutzername, account.passwort),
											className: "min-h-11 rounded-xl border border-line bg-sheet px-3 py-2 text-left hover:border-pine hover:bg-pine-soft disabled:opacity-50",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "block text-xs text-muted",
													children: [account.rolle, dept ? ` · ${dept}` : ""]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-sm font-semibold text-ink",
													children: fullName(account)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "block font-mono text-xs text-muted",
													children: [
														account.benutzername,
														" · ",
														account.passwort
													]
												})
											]
										}, account.benutzername);
									})
								})
							]
						})
					]
				})
			})]
		})]
	});
}
export { LoginPage as component };
