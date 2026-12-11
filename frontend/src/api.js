const base = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(
  /\/$/,
  '',
);

export async function api(path, method = 'GET', body) {
  const headers = {};
  const token = sessionStorage.getItem('token');
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return null;
  let data;
  try {
    data = await response.json();
  } catch {
    if (response.ok)
      throw new Error(
        'The server returned an unreadable response. Please retry.',
      );
  }
  if (!response.ok) {
    const detail = data?.detail;
    const message = Array.isArray(detail)
      ? detail
          .map((item) => item.loc.slice(1).join('.') + ': ' + item.msg)
          .join('\n')
      : typeof detail === 'string'
        ? detail
        : 'Request failed (' + response.status + ')';
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}
