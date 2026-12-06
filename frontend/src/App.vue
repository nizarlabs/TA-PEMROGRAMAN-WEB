<script setup>
import { computed, onMounted, ref } from 'vue'
import { checkApi, getBarang } from './services/api'

const barang = ref([])
const statusApi = ref('Memeriksa koneksi...')
const loading = ref(true)
const errorMessage = ref('')
const kataKunci = ref('')

const totalJenis = computed(() => barang.value.length)
const totalStok = computed(() => barang.value.reduce((total, item) => total + item.stok, 0))
const totalKondisiBaik = computed(() => barang.value.filter((item) => item.kondisi === 'Baik').length)
const barangTampil = computed(() => {
  const keyword = kataKunci.value.trim().toLowerCase()
  if (!keyword) return barang.value

  return barang.value.filter((item) =>
    [item.kode, item.nama, item.kategori, item.lokasi].some((value) =>
      value.toLowerCase().includes(keyword),
    ),
  )
})

async function muatData() {
  loading.value = true
  errorMessage.value = ''

  try {
    const [api, data] = await Promise.all([checkApi(), getBarang()])
    statusApi.value = api.message
    barang.value = data.data
  } catch (error) {
    statusApi.value = 'Tidak terhubung'
    errorMessage.value = error.message || 'Terjadi kesalahan saat memuat data.'
  } finally {
    loading.value = false
  }
}

onMounted(muatData)
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">I</div>
        <div>
          <strong>Inventaris</strong>
          <span>Manajemen Barang</span>
        </div>
      </div>

      <div class="nav-caption">MENU UTAMA</div>
      <a class="nav-link active" href="#ringkasan"><span class="nav-icon">▦</span> Ringkasan</a>
      <a class="nav-link" href="#daftar-barang"><span class="nav-icon">▤</span> Data Barang</a>
      <a class="nav-link muted" href="#transaksi"><span class="nav-icon">⇄</span> Barang Masuk & Keluar</a>
      <a class="nav-link muted" href="#laporan"><span class="nav-icon">▥</span> Laporan</a>

      <div class="sidebar-bottom">
        <div class="profile-avatar">A</div>
        <div class="profile-copy">
          <strong>Administrator</strong>
          <span>Mode demonstrasi</span>
        </div>
        <span class="profile-dots">•••</span>
      </div>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <div class="breadcrumb">Halaman <span>/</span> <strong>Ringkasan</strong></div>
        <div class="topbar-right">
          <span class="today-label">Sistem Informasi Inventaris Barang</span>
          <div class="topbar-avatar">A</div>
        </div>
      </header>

      <section id="ringkasan" class="page-content">
        <div class="page-heading">
          <div>
            <p class="eyebrow">DASHBOARD</p>
            <h1>Ringkasan Inventaris</h1>
            <p class="subheading">Pantau data barang dan kondisi inventaris dalam satu tempat.</p>
          </div>
          <button class="refresh-button" type="button" :disabled="loading" @click="muatData">
            <span>↻</span> Muat ulang
          </button>
        </div>

        <div class="connection-line">
          <span class="connection-dot" :class="{ offline: statusApi === 'Tidak terhubung' }"></span>
          Koneksi backend: <strong>{{ statusApi }}</strong>
        </div>

        <div class="stats-grid">
          <article class="stat-card">
            <div class="stat-top"><span class="stat-label">Jenis Barang</span><span class="stat-icon blue">▤</span></div>
            <strong class="stat-number">{{ loading ? '—' : totalJenis }}</strong>
            <span class="stat-note">Jumlah item terdaftar</span>
          </article>
          <article class="stat-card">
            <div class="stat-top"><span class="stat-label">Total Stok</span><span class="stat-icon violet">▦</span></div>
            <strong class="stat-number">{{ loading ? '—' : totalStok }}</strong>
            <span class="stat-note">Akumulasi seluruh barang</span>
          </article>
          <article class="stat-card">
            <div class="stat-top"><span class="stat-label">Kondisi Baik</span><span class="stat-icon green">✓</span></div>
            <strong class="stat-number">{{ loading ? '—' : totalKondisiBaik }}</strong>
            <span class="stat-note">Jenis barang berkondisi baik</span>
          </article>
        </div>

        <section id="daftar-barang" class="panel">
          <div class="panel-heading">
            <div>
              <h2>Data Inventaris Barang</h2>
              <p>Contoh data sementara untuk pengujian koneksi API.</p>
            </div>
            <label class="search-box">
              <span>⌕</span>
              <input v-model="kataKunci" type="search" placeholder="Cari barang..." aria-label="Cari barang" />
            </label>
          </div>

          <div v-if="loading" class="empty-state">Sedang memuat data barang...</div>
          <div v-else-if="errorMessage" class="error-state">
            <strong>Data belum dapat ditampilkan</strong>
            <span>{{ errorMessage }}</span>
            <button class="retry-button" type="button" @click="muatData">Coba lagi</button>
          </div>
          <div v-else-if="barangTampil.length === 0" class="empty-state">Barang tidak ditemukan.</div>
          <div v-else class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>KODE BARANG</th>
                  <th>NAMA BARANG</th>
                  <th>KATEGORI</th>
                  <th>STOK</th>
                  <th>LOKASI</th>
                  <th>KONDISI</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in barangTampil" :key="item.id">
                  <td class="item-code">{{ item.kode }}</td>
                  <td class="item-name">{{ item.nama }}</td>
                  <td>{{ item.kategori }}</td>
                  <td>{{ item.stok }} {{ item.satuan }}</td>
                  <td>{{ item.lokasi }}</td>
                  <td><span class="condition" :class="item.kondisi === 'Baik' ? 'good' : 'warning'">{{ item.kondisi }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="!loading && !errorMessage" class="table-footer">Menampilkan {{ barangTampil.length }} dari {{ barang.length }} data dummy</div>
        </section>

        <footer class="page-footer">© 2026 Sistem Informasi Inventaris Barang · Progress 1</footer>
      </section>
    </main>
  </div>
</template>
