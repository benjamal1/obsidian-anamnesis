export type AnkiCall = <T = unknown>(action: string, params?: Record<string, unknown>) => Promise<T>;

export class AnkiError extends Error {
  constructor(
    readonly action: string,
    message: string,
  ) {
    super(`${action}: ${message}`);
    this.name = "AnkiError";
  }
}

export class AnkiClosedError extends Error {
  constructor() {
    super("Anki is closed or AnkiConnect is not reachable.");
    this.name = "AnkiClosedError";
  }
}

export const ANKI_URL = "http://127.0.0.1:8765";
const VERSION = 6;

export function makeAnki(post: (body: string) => Promise<string>): AnkiCall {
  return async <T>(action: string, params: Record<string, unknown> = {}) => {
    let raw: string;
    try {
      raw = await post(JSON.stringify({ action, version: VERSION, params }));
    } catch {
      throw new AnkiClosedError();
    }
    const reply = JSON.parse(raw) as { result: T; error: unknown };
    if (reply.error) throw new AnkiError(action, String(reply.error));
    return reply.result;
  };
}

export function fetchPost(url = ANKI_URL): (body: string) => Promise<string> {
  return async (body) => {
    const res = await fetch(url, { method: "POST", body });
    return res.text();
  };
}
