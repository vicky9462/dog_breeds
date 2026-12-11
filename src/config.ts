const DEFAULT_API_BASE_URL = 'https://dogapi.dog/api/v2';

export const API_BASE_URL =
  process.env.API_BASE_URL?.trim() || DEFAULT_API_BASE_URL;

export const BREEDS_PAGE_LIMIT = 48;

export const SYNC_METADATA_LAST_FULL_SYNC = 'last_full_sync_at';

export const SYNC_METADATA_LAST_ERROR = 'last_sync_error';