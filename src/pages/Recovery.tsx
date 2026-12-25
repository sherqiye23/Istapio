import { Link, useSearchParams } from "react-router";
import { useState } from "react";
import { request } from "../session";
import { toast } from "react-toastify";

export default function Recovery({ reset = false }) {
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <main className="max-w-md mx-auto my-20 p-6 space-y-5">
      <h1 className="text-3xl font-bold">
        {reset ? "Reset password" : "Recover account"}
      </h1>
      {done ? (
        <p role="status">
          {reset
            ? "Password updated."
            : "Check your inbox for reset instructions."}
        </p>
      ) : (
        <form
          className="grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await request(
                reset ? "auth/reset-password" : "auth/forgot-password",
                "POST",
                Object.fromEntries(new FormData(e.currentTarget)),
                false,
              );
              setDone(true);
            } catch (error) {
              toast.error(String(error));
            } finally {
              setBusy(false);
            }
          }}
        >
          <input
            required
            className="border rounded-xl p-3"
            name="email"
            type="email"
            aria-label="Email"
            placeholder="Email"
            defaultValue={params.get("email") || ""}
          />
          {reset && (
            <>
              <input
                required
                className="border rounded-xl p-3"
                name="token"
                aria-label="Reset code"
                placeholder="Reset code"
                defaultValue={params.get("token")?.replaceAll(" ", "+") || ""}
              />
              <input
                required
                className="border rounded-xl p-3"
                name="newPassword"
                type="password"
                minLength={8}
                aria-label="New password"
                placeholder="New password"
              />
            </>
          )}
          <button
            disabled={busy}
            className="bg-blue-600 text-white rounded-xl p-3"
          >
            {reset ? "Update password" : "Send instructions"}
          </button>
        </form>
      )}
      {!reset && (
        <Link className="block text-blue-600" to="/reset-password">
          Enter reset code
        </Link>
      )}
      <Link className="block text-blue-600" to="/login">
        Back to login
      </Link>
    </main>
  );
}
