import { o as __toESM } from "./_runtime.mjs";
import { b as useNavigate, f as useRouterState, h as Outlet, y as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "./_libs/@radix-ui/react-compose-refs+[...].mjs";
import { d as homeFor, m as pathAllowed, o as canCreateAntrag, p as needsAction, t as ABTEILUNGEN, u as fullName } from "./_ssr/domain-Bhp50a9b.mjs";
import { _ as usePortalReady, g as usePortal, h as cn, m as buttonClass, s as Modal, t as Button, v as useSession } from "./_ssr/ui-XgGFX66f.mjs";
import { c as ScrollText, d as Menu, f as LogOut, g as Database, h as FilePenLine, l as Plus, m as FolderOpen, n as Users, p as Inbox, r as UserRound, s as Shield, t as X } from "./_libs/lucide-react.mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { t as ThemeToggle } from "./_ssr/theme-toggle-CNrpNbvC.mjs";
import { n as require_jsx_runtime } from "./_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/_app-ByMWJRQH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NAV = [
	{
		to: "/posteingang",
		label: "Posteingang",
		icon: Inbox
	},
	{
		to: "/antraege",
		label: "Anträge",
		icon: FolderOpen
	},
	{
		to: "/entwuerfe",
		label: "Entwürfe",
		icon: FilePenLine
	},
	{
		to: "/eigene",
		label: "Eigene Anträge",
		icon: UserRound
	},
	{
		to: "/log",
		label: "Logdaten",
		icon: ScrollText
	},
	{
		to: "/admin/benutzer",
		label: "Benutzerverwaltung",
		icon: Users
	},
	{
		to: "/admin/rollen",
		label: "Rollenverwaltung",
		icon: Shield
	},
	{
		to: "/admin/datenbank",
		label: "Datenbank",
		icon: Database
	}
];
function allowedNav(sys) {
	return NAV.filter((item) => {
		if (item.to.startsWith("/admin")) return sys === "admin";
		if (item.to === "/log") return sys === "ssl" || sys === "sl";
		if (item.to === "/eigene") return sys === "al" || sys === "ssl" || sys === "sl";
		if (item.to === "/entwuerfe") return sys === "lehrer" || sys === "al" || sys === "ssl" || sys === "sl";
		if (item.to === "/antraege" || item.to === "/posteingang") return sys !== "admin";
		return false;
	});
}
function Shell({ user, role, children }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const navigate = useNavigate();
	const antraege = usePortal((s) => s.antraege);
	const nachrichten = usePortal((s) => s.nachrichten);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [createOpen, setCreateOpen] = (0, import_react.useState)(false);
	const [dept, setDept] = (0, import_react.useState)("emt");
	const [resetOpen, setResetOpen] = (0, import_react.useState)(false);
	const unread = nachrichten.filter((item) => item.empfaengerId === user.id && !item.gelesen).length;
	const queue = antraege.filter((item) => needsAction(user, role, item)).length;
	const items = allowedNav(role.systemRole);
	const deptName = user.abteilungId ? ABTEILUNGEN.find((item) => item.id === user.abteilungId)?.kuerzel : null;
	async function startDraft() {
		const res = await usePortal.getState().createEntwurf(dept);
		if (!res.ok) {
			toast.error(res.error);
			return;
		}
		setCreateOpen(false);
		setOpen(false);
		navigate({
			to: "/entwuerfe/$id",
			params: { id: res.id }
		});
	}
	const nav = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full flex-col bg-sheet",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-line px-5 py-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-xl leading-tight font-semibold text-ink",
					children: "TGBBZ 1"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl bg-pine-soft px-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-pine",
						children: fullName(user)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-pine",
						children: [role.bezeichnung, deptName ? ` · ${deptName}` : ""]
					})]
				}), canCreateAntrag(role.systemRole) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					className: "mt-3 w-full",
					onClick: () => setCreateOpen(true),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "Neuer Antrag"]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "flex-1 space-y-1 overflow-y-auto px-3 pb-4",
				children: items.map((item) => {
					const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
					const badge = item.to === "/posteingang" ? unread : item.to === "/antraege" ? queue : 0;
					const Icon = item.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: item.to,
						onClick: () => setOpen(false),
						"aria-current": active ? "page" : void 0,
						className: cn("flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold", active ? "bg-pine-soft text-pine" : "text-ink hover:bg-paper"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4 shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex-1",
								children: item.label
							}),
							badge > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-flex min-w-6 justify-center rounded-full bg-copper px-1.5 py-0.5 text-xs text-sheet",
								children: badge
							}) : null
						]
					}, item.to);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 border-t border-line p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {}),
					role.systemRole === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setResetOpen(true),
						className: "flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm text-muted hover:bg-paper",
						children: "Demodaten zurücksetzen"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							usePortal.getState().logout().then(() => navigate({ to: "/" }));
						},
						className: "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-copper hover:bg-copper-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4" }), "Abmelden"]
					})
				]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-paper md:grid md:h-screen md:grid-cols-[18rem_minmax(0,1fr)] md:overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "hidden border-r border-line md:block",
				children: nav
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "md:h-screen md:overflow-y-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex size-11 items-center justify-center rounded-xl border border-line bg-sheet",
						onClick: () => setOpen(true),
						"aria-label": "Menü öffnen",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-lg font-semibold",
						children: "TGBBZ 1"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "px-4 py-6 md:px-10 md:py-8",
					children
				})]
			}),
			open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-0 z-40 md:hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "absolute inset-0 bg-ink/40",
						"aria-label": "Menü schließen",
						onClick: () => setOpen(false)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-y-0 left-0 w-[min(100%-3rem,18rem)] shadow-lg",
						children: nav
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setOpen(false),
						className: "absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-xl bg-sheet",
						"aria-label": "Schließen",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
				open: createOpen,
				onOpenChange: setCreateOpen,
				title: "Neuer Antrag",
				description: "Für welche Abteilung wird der Antrag in der Datenbank angelegt?",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: ABTEILUNGEN.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border px-3 py-3", dept === item.id ? "border-pine bg-pine-soft" : "border-line"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: "abteilung",
							className: "mt-1 accent-pine",
							checked: dept === item.id,
							onChange: () => setDept(item.id)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold",
							children: item.kuerzel
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm text-muted",
							children: item.name
						})] })]
					}, item.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => setCreateOpen(false),
						children: "Abbrechen"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: buttonClass(),
						onClick: startDraft,
						children: "Erstellen"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				open: resetOpen,
				onOpenChange: setResetOpen,
				title: "Demodaten zurücksetzen?",
				description: "Benutzer, Anträge und das Protokoll in der Datenbank werden auf den Ausgangsstand gesetzt. Der Name deiner Datenbank bleibt.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => setResetOpen(false),
						children: "Abbrechen"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "copper",
						onClick: () => {
							usePortal.getState().resetDemo().then((res) => {
								setResetOpen(false);
								if (!res.ok) {
									toast.error(res.error);
									return;
								}
								toast.success("Demodaten in der Datenbank zurückgesetzt.");
								navigate({ to: "/" });
							});
						},
						children: "Zurücksetzen"
					})]
				})
			})
		]
	});
}
function BootScreen() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl font-semibold text-ink",
			children: "TGBBZ 1"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Portal wird geladen …"
		})]
	});
}
function AppLayout() {
	const ready = usePortalReady();
	const { user, role } = useSession();
	const navigate = useNavigate();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		if (!user || !role) {
			navigate({
				to: "/",
				replace: true
			});
			return;
		}
		if (!pathAllowed(pathname, role.systemRole)) navigate({
			to: homeFor(role.systemRole),
			replace: true
		});
	}, [
		ready,
		user,
		role,
		pathname,
		navigate
	]);
	if (!ready || !user || !role || !pathAllowed(pathname, role.systemRole)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BootScreen, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		user,
		role,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
export { AppLayout as component };
