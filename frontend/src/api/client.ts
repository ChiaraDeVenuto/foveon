const BASE = '/api'

async function fetchJSON(url: string, opts?: RequestInit) {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  return res.json()
}

export const api = {
  health: () => fetchJSON('/health'),

  submitSpeed: (body: any) =>
    fetchJSON('/train/speed', { method: 'POST', body: JSON.stringify(body) }),

  submitPeripheral: (body: any) =>
    fetchJSON('/train/peripheral', { method: 'POST', body: JSON.stringify(body) }),

  submitRSVP: (body: any) =>
    fetchJSON('/train/rsvp', { method: 'POST', body: JSON.stringify(body) }),

  getSession: (id: string) => fetchJSON(`/train/session/${id}`),

  runAnalysis: (session: any) =>
    fetchJSON('/analysis/run', { method: 'POST', body: JSON.stringify({ session }) }),

  runAnalysisFromSession: (id: string) =>
    fetchJSON(`/analysis/run-from-session/${id}`, { method: 'POST' }),

  getAnalysis: (id: string) =>
    fetchJSON(`/analysis/${id}`),

  getProgress: () =>
    fetchJSON('/progress'),

  getDrills: () => fetchJSON('/drills'),
}
