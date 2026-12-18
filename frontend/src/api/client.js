const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}

export const api = {
  listQuestions: (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString()
    return request(`/questions${q ? `?${q}` : ''}`)
  },
  getQuestion: (id) => request(`/questions/${id}`),
  createQuestion: (payload) => request('/questions', { method: 'POST', body: JSON.stringify(payload) }),
  updateQuestion: (id, payload) => request(`/questions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteQuestion: (id) => request(`/questions/${id}`, { method: 'DELETE' }),
  createAnswer: (id, payload) => request(`/questions/${id}/answers`, { method: 'POST', body: JSON.stringify(payload) }),
  generateAutoAnswer: (id, payload = {}) => request(`/questions/${id}/auto-answer`, { method: 'POST', body: JSON.stringify(payload) }),
  deleteAnswer: (questionId, answerId) => request(`/questions/${questionId}/answers/${answerId}`, { method: 'DELETE' }),
  resolveQuestion: (id) => request(`/questions/${id}/resolve`, { method: 'PATCH' }),
}
