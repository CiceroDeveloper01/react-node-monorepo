import { NavLink } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
};

export function Sidebar({ collapsed, mobileOpen, onMobileClose }: SidebarProps) {
  const { hasAnyRole } = useAuth();
  const links = [
    ...(hasAnyRole(["ADMIN"]) ? [{ to: "/dashboard", label: "Dashboard", icon: GridIcon }] : []),
    ...(hasAnyRole(["ADMIN"]) ? [{ to: "/categories", label: "Categories", icon: TagIcon }] : []),
    ...(hasAnyRole(["ADMIN", "CUSTOMER"]) ? [{ to: "/customers", label: "Customers", icon: UsersIcon }] : []),
    ...(hasAnyRole(["ADMIN", "SUPPLIER"]) ? [{ to: "/suppliers", label: "Suppliers", icon: BuildingIcon }] : []),
    ...(hasAnyRole(["ADMIN", "SUPPLIER"]) ? [{ to: "/products", label: "Products", icon: BoxIcon }] : []),
    ...(hasAnyRole(["ADMIN", "SUPPLIER"])
      ? [{ to: "/suppliers/demo-supplier-id/products", label: "Supplier Catalog", icon: LinkIcon }]
      : []),
    ...(hasAnyRole(["ADMIN"]) ? [{ to: "/users", label: "Users", icon: ShieldIcon }] : []),
  ];

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onMobileClose}
          aria-label="Fechar menu"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen flex-col border-r border-slate-200 bg-white transition-all lg:translate-x-0 ${
          collapsed ? "w-20" : "w-72"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex h-16 items-center border-b border-slate-100 px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
            ERP
          </div>
          {!collapsed ? <p className="ml-3 text-sm font-semibold text-slate-800">SaaS Admin</p> : null}
        </div>

        <nav className="space-y-1 p-3">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onMobileClose}
                className={({ isActive }) =>
                  `group flex items-center rounded-xl px-3 py-2.5 text-sm transition ${
                    isActive
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  } ${collapsed ? "justify-center" : "gap-3"}`
                }
                title={collapsed ? link.label : undefined}
              >
                <Icon />
                {!collapsed ? <span>{link.label}</span> : null}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

function iconClassName() {
  return "h-4 w-4 shrink-0";
}

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClassName()}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClassName()}>
      <path d="M20 10L12 2H4v8l8 8 8-8z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClassName()}>
      <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <path d="M20 8v6" />
      <path d="M23 11h-6" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClassName()}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M8 8h2M14 8h2M8 12h2M14 12h2M8 16h8" />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClassName()}>
      <path d="M21 8l-9-5-9 5 9 5 9-5z" />
      <path d="M3 8v8l9 5 9-5V8" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClassName()}>
      <path d="M10 13a5 5 0 007 0l2-2a5 5 0 00-7-7l-1 1" />
      <path d="M14 11a5 5 0 00-7 0l-2 2a5 5 0 007 7l1-1" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClassName()}>
      <path d="M12 3l7 3v6c0 4.97-3.05 8.64-7 10-3.95-1.36-7-5.03-7-10V6l7-3z" />
      <path d="M9.5 12.5l1.75 1.75L15 10.5" />
    </svg>
  );
}
