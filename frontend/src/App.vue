<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import {
  checkApi,
  createBarang,
  deleteBarang,
  getBarang,
  getKategori,
  getCurrentUser,
  login,
  logout,
  register,
  updateBarang,
} from './services/api'

const currentUser = ref(null)
const authChecking = ref(true)
const authMode = ref('login')
const authBusy = ref(false)
const authError = ref('')
const authNotice = ref('')
const authForm = reactive({ nama: '', email: '', password: '' })

const barang = ref([])
const kategori = ref([])
const statusApi = ref('Memeriksa koneksi...')
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const kataKunci = ref('')
const modalTerbuka = ref(false)
const sedangMenyimpan = ref(false)
const modeForm = ref('tambah')
const barangDiedit = ref(null)

const canManage = computed(() => currentUser.value?.role === 'admin')
const totalJenis = computed(() => barang.value.length)
const totalStok = computed(() => barang.value.reduce((total, item) => total + item.stok, 0))
const totalKondisiBaik = computed(() => barang.value.filter((item) => item.kondisi === 'Baik').length)
const barangTampil = computed(() => {
  const keyword = kataKunci.value.trim().toLowerCase()
  if (!keyword) return barang.value

  return barang.value.filter((item) =>
    [item.kode, item.nama, item.kategori, item.lokasi].some((value) =>
      String(value ?? '').toLowerCase().includes(keyword),
    ),
  )
})

async function muatData(tampilkanLoading = true) {
  if (tampilkanLoading) loading.value = true
  errorMessage.value = ''

  try {
    const [api, dataBarang, dataKategori] = await Promise.all([
      checkApi(),
      getBarang(),
      getKategori(),
    ])
    statusApi.value = api.message
    barang.value = dataBarang.data
    kategori.value = dataKategori.data
  } catch (error) {
    statusApi.value = 'Tidak terhubung'
    errorMessage.value = error.message || 'Terjadi kesalahan saat memuat data.'
  } finally {
    loading.value = false
  }
}

async function initializeApp() {
  authChecking.value = true
  try {
    const result = await getCurrentUser()
    currentUser.value = result.user
    if (currentUser.value) await muatData()
  } catch {
    currentUser.value = null
  } finally {
    authChecking.value = false
  }
}

function pilihMode(mode) {
  authMode.value = mode
  authError.value = ''
  authNotice.value = ''
}

async function submitAuth() {
  authBusy.value = true
  authError.value = ''
  authNotice.value = ''

  try {
    const result = authMode.value === 'register'
      ? await register({
          nama: authForm.nama,
          email: authForm.email,
          password: authForm.password,
        })
      : await login({ email: authForm.email, password: authForm.password })

    currentUser.value = result.user
    authForm.password = ''
    successMessage.value = result.message
    await muatData()
  } catch (error) {
    authError.value = error.message || 'Autentikasi gagal. Silakan coba lagi.'
  } finally {
    authBusy.value = false
  }
}

async function keluar() {
  try {
    await logout()
  } catch (error) {
    errorMessage.value = error.message || 'Tidak dapat mengakhiri sesi.'
  } finally {
    currentUser.value = null
    barang.value = []
    kategori.value = []
    authForm.password = ''
    pilihMode('login')
  }
}

function resetForm() {
  Object.assign(form, {
    kode: '',
    nama: '',
    kategoriId: kategori.value[0]?.id ?? '',
    stok: 0,
    satuan: 'unit',
    lokasi: '',
    kondisi: 'Baik',
  })
}

const form = reactive({
  kode: '',
  nama: '',
  kategoriId: '',
  stok: 0,
  satuan: 'unit',
  lokasi: '',
  kondisi: 'Baik',
})

function bukaTambah() {
  if (!canManage.value) return
  modeForm.value = 'tambah'
  barangDiedit.value = null
  resetForm()
  modalTerbuka.value = true
}

function bukaEdit(item) {
  if (!canManage.value) return
  modeForm.value = 'edit'
  barangDiedit.value = item.id
  Object.assign(form, {
    kode: item.kode,
    nama: item.nama,
    kategoriId: item.kategoriId,
    stok: item.stok,
    satuan: item.satuan,
    lokasi: item.lokasi,
    kondisi: item.kondisi,
  })
  modalTerbuka.value = true
}

