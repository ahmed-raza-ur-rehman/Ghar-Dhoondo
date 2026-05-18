import { setBaseUrl, setAuthTokenGetter } from "@workspace/api-client-react";

const BASE_URL = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;
setBaseUrl(BASE_URL);

export function getToken() {
  if (typeof localStorage === "undefined") return null;
  try {
    return localStorage.getItem("ghardhoondo_token");
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  if (typeof localStorage === "undefined") return;
  try {
    if (token) localStorage.setItem("ghardhoondo_token", token);
    else localStorage.removeItem("ghardhoondo_token");
  } catch {}
}

setAuthTokenGetter(() => getToken());

export async function apiFetch(input: string, init: RequestInit = {}) {
  const token = getToken();
  const headers = new Headers(init.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(input.startsWith("http") ? input : `${BASE_URL}${input}`, {
    ...init,
    headers,
  });
}
