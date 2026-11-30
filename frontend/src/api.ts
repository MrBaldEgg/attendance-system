const BASE = 'http://localhost:3000/api';

export async function apiGet(path: string) {
  const res = await fetch(BASE + path);
  return res.json();
}

export async function apiSend(path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: any) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  return res.json();
}