const BASE_BACKOFF_MS = 500;
const MAX_RETRIES = 4;

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export class HttpError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export async function fetchWithRetry(
  url: string,
  init?: RequestInit,
  retries = MAX_RETRIES,
): Promise<Response> {
  let attempt = 0;
  let lastError: unknown;

  while (attempt < retries) {
    try {
      const response = await fetch(url, init);
      if (response.ok) {
        return response;
      }

      if (response.status >= 500 || response.status === 429) {
        lastError = new HttpError(
          `Request failed with status ${response.status}`,
          response.status,
        );
      } else {
        throw new HttpError(
          `Request failed with status ${response.status}`,
          response.status,
        );
      }
    } catch (error) {
      lastError = error;
      if (error instanceof HttpError && error.status < 500 && error.status !== 429) {
        throw error;
      }
    }

    const delay = BASE_BACKOFF_MS * 2 ** attempt;
    await sleep(delay);
    attempt += 1;
  }

  if (lastError instanceof Error) {
    throw lastError;
  }
  throw new Error('Request failed after retries');
}