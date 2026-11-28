export interface ApiErrorDetails {
  status?: number;
  code?: string;
}

export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;

  constructor(message: string, details: ApiErrorDetails = {}) {
    super(message);

    this.name = "ApiError";
    this.status = details.status;
    this.code = details.code;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
