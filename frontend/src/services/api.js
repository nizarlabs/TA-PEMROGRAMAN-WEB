const API_URL = '/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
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
