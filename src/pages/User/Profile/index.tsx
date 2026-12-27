import { timeoutMessage } from "../../../apiTimeout";
import { UserRound, Sparkles, Building2 } from "lucide-react";
import { Link, Navigate } from "react-router";
import { isAdmin, useSession } from "../../../session";
import { useResource } from "../../../catalog";
import type { UserType } from "../../../types/auth.types";

type Entry = { id: string; name: string };
type Profile = Pick<UserType, "email" | "firstName" | "lastName"> & {
  created?: string;
  companies?: Entry[];
  skills?: Entry[];
};
function Account() {
  const { data: user, error, retry } = useResource<Profile>("auth/me");
  if (error)
    return (
      <div role="alert" className="panel">
        {error === timeoutMessage
          ? timeoutMessage
          : "Could not load your profile."}{" "}
        <button className="link" onClick={retry}>
          Try again
        </button>
      </div>
    );
  if (!user)
    return (
      <div className="panel space-y-4" role="status">
        <span className="sr-only">Loading profile...</span>
        <div className="w-2/3 h-7 rounded bg-slate-200 motion-safe:animate-pulse" />
        <div className="w-1/2 h-5 rounded bg-slate-100 motion-safe:animate-pulse" />
      </div>
    );
  return (
    <>
      <article className="panel space-y-2 border-blue-200 bg-gradient-to-r from-blue-50 to-teal-50">
        <UserRound
          className="size-12 p-2 rounded-2xl bg-blue-600 text-white"
          aria-hidden="true"
        />
        <h2 className="text-2xl font-semibold">
          {user.firstName} {user.lastName}
        </h2>
        <p className="text-slate-600">{user.email}</p>
        {user.created && Number.isFinite(Date.parse(user.created)) && (
          <p className="text-sm text-slate-500">
            Member since{" "}
            <time dateTime={user.created}>
              {new Date(user.created).toLocaleDateString("en", {
                dateStyle: "long",
              })}
            </time>
          </p>
        )}
      </article>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="panel space-y-4">
          <h2 className="text-lg font-semibold">
            <Sparkles
              aria-hidden="true"
              className="inline mr-2 text-violet-600"
            />
            Skills
          </h2>
          {user.skills?.length ? (
            <ul className="flex flex-wrap gap-2">
              {user.skills.map((skill) => (
                <li
                  key={skill.id}
                  className="bg-blue-50 text-blue-800 rounded-xl px-3 py-1 max-w-full"
                >
                  {skill.name}
                </li>
              ))}
            </ul>
          ) : (
            <p>No skills listed yet.</p>
          )}
        </section>
        <section className="panel space-y-4">
          <h2 className="text-lg font-semibold">
            <Building2
              aria-hidden="true"
              className="inline mr-2 text-teal-700"
            />
            My companies
          </h2>
          {user.companies?.length ? (
            <ul className="space-y-3">
              {user.companies.map((company) => (
                <li key={company.id}>
                  <Link
                    className="link"
                    to={"/companies/" + encodeURIComponent(company.id)}
                  >
                    {company.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>No companies linked yet.</p>
          )}
        </section>
      </div>
    </>
  );
}
export default function ProfilePage() {
  const session = useSession();
  if (!session) return <Navigate replace to="/login" />;
  return (
    <section className="max-w-3xl mx-auto space-y-5">
      <h1 className="text-3xl font-bold">My profile</h1>
      <Account key={session.userId} />
      <nav aria-label="Account" className="flex flex-wrap gap-5">
        <Link className="link" to="/jobs?saved=1">
          Saved jobs on this device
        </Link>
        {isAdmin(session) && (
          <Link className="link" to="/admin">
            Admin dashboard
          </Link>
        )}
        <Link className="link" to="/forgot-password">
          Reset password
        </Link>
      </nav>
    </section>
  );
}
