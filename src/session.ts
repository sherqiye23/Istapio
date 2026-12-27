import { API_TIMEOUT_MS, timeoutMessage } from "./apiTimeout";
import { useSyncExternalStore } from "react";
import urls from "./assets/ts/apiLinks";
import type { LoginUserResponse } from "./types/auth.types";

const key = "istapio.session";
const events = new EventTarget();
const subscribe = (notify: () => void) => {
  events.addEventListener("change", notify);
  return () => events.removeEventListener("change", notify);
};
function restore(): LoginUserResponse | null {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}
let current = restore();
export function useSession() {
  return useSyncExternalStore(subscribe, () => current);
}
export function isAdmin(user: typeof current) {
  return user?.roles?.some((role) =>
    /^(superadmin|admin|administrator)$/i.test(role),
  );
}
export function signIn(user: LoginUserResponse | null) {
  if (user && !user.accessToken) throw Error("Missing access token");
  if (user) sessionStorage.setItem(key, JSON.stringify(user));
  else sessionStorage.removeItem(key);
  current = user;
  events.dispatchEvent(new Event("change"));
}
let renewal: Promise<void> | undefined;
async function refresh(user: LoginUserResponse) {
  try {
    const result = await request<LoginUserResponse>(
      "auth/refresh-token",
      "POST",
      { refreshToken: user.refreshToken },
      false,
    );
    if (current === user) signIn({ ...user, ...result });
  } catch (error) {
    if (
      current === user &&
      !(error instanceof Error && error.message === timeoutMessage)
    )
      signIn(null);
    throw error;
  }
}
export async function request<T>(
  path: string,
  method = "GET",
  data?: unknown,
  authenticated = true,
  retry = true,
): Promise<T> {
  const user = authenticated ? current : null;
  const headers = new Headers();
  if (user) headers.set("Authorization", "Bearer " + user.accessToken);
  const multipart = data instanceof FormData;
  if (data && !multipart) headers.set("Content-Type", "application/json");
  const signal = AbortSignal.timeout(API_TIMEOUT_MS);
  try {
    const res = await fetch(urls.auth.replace(/auth\/$/, "") + path, {
      method,
      signal,
      headers,
      body: multipart ? data : JSON.stringify(data),
    });
    if (res.status === 401 && user && retry) {
      if (current === user) {
        renewal ??= refresh(user).finally(() => {
          renewal = undefined;
        });
        await renewal;
      }
      if (current?.userId === user.userId && current)
        return request(path, method, data, true, false);
    }
    const payload = await res.json().catch(() => null);
    signal.throwIfAborted();
    if (!res.ok || payload?.success === false)
      throw Error(
        payload?.detail ||
          payload?.message ||
          payload?.title ||
          "Request failed (" + res.status + ")",
      );
    return payload && "object" === typeof payload && "data" in payload
      ? payload.data
      : payload;
  } catch (error) {
    if (signal.aborted) throw new Error(timeoutMessage, { cause: error });
    throw error;
  }
}
export async function logout() {
  const user = current;
  const done = request(
    "auth/logout",
    "POST",
    { refreshToken: user?.refreshToken },
    true,
    false,
  );
  signIn(null);
  await done;
}