function tutupModal() {
  if (sedangMenyimpan.value) return
  modalTerbuka.value = false
}

async function simpanBarang() {
  if (!canManage.value) return
  successMessage.value = ''
  sedangMenyimpan.value = true

  const payload = {
    ...form,
    kategoriId: Number(form.kategoriId),
    stok: Number(form.stok),
  }

  try {
    if (modeForm.value === 'tambah') {
      await createBarang(payload)
      successMessage.value = 'Barang baru berhasil ditambahkan.'
    } else {
      await updateBarang(barangDiedit.value, payload)
      successMessage.value = 'Data barang berhasil diperbarui.'
    }

    modalTerbuka.value = false
    await muatData(false)
  } catch (error) {
    errorMessage.value = error.message || 'Gagal menyimpan data barang.'
  } finally {
    sedangMenyimpan.value = false
  }
}

async function hapusBarang(item) {
  if (!canManage.value) return
  const yakin = window.confirm(`Hapus barang ${item.nama} (${item.kode})?`)
  if (!yakin) return

  successMessage.value = ''
  errorMessage.value = ''
  try {
    await deleteBarang(item.id)
    successMessage.value = `Barang ${item.kode} berhasil dihapus.`
    await muatData(false)
  } catch (error) {
    errorMessage.value = error.message || 'Gagal menghapus barang.'
  }
}

onMounted(initializeApp)
</script>

