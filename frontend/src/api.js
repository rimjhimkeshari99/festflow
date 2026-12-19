const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (typeof body.detail === 'string') {
        message = body.detail;
      } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
        message = body.detail[0].msg;
      }
    } catch {
      // Ignore JSON parse errors on non-JSON error responses
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getState: () => request('/state'),
  resetDemo: () => request('/reset', { method: 'POST' }),

  createEvent: (payload) =>
    request('/events', { method: 'POST', body: JSON.stringify(payload) }),
  updateEvent: (id, payload) =>
    request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  toggleEventComplete: (id) =>
    request(`/events/${id}/toggle-complete`, { method: 'PATCH' }),
  deleteEvent: (id) =>
    request(`/events/${id}`, { method: 'DELETE' }),

  createVenue: (payload) =>
    request('/venues', { method: 'POST', body: JSON.stringify(payload) }),
  updateVenue: (id, payload) =>
    request(`/venues/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteVenue: (id) =>
    request(`/venues/${id}`, { method: 'DELETE' }),

  createVolunteer: (payload) =>
    request('/volunteers', { method: 'POST', body: JSON.stringify(payload) }),
  updateVolunteer: (id, payload) =>
    request(`/volunteers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteVolunteer: (id) =>
    request(`/volunteers/${id}`, { method: 'DELETE' }),

  simulateSpeakerCancel: (eventId) =>
    request('/disruptions/speaker-cancel', {
      method: 'POST',
      body: JSON.stringify({ eventId }),
    }),
  simulateVenueClosure: (venueId) =>
    request('/disruptions/venue-closure', {
      method: 'POST',
      body: JSON.stringify({ venueId }),
    }),
  simulateBudgetCut: (amount) =>
    request('/disruptions/budget-cut', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),
};
