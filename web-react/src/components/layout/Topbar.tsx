import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";

type TopbarProps = {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onToggleMobileSidebar: () => void;
};

const routeTitles: Array<{ pattern: RegExp; title: string; subtitle: string }> = [
  { pattern: /^\/dashboard$/, title: "Dashboard", subtitle: "Operational overview and quick access." },
  { pattern: /^\/categories$/, title: "Categories", subtitle: "Manage product taxonomy." },
  { pattern: /^\/customers$/, title: "Customers", subtitle: "Manage registered customers." },
  { pattern: /^\/suppliers$/, title: "Suppliers", subtitle: "Manage supplier base and terms." },
  { pattern: /^\/products$/, title: "Products", subtitle: "Manage your product catalog." },
  { pattern: /^\/users$/, title: "Users", subtitle: "Manage admin accounts and permissions." },
  { pattern: /^\/suppliers\/[^/]+\/products$/, title: "Supplier Catalog", subtitle: "Manage supplier-product links." },
];

export function Topbar({
  collapsed,
  onToggleSidebar,
  onToggleMobileSidebar,
}: TopbarProps) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const current =
    routeTitles.find((item) => item.pattern.test(location.pathname)) ??
    routeTitles[0];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          onClick={onToggleMobileSidebar}
          aria-label="Abrir menu"
        >
          <MenuIcon />
        </button>
        <button
          type="button"
          className="hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 lg:inline-flex"
          onClick={onToggleSidebar}
          aria-label={collapsed ? "Expandir sidebar" : "Recolher sidebar"}
        >
          <PanelIcon collapsed={collapsed} />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{current.title}</p>
          <p className="truncate text-xs text-slate-500">{current.subtitle}</p>
        </div>

        <div className="hidden w-full max-w-md lg:block">
          <Input placeholder="Search across dashboard..." />
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="hidden text-right md:block">
              <p className="text-sm font-semibold text-slate-900">{user.email}</p>
              <p className="text-xs text-slate-500">{user.roles.join(", ")}</p>
            </div>
            <Button variant="outline" size="sm" onClick={logout}>
              Sair
            </Button>
          </div>
        ) : null}
      </div>
    </header>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

function PanelIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      {collapsed ? <path d="M9 3v18" /> : <path d="M15 3v18" />}
    </svg>
  );
}