<template>
  <div v-if="authChecking" class="auth-loading">
    <div class="auth-loading-card"><div class="auth-spinner"></div><strong>Memeriksa sesi pengguna...</strong></div>
  </div>

  <main v-else-if="!currentUser" class="auth-page">
    <section class="auth-card">
      <div class="auth-brand">
        <div class="brand-mark">I</div>
        <div><strong>Inventaris</strong><span>Sistem Informasi Inventaris Barang</span></div>
      </div>

      <div class="auth-heading">
        <p class="eyebrow">AKSES SISTEM</p>
        <h1>{{ authMode === 'login' ? 'Selamat Datang' : 'Buat Akun' }}</h1>
        <p>{{ authMode === 'login' ? 'Masuk untuk melanjutkan ke dashboard inventaris.' : 'Daftarkan akun untuk menggunakan sistem inventaris.' }}</p>
      </div>

      <div class="auth-tabs">
        <button type="button" :class="{ selected: authMode === 'login' }" @click="pilihMode('login')">Masuk</button>
        <button type="button" :class="{ selected: authMode === 'register' }" @click="pilihMode('register')">Daftar</button>
      </div>

      <form class="auth-form" @submit.prevent="submitAuth">
        <label v-if="authMode === 'register'" class="form-field">
          <span>Nama lengkap</span>
          <input v-model.trim="authForm.nama" required minlength="2" maxlength="100" autocomplete="name" placeholder="Masukkan nama lengkap" />
        </label>
        <label class="form-field">
          <span>Email</span>
          <input v-model.trim="authForm.email" type="email" required maxlength="190" autocomplete="email" placeholder="nama@email.com" />
        </label>
        <label class="form-field">
          <span>Password</span>
          <input v-model="authForm.password" type="password" required minlength="8" maxlength="128" :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'" placeholder="Minimal 8 karakter" />
        </label>

        <div v-if="authMode === 'register'" class="auth-info">
          Akun pertama yang didaftarkan otomatis menjadi <strong>Admin</strong>. Pendaftaran berikutnya mendapatkan role <strong>Petugas</strong>. Role tidak dapat dipilih sendiri.
        </div>
        <div v-if="authError" class="notice error-notice">{{ authError }}</div>
        <button class="primary-button auth-submit" type="submit" :disabled="authBusy">
          {{ authBusy ? 'Memproses...' : authMode === 'login' ? 'Masuk ke Sistem' : 'Daftar Akun' }}
        </button>
      </form>

      <p class="auth-footnote">Akun dilindungi dengan password hashing dan sesi login berbasis cookie.</p>
    </section>
  </main>

  <div v-else class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">I</div>
        <div><strong>Inventaris</strong><span>Manajemen Barang</span></div>
      </div>

      <div class="nav-caption">MENU UTAMA</div>
      <a class="nav-link" href="#ringkasan"><span class="nav-icon">▦</span> Ringkasan</a>
      <a class="nav-link active" href="#daftar-barang"><span class="nav-icon">▤</span> Data Barang</a>
      <a class="nav-link muted" href="#transaksi"><span class="nav-icon">⇄</span> Barang Masuk & Keluar</a>
      <a class="nav-link muted" href="#laporan"><span class="nav-icon">▥</span> Laporan</a>

      <div class="sidebar-bottom">
        <div class="profile-avatar">{{ currentUser.nama.charAt(0).toUpperCase() }}</div>
        <div class="profile-copy"><strong>{{ currentUser.nama }}</strong><span>{{ currentUser.role === 'admin' ? 'Administrator' : 'Petugas Inventaris' }}</span></div>
        <button class="logout-button" type="button" title="Keluar" @click="keluar">↪</button>
      </div>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <div class="breadcrumb">Halaman <span>/</span> <strong>Data Barang</strong></div>
        <div class="topbar-right">
          <span class="today-label">{{ currentUser.email }}</span>
          <span class="role-chip" :class="currentUser.role">{{ currentUser.role === 'admin' ? 'ADMIN' : 'PETUGAS' }}</span>
          <div class="topbar-avatar">{{ currentUser.nama.charAt(0).toUpperCase() }}</div>
        </div>
      </header>

      <section id="ringkasan" class="page-content">
        <div class="page-heading">
          <div>
            <p class="eyebrow">PROGRESS 3 · AUTENTIKASI DAN HAK AKSES</p>
            <h1>Manajemen Inventaris</h1>
            <p class="subheading">Selamat datang, {{ currentUser.nama }}. Kelola data inventaris sesuai hak akses akun.</p>
          </div>
          <button class="refresh-button" type="button" :disabled="loading" @click="muatData()"><span>↻</span> Muat ulang</button>
        </div>

        <div class="connection-line">
          <span class="connection-dot" :class="{ offline: statusApi === 'Tidak terhubung' }"></span>
          Koneksi database: <strong>{{ statusApi }}</strong>
        </div>

        <div v-if="successMessage" class="notice success-notice">✓ {{ successMessage }}</div>
        <div v-if="errorMessage" class="notice error-notice">{{ errorMessage }}</div>
        <div v-if="!canManage" class="auth-info readonly-note">Anda masuk sebagai Petugas. Anda dapat melihat data inventaris, sedangkan tambah, edit, dan hapus data master hanya dapat dilakukan oleh Admin.</div>

        <div class="stats-grid">
          <article class="stat-card"><div class="stat-top"><span class="stat-label">Jenis Barang</span><span class="stat-icon blue">▤</span></div><strong class="stat-number">{{ loading ? '—' : totalJenis }}</strong><span class="stat-note">Jumlah item terdaftar</span></article>
          <article class="stat-card"><div class="stat-top"><span class="stat-label">Total Stok</span><span class="stat-icon violet">▦</span></div><strong class="stat-number">{{ loading ? '—' : totalStok }}</strong><span class="stat-note">Akumulasi seluruh barang</span></article>
          <article class="stat-card"><div class="stat-top"><span class="stat-label">Kondisi Baik</span><span class="stat-icon green">✓</span></div><strong class="stat-number">{{ loading ? '—' : totalKondisiBaik }}</strong><span class="stat-note">Jenis barang berkondisi baik</span></article>
        </div>

        <section id="daftar-barang" class="panel">
          <div class="panel-heading">
            <div><h2>Data Inventaris Barang</h2><p>Data tersimpan di database Cloudflare D1.</p></div>
            <div class="panel-actions">
              <label class="search-box"><span>⌕</span><input v-model="kataKunci" type="search" placeholder="Cari barang..." aria-label="Cari barang" /></label>
              <button v-if="canManage" class="primary-button" type="button" @click="bukaTambah">＋ Tambah Barang</button>
            </div>
          </div>

          <div v-if="loading" class="empty-state">Sedang memuat data barang...</div>
          <div v-else-if="errorMessage && barang.length === 0" class="empty-state">Data belum dapat ditampilkan. Periksa koneksi database.</div>
          <div v-else-if="barangTampil.length === 0" class="empty-state">Barang tidak ditemukan. Coba kata kunci lain.</div>
          <div v-else class="table-wrap">
            <table>
              <thead><tr><th>KODE BARANG</th><th>NAMA BARANG</th><th>KATEGORI</th><th>STOK</th><th>LOKASI</th><th>KONDISI</th><th class="action-heading">AKSI</th></tr></thead>
              <tbody>
                <tr v-for="item in barangTampil" :key="item.id">
                  <td class="item-code">{{ item.kode }}</td><td class="item-name">{{ item.nama }}</td><td>{{ item.kategori }}</td><td>{{ item.stok }} {{ item.satuan }}</td><td>{{ item.lokasi }}</td>
                  <td><span class="condition" :class="item.kondisi === 'Baik' ? 'good' : item.kondisi === 'Rusak' ? 'bad' : 'warning'">{{ item.kondisi }}</span></td>
                  <td class="row-actions" v-if="canManage"><button class="icon-button edit-button" type="button" title="Edit barang" @click="bukaEdit(item)">✎</button><button class="icon-button delete-button" type="button" title="Hapus barang" @click="hapusBarang(item)">×</button></td>
                  <td v-else class="row-actions role-readonly">—</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="!loading && !errorMessage" class="table-footer">Menampilkan {{ barangTampil.length }} dari {{ barang.length }} data barang.</div>
        </section>

        <footer class="page-footer">© 2026 Sistem Informasi Inventaris Barang · Progress 3</footer>
      </section>
    </main>

    <div v-if="modalTerbuka" class="modal-backdrop" @click.self="tutupModal">
      <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-heading"><div><p class="eyebrow">DATA INVENTARIS</p><h2 id="modal-title">{{ modeForm === 'tambah' ? 'Tambah Barang' : 'Edit Barang' }}</h2><p>Lengkapi informasi barang di bawah ini.</p></div><button class="modal-close" type="button" aria-label="Tutup" @click="tutupModal">×</button></div>
        <form class="item-form" @submit.prevent="simpanBarang">
          <div class="form-grid">
            <label class="form-field"><span>Kode Barang *</span><input v-model.trim="form.kode" required maxlength="30" placeholder="Contoh: INV-006" /></label>
            <label class="form-field"><span>Nama Barang *</span><input v-model.trim="form.nama" required maxlength="120" placeholder="Masukkan nama barang" /></label>
            <label class="form-field"><span>Kategori *</span><select v-model.number="form.kategoriId" required><option value="" disabled>Pilih kategori</option><option v-for="item in kategori" :key="item.id" :value="item.id">{{ item.nama }}</option></select></label>
            <label class="form-field"><span>Stok *</span><input v-model.number="form.stok" type="number" min="0" step="1" required /></label>
            <label class="form-field"><span>Satuan *</span><input v-model.trim="form.satuan" required maxlength="20" placeholder="unit / buah" /></label>
            <label class="form-field"><span>Lokasi *</span><input v-model.trim="form.lokasi" required maxlength="100" placeholder="Contoh: Ruang Administrasi" /></label>
            <label class="form-field form-field-full"><span>Kondisi Barang *</span><select v-model="form.kondisi" required><option>Baik</option><option>Perlu Perbaikan</option><option>Rusak</option></select></label>
          </div>
          <p v-if="kategori.length === 0" class="form-hint">Belum ada kategori. Jalankan seed database terlebih dahulu.</p>
          <div class="modal-actions"><button class="secondary-button" type="button" :disabled="sedangMenyimpan" @click="tutupModal">Batal</button><button class="primary-button" type="submit" :disabled="sedangMenyimpan || kategori.length === 0">{{ sedangMenyimpan ? 'Menyimpan...' : modeForm === 'tambah' ? 'Simpan Barang' : 'Simpan Perubahan' }}</button></div>
        </form>
      </section>
    </div>
  </div>
</template>
