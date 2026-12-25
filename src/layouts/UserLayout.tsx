import { Outlet, ScrollRestoration, useLocation } from "react-router";
import UserNavbar from "../components/User/UserNavbar";
import UserFooter from "../components/User/UserFooter";

export default function UserLayout() {
  const { pathname } = useLocation();
  const [, section, id] = pathname.split("/");
  const name = section
    ? section.charAt(0).toUpperCase() + section.slice(1)
    : "Find jobs";
  return (
    <>
      <div className="min-h-screen grid grid-cols-1 grid-rows-[auto_1fr_auto]">
        {!id && <title>{name + " | Istapio"}</title>}
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3"
        >
          Skip to content
        </a>
        <UserNavbar key={pathname} />
        <main id="content" tabIndex={-1} className="px-4 py-8">
          <Outlet />
        </main>
        <UserFooter />
        <ScrollRestoration getKey={(location) => location.pathname} />
      </div>
    </>
  );
}
