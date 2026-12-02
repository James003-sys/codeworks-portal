export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = sessionStorage.getItem('cw_access_token');
  let response: Response;
  try {
    response = await fetch('/api' + path, { ...options, headers: {
      ...(options.body instanceof FormData ? {} : {'Content-Type': 'application/json'}), ...(token ? {Authorization: 'Bearer ' + token} : {}), ...options.headers,
    }});
  } catch { throw new ApiError('Cannot reach the server. Check that the backend is running.', 0); }
  if (!response.ok) {
    if (response.status === 401) { window.dispatchEvent(new Event('cw-session-expired')); throw new ApiError('Your session expired. Please sign in again.', 401); }
    if (response.status === 403) throw new ApiError('You do not have permission to access these records.', 403);
    const body = await response.json().catch(() => ({}));
    const message = Array.isArray(body.message) ? body.message.join('. ') : body.message;
    throw new ApiError(message || 'The request could not be completed.', response.status);
  }
  return response.status === 204 ? undefined as T : response.json();
}
// Compatibility for retired prototype pages. Operational data is never simulated.
export const API_CONFIG = {BASE_URL: '/api', IS_MOCK_MODE: false, SIMULATED_DELAY_MS: 0};
