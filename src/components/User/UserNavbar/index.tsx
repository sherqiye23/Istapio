import {
  Send,
  LayoutGrid,
  BriefcaseBusiness,
  Building2,
  Info,
} from "lucide-react";
const icons: Record<string, typeof Send> = {
  Categories: LayoutGrid,
  Jobs: BriefcaseBusiness,
  Companies: Building2,
  About: Info,
};
function NavIcon({ name }: { name: string }) {
  const Icon = icons[name];
  return (
    <Icon
      className="inline-block mr-1 text-blue-600"
      size={17}
      aria-hidden="true"
    />
  );
}
import { useSession, logout } from "../../../session";
import { toast } from "react-toastify";
import { useState } from "react";
import { NavLink } from "react-router";
import { FiMenu, FiX } from "react-icons/fi";
import type { Link } from "../../../types/navbarTypes";

export default function UserNavbar() {
  const [isOpen, setIsOpen] = useState(false);

  const user = useSession();
  const links: Link[] = [
    { name: "Categories", path: "/categories" },
    {
      name: "Jobs",
      path: "/jobs",
    },
    {
      name: "Companies",
      path: "/companies",
    },
    {
      name: "About",
      path: "/about",
    },
  ];

  return (
    <div className="bg-white border-b border-blue-100">
      <div className="max-w-6xl mx-auto px-3 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3 lg:gap-8">
          <button
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
            className="lg:hidden text-2xl"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <FiX /> : <FiMenu />}
          </button>

          <NavLink to="/" className="flex gap-2 items-center">
            <Send
              aria-hidden="true"
              className="bg-blue-600 text-white rounded-xl p-2 size-9"
            />
            <span className="font-bold text-xl text-[var(--primary-color)]">
              Istapio
            </span>
          </NavLink>

          <nav className="hidden lg:flex gap-3">
            {links.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) =>
                  isActive
                    ? "relative text-[var(--primary-color)] after:content-[''] after:absolute after:left-0 after:-bottom-1 after:w-full after:h-[1.5px] after:bg-[var(--primary-color)]"
                    : "relative hover:text-[var(--primary-color)] transition-all duration-300"
                }
              >
                <NavIcon name={link.name} />
                {link.name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 text-sm font-medium">
          {user ? (
            <>
              <NavLink to="/profile">Profile</NavLink>
              <button
                onClick={() =>
                  logout().catch(() =>
                    toast.warning("Signed out locally. Server logout failed."),
                  )
                }
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink
                className="bg-blue-600 text-white rounded-xl py-2 px-3"
                to="/signup"
              >
                Sign up
              </NavLink>
            </>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="lg:hidden border-t bg-[var(--primary-bg)]">
          <nav className="flex flex-col px-4 py-3">
            {links.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `py-3 ${
                    isActive
                      ? "text-[var(--primary-color)] font-semibold"
                      : "hover:text-[var(--primary-color)]"
                  }`
                }
              >
                <NavIcon name={link.name} />
                {link.name}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
