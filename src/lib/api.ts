import { getAuthToken } from "@/lib/auth-client";

const serverUrl =
  process.env.NEXT_PUBLIC_SERVER_URL ?? "https://krishihaat.onrender.com";

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await getAuthToken();
  const headers = new Headers(init.headers);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const isGet = !init.method || init.method.toUpperCase() === "GET";
  const doFetch = () => fetch(`${serverUrl}${path}`, { ...init, headers });

  let response: Response;
  try {
    response = await doFetch();
  } catch (error) {
    // Free-tier API may be cold-starting; retry GETs once after a pause.
    if (!isGet) throw error;
    await new Promise((resolve) => setTimeout(resolve, 2000));
    response = await doFetch();
  }

  if (isGet && [502, 503, 504].includes(response.status)) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    response = await doFetch();
  }
  const data = (await response.json().catch(() => null)) as
    | { success?: boolean; message?: string }
    | T
    | null;

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data && data.message
        ? String(data.message)
        : "Request failed";
    throw new Error(message);
  }

  return data as T;
}
