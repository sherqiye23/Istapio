import { useState } from "react";
import { Link, NavLink, Navigate, Outlet } from "react-router";
import {
  BriefcaseBusiness,
  Building2,
  Clock,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Moon,
  Menu,
  X,
  PanelLeft,
  Send,
  Settings,
  Sun,
  Tags,
  UserRound,
} from "lucide-react";
import { toast } from "react-toastify";
import { isAdmin, logout, useSession } from "../session";
import { keys, resources, route } from "../pages/Admin/resources";
import "./admin.css";

const icons = {
  categories: FolderTree,
  companies: Building2,
  jobposts: BriefcaseBusiness,
  vacationtypes: Clock,
  skills: Tags,
  settings: Settings,
};
const links = [
  { to: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  ...keys.map((key) => ({
    to: "/admin/" + route(key),
    label: resources[key],
    Icon: icons[key],
  })),
];
function preferredDark() {
  try {
    return localStorage.getItem("admin-theme") === "dark";
  } catch {
    return false;
  }
}
export default function AdminLayout() {
  const user = useSession();
  const [menu, setMenu] = useState(false);
  const [compact, setCompact] = useState(false);
  const [dark, setDark] = useState(preferredDark);
  if (!isAdmin(user))
    return <Navigate replace to={user ? "/profile" : "/login"} />;
  return (
    <div
      className={"admin-shell min-h-screen md:flex " + (dark ? "night" : "")}
    >
      <title>Admin | Istapio</title>
      <aside
        className={
          "bg-[#12214a] text-white p-3 shrink-0 md:sticky md:top-0 md:h-screen overflow-auto " +
          (compact ? "md:w-20" : "md:w-60")
        }
      >
        <div className="flex items-center justify-between md:justify-center py-2 md:py-5">
          <Link
            to="/"
            aria-label="Istapio home"
            className="flex items-center gap-2 text-xl font-bold"
          >
            <Send size={24} className="text-teal-300" />
            <span className={compact ? "md:hidden" : ""}>Istapio</span>
          </Link>
          <button
            aria-expanded={menu}
            aria-controls="sections"
            className="flex items-center gap-2 rounded-lg bg-white/10 py-2 px-3 text-sm md:hidden"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X size={18} /> : <Menu size={18} />} Admin menu
          </button>
        </div>
        <nav
          aria-label="Admin sections"
          id="sections"
          className={
            (menu ? "grid" : "hidden") +
            " grid-cols-2 gap-1 md:flex md:flex-col py-2"
          }
        >
          {links.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              onClick={() => setMenu(false)}
              end
              to={to}
              aria-label={label}
              title={label}
              className={({ isActive }) =>
                "flex items-center gap-2 md:gap-3 rounded-xl px-2 md:px-4 py-3 text-sm font-medium " +
                (isActive
                  ? "bg-blue-600 text-white"
                  : "text-blue-100 hover:bg-white/10")
              }
            >
              <Icon size={20} aria-hidden="true" />
              <span className={compact ? "md:hidden" : ""}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="admin-header flex items-center gap-3 px-4 py-3 md:px-8 border-b">
          <button
            className="hidden md:block p-2"
            aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!compact}
            onClick={() => setCompact(!compact)}
          >
            <PanelLeft size={21} />
          </button>
          <strong className="hidden md:block">Admin panel</strong>
          <button
            className="ml-auto p-2"
            aria-label={dark ? "Light mode" : "Dark mode"}
            onClick={() => {
              setDark(!dark);
              try {
                localStorage.setItem("admin-theme", dark ? "light" : "dark");
              } catch {
                /* Keep the theme for this visit. */
              }
            }}
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <Link className="flex gap-2 items-center min-w-0 link" to="/profile">
            <UserRound className="shrink-0" size={19} />
            <span className="truncate">{user?.firstName || "Profile"}</span>
          </Link>
          <button
            className="field flex gap-2 items-center shrink-0"
            onClick={() =>
              logout().catch(() =>
                toast.warning("Signed out locally. Server logout failed."),
              )
            }
          >
            <LogOut size={18} />
            Log out
          </button>
        </header>
        <main className="p-4 md:p-8 max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
