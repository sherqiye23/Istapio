import PasswordInput from "../components/PasswordInput";
import { Link, useSearchParams } from "react-router";
import { useState } from "react";
import { request } from "../session";

export default function Recovery({ reset = false }) {
  const [params] = useSearchParams();
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <main className="account-bg min-h-screen grid place-items-center p-4">
      <div className="panel w-full max-w-md space-y-5">
        <title>
          {reset ? "Reset password | Istapio" : "Recover account | Istapio"}
        </title>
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
              const fields = new FormData(e.currentTarget);
              if (
                reset &&
                fields.get("newPassword") !== fields.get("confirmPassword")
              ) {
                setFailure("Passwords do not match");
                return;
              }
              fields.delete("confirmPassword");
              setFailure("");
              setBusy(true);
              try {
                await request(
                  reset ? "auth/reset-password" : "auth/forgot-password",
                  "POST",
                  Object.fromEntries(fields),
                  false,
                );
                setDone(true);
              } catch (error) {
                setFailure(
                  error instanceof Error ? error.message : "Please try again.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <input
              required
              className="border rounded-xl p-3"
              name="email"
              autoComplete="email"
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
                <div>
                  <label htmlFor="newPassword">New password</label>
                  <PasswordInput
                    required
                    autoComplete="new-password"
                    name="newPassword"
                    id="newPassword"
                    minLength={8}
                  />
                </div>
                <div>
                  <label htmlFor="confirmPassword">Confirm new password</label>
                  <PasswordInput
                    required
                    autoComplete="new-password"
                    name="confirmPassword"
                    id="confirmPassword"
                    minLength={8}
                  />
                </div>
              </>
            )}
            {failure && (
              <p role="alert" className="text-red-700">
                {failure}
              </p>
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
      </div>
    </main>
  );
}
