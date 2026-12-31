export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export function apiResponse<T>(data: T, meta?: Record<string, unknown>): ApiResponse<T> {
  return meta ? { success: true, data, meta } : { success: true, data };
}
