import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import { isAdmin, request, useSession } from "../../../session";
import type { UserType } from "../../../types/auth.types";

type Profile = UserType & {
  companies?: { id: string; name: string }[];
  skills?: { id: string; name: string }[];
};
export default function ProfilePage() {
  const session = useSession();
  const [user, setUser] = useState<Profile>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (session)
      request<Profile>("auth/me")
        .then(setUser)
        .catch((e) => setError(String(e)));
  }, [session]);
  if (!session) return <Navigate replace to="/login" />;
  return (
    <section className="max-w-3xl mx-auto p-8 space-y-5">
      <h1 className="font-bold text-3xl">My profile</h1>
      {user ? (
        <>
          <h2 className="text-xl">
            {user.firstName} {user.lastName}
          </h2>
          <p>{user.email}</p>
          <p>
            Skills:{" "}
            {user.skills?.map((s) => s.name).join(", ") || "None listed"}
          </p>
          {user.companies?.map((c) => (
            <Link
              key={c.id}
              className="block text-blue-600"
              to={"/companies/" + c.id}
            >
              {c.name}
            </Link>
          ))}
        </>
      ) : (
        <p>{error || "Loading profile..."}</p>
      )}
      <Link className="block text-blue-600" to="/jobs?saved=1">
        Saved jobs on this device
      </Link>
      {isAdmin(session) && (
        <Link className="block text-blue-600" to="/admin">
          Admin dashboard
        </Link>
      )}
      <Link className="block text-blue-600" to="/forgot-password">
        Reset password
      </Link>
    </section>
  );
}
