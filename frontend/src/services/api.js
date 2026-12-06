const API_URL = '/api'

export async function getBarang() {
  const response = await fetch(`${API_URL}/barang`)

  if (!response.ok) {
    throw new Error('Gagal mengambil data inventaris.')
  }

  return response.json()
}

export async function checkApi() {
  const response = await fetch(`${API_URL}/testing`)

  if (!response.ok) {
    throw new Error('Backend belum dapat dihubungi.')
  }

  return response.json()
}
