/** Throw this anywhere; the error handler turns it into a JSON response. */
export class AppError extends Error {
  constructor(
    public httpCode: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}
