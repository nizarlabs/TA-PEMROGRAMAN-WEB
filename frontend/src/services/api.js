const API_URL = '/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  const result = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(result?.message || `Permintaan gagal (${response.status}).`)
  }

  return result
}

export function checkApi() {
  return request('/testing')
}

export function getCurrentUser() {
  return request('/auth/me')
}

export function login(payload) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function register(payload) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function logout() {
  return request('/auth/logout', { method: 'POST' })
}

export function getKategori() {
  return request('/kategori')
}

export function getBarang() {
  return request('/barang')
}

export function createBarang(payload) {
  return request('/barang', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateBarang(id, payload) {
  return request(`/barang/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteBarang(id) {
  return request(`/barang/${id}`, {
    method: 'DELETE',
  })
}
