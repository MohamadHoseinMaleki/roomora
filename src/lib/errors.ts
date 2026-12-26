// ---------------------------------------------------------------------------
// Roomora — application error handling (Task 005 foundation)
// ---------------------------------------------------------------------------
// One small, dependency-free error surface for the whole app:
//  - `RoomoraError` for expected, coded failures (storage, validation, ...).
//  - `reportError(error, context)` — console + registered handlers.
//    Register a handler (e.g. a future Sentry/remote reporter) via
//    `onError(...)`; handler failures are swallowed so reporting can
//    never crash the app it is reporting on.
//  - `safeJsonParse` for untrusted JSON (files, localStorage).
// UI-facing failure copy stays Persian at the call site; codes here are
// stable English identifiers for logs/tests.
// ---------------------------------------------------------------------------

export class RoomoraError extends Error {
  readonly code: string;
  readonly cause?: unknown;

  constructor(code: string, message: string, cause?: unknown) {
    super(message);
    this.name = 'RoomoraError';
    this.code = code;
    this.cause = cause;
  }
}

export type ErrorHandler = (error: unknown, context: string) => void;

const handlers = new Set<ErrorHandler>();

/** Register an error handler. Returns an unsubscribe function. */
export function onError(handler: ErrorHandler): () => void {
  handlers.add(handler);
  return () => {
    handlers.delete(handler);
  };
}

/** Report an error: log it and notify handlers. Never throws. */
export function reportError(error: unknown, context: string): void {
  console.error(`[Roomora:${context}]`, error);
  handlers.forEach((handler) => {
    try {
      handler(error, context);
    } catch {
      // A broken reporter must not break the app.
    }
  });
}

export type SafeParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: RoomoraError };

/** Parse untrusted JSON text without throwing. */
export function safeJsonParse<T = unknown>(text: string): SafeParseResult<T> {
  try {
    return { ok: true, value: JSON.parse(text) as T };
  } catch (cause) {
    return {
      ok: false,
      error: new RoomoraError('json-parse', 'ورودی JSON معتبر نیست.', cause),
    };
  }
}
