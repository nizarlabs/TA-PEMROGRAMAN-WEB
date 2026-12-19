import { Hono, type Context, type MiddlewareHandler } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { and, eq, gt, lt } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import type { D1Database } from '@cloudflare/workers-types'
import { sessions, users } from './db/schema'

export type UserRole = 'admin' | 'petugas'

export type CurrentUser = {
  id: number
  nama: string
  email: string
  role: UserRole
}

export type AppEnv = {
  Bindings: { DB: D1Database }
  Variables: { currentUser: CurrentUser }
}

type UserRecord = {
  id: number
  nama: string
  email: string
  role: UserRole
}

const COOKIE_NAME = 'inv_session'
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7
const PBKDF2_ITERATIONS = 600_000
const encoder = new TextEncoder()

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function base64UrlDecode(value: string): Uint8Array {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value))
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function derivePasswordHash(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    256,
  )
  return new Uint8Array(bits)
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await derivePasswordHash(password, salt, PBKDF2_ITERATIONS)
  return `pbkdf2$${PBKDF2_ITERATIONS}$${base64UrlEncode(salt)}$${base64UrlEncode(hash)}`
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index]
  return difference === 0
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, iterationText, saltText, hashText] = storedHash.split('$')
  const iterations = Number(iterationText)

  if (
    algorithm !== 'pbkdf2' ||
    !Number.isInteger(iterations) ||
    iterations < 100_000 ||
    iterations > 1_000_000 ||
    !saltText ||
    !hashText
  ) {
    return false
  }

  try {
    const salt = base64UrlDecode(saltText)
    const expected = base64UrlDecode(hashText)
    const actual = await derivePasswordHash(password, salt, iterations)
    return constantTimeEqual(actual, expected)
  } catch {
    return false
  }
}

function isSecureRequest(url: string): boolean {
  return new URL(url).protocol === 'https:'
}

function setSessionCookie(c: Context<AppEnv>, token: string, secure: boolean) {
  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    secure,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  })
}

async function createSession(c: Context<AppEnv>, userId: number): Promise<void> {
  const token = base64UrlEncode(crypto.getRandomValues(new Uint8Array(32)))
  const tokenHash = await sha256(token)
  const now = Math.floor(Date.now() / 1000)
  const db = drizzle(c.env.DB)

  await db.delete(sessions).where(lt(sessions.expiresAt, now))
  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt: now + SESSION_DURATION_SECONDS,
  })

  setSessionCookie(c, token, isSecureRequest(c.req.url))
}

async function findCurrentUser(c: Context<AppEnv>): Promise<CurrentUser | null> {
  const token = getCookie(c, COOKIE_NAME)
  if (!token) return null

  const tokenHash = await sha256(token)
  const now = Math.floor(Date.now() / 1000)
  const db = drizzle(c.env.DB)
  const result = await db
    .select({
      id: users.id,
      nama: users.nama,
      email: users.email,
      role: users.role,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(
      eq(sessions.tokenHash, tokenHash),
      gt(sessions.expiresAt, now),
      eq(users.isActive, true),
    ))
    .get()

  if (!result) return null
  return {
    id: result.id,
    nama: result.nama,
    email: result.email,
    role: result.role as UserRole,
  }
}

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const user = await findCurrentUser(c)
  if (!user) {
    return c.json({ success: false, message: 'Silakan login terlebih dahulu.' }, 401)
  }

  c.set('currentUser', user)
  await next()
}

export const requireAdmin: MiddlewareHandler<AppEnv> = async (c, next) => {
  const user = c.get('currentUser')
  if (!user || user.role !== 'admin') {
    return c.json({ success: false, message: 'Akses ditolak. Fitur ini hanya untuk Admin.' }, 403)
  }
  await next()
}

export const authRoutes = new Hono<AppEnv>()

authRoutes.get('/me', async (c) => {
  const user = await findCurrentUser(c)
  return c.json({ success: true, authenticated: Boolean(user), user })
})

authRoutes.post('/register', async (c) => {
  const body = await c.req.json().catch(() => null) as Record<string, unknown> | null
  const nama = typeof body?.nama === 'string' ? body.nama.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (nama.length < 2 || nama.length > 100) {
    return c.json({ success: false, message: 'Nama harus terdiri dari 2 sampai 100 karakter.' }, 400)
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) {
    return c.json({ success: false, message: 'Alamat email tidak valid.' }, 400)
  }
  if (password.length < 8 || password.length > 128) {
    return c.json({ success: false, message: 'Password harus terdiri dari 8 sampai 128 karakter.' }, 400)
  }

  const passwordHash = await hashPassword(password)
  const user = await c.env.DB.prepare(`
    INSERT INTO users (nama, email, password_hash, role, is_active)
    SELECT ?, ?, ?,
      CASE WHEN NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin')
        THEN 'admin' ELSE 'petugas' END,
      1
    WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = ?)
    RETURNING id, nama, email, role
  `).bind(nama, email, passwordHash, email).first<UserRecord>()

  if (!user) {
    return c.json({ success: false, message: 'Email sudah terdaftar. Gunakan email lain atau login.' }, 409)
  }

  await createSession(c, user.id)
  return c.json({
    success: true,
    message: user.role === 'admin'
      ? 'Akun Admin pertama berhasil dibuat. Simpan akses Admin dengan aman.'
      : 'Pendaftaran Petugas berhasil.',
    user,
  }, 201)
})

authRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null) as Record<string, unknown> | null
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!email || !password) {
    return c.json({ success: false, message: 'Email dan password wajib diisi.' }, 400)
  }

  const db = drizzle(c.env.DB)
  const user = await db.select().from(users).where(eq(users.email, email)).get()

  if (!user || !user.isActive || !(await verifyPassword(password, user.passwordHash))) {
    return c.json({ success: false, message: 'Email atau password salah.' }, 401)
  }

  await createSession(c, user.id)
  return c.json({
    success: true,
    message: 'Login berhasil.',
    user: { id: user.id, nama: user.nama, email: user.email, role: user.role },
  })
})

authRoutes.post('/logout', async (c) => {
  const token = getCookie(c, COOKIE_NAME)
  if (token) {
    const db = drizzle(c.env.DB)
    await db.delete(sessions).where(eq(sessions.tokenHash, await sha256(token)))
  }

  deleteCookie(c, COOKIE_NAME, {
    path: '/',
    secure: isSecureRequest(c.req.url),
    sameSite: 'Lax',
  })
  return c.json({ success: true, message: 'Logout berhasil.' })
})
