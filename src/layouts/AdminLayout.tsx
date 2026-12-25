import { Link, NavLink, Navigate, Outlet } from "react-router";
import { isAdmin, useSession } from "../session";
import { keys, resources, route } from "../pages/Admin/resources";

export default function AdminLayout() {
  const user = useSession();
  if (!isAdmin(user))
    return <Navigate replace to={user ? "/profile" : "/login"} />;
  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="md:w-60 bg-white border-r p-4">
        <Link to="/" className="font-bold text-2xl text-blue-600">
          Istapio
        </Link>
        <nav className="flex md:flex-col gap-1 overflow-x-auto mt-5">
          {["", ...keys].map((key) => (
            <NavLink
              key={key}
              end
              to={
                key
                  ? "/admin/" + route(key as keyof typeof resources)
                  : "/admin"
              }
              className={({ isActive }) =>
                "rounded-xl whitespace-nowrap px-4 py-3 " +
                (isActive ? "bg-blue-600 text-white" : "hover:bg-slate-100")
              }
            >
              {key ? resources[key as keyof typeof resources] : "Dashboard"}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 min-w-0 p-4 md:p-8">
        <header className="flex justify-between gap-4 mb-8">
          <strong>Admin panel</strong>
          <Link className="link" to="/profile">
            {user?.firstName} / Profile
          </Link>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
