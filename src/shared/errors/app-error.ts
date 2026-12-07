export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly retryAfterSeconds?: number | undefined;

  public constructor(
    code: string,
    statusCode: number,
    message: string,
    retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    if (retryAfterSeconds !== undefined) {
      this.retryAfterSeconds = retryAfterSeconds;
    }
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
