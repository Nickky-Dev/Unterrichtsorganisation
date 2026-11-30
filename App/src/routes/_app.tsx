import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { homeFor, pathAllowed } from "@/lib/domain";
import { usePortalReady, useSession } from "@/lib/store";
import { BootScreen, Shell } from "@/components/shell";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const ready = usePortalReady();
  const { user, role } = useSession();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!ready) return;
    if (!user || !role) {
      void navigate({ to: "/", replace: true });
      return;
    }
    if (!pathAllowed(pathname, role.systemRole)) {
      void navigate({ to: homeFor(role.systemRole), replace: true });
    }
  }, [ready, user, role, pathname, navigate]);

  if (!ready || !user || !role || !pathAllowed(pathname, role.systemRole)) {
    return <BootScreen />;
  }

  return (
    <Shell user={user} role={role}>
      <Outlet />
    </Shell>
  );
}
