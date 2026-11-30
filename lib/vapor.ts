import "server-only";

export class VaporError extends Error {
  constructor(readonly status: number) {
    super(`Vapor request failed (${status})`);
  }
}

export async function vapor<T>(
  path: string,
  options: { token?: string; method?: "POST" | "PUT"; body?: object } = {},
): Promise<T> {
  const baseURL = process.env.HOSPITALY_API_BASE_URL || "http://127.0.0.1:8081";
  const headers = new Headers({ Accept: "application/json" });
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.body) headers.set("Content-Type", "application/json");

  const response = await fetch(new URL(path, baseURL), {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new VaporError(response.status);
  return response.json() as Promise<T>;
}
