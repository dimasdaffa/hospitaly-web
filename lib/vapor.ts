import "server-only";

export class VaporError extends Error {
  constructor(readonly status: number) {
    super(`Vapor request failed (${status})`);
  }
}

export async function vapor<T>(
  path: string,
  options: { token?: string; method?: "POST" | "PUT" | "DELETE"; body?: object } = {},
): Promise<T> {
  const baseURL = process.env.HOSPITALY_API_BASE_URL || "http://127.0.0.1:8081";
  const headers = new Headers({ Accept: "application/json" });
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  const multipart = options.body instanceof FormData;
  if (options.body && !multipart) headers.set("Content-Type", "application/json");

  const response = await fetch(new URL(path, baseURL), {
    method: options.method ?? "GET",
    headers,
    body: multipart ? (options.body as FormData) : options.body && JSON.stringify(options.body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new VaporError(response.status);
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
