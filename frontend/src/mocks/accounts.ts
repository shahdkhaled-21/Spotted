// Fake accounts for mock mode (VITE_USE_MOCKS=true), so login behaves like the real API:
// wrong password gives 401, a repeated email gives 409, and a short password gives 400.
// MOCK MODE ONLY: passwords are kept in plain text in localStorage because nothing here is real.
import { ApiRequestError } from '../api/client'
import type { AuthResponse, User } from '../types/venue'

const USERS_KEY = 'spotted_mock_users'
const TOKEN_PREFIX = 'mock-token-'

interface MockAccount extends User {
  password: string
}

// Same development account as the real database seed.
const DEV_ACCOUNT: MockAccount = {
  id: 1,
  name: 'Development User',
  email: 'dev@spotted.example',
  password: 'SpottedDev#2026',
}

function readAccounts(): MockAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    const list = raw ? (JSON.parse(raw) as MockAccount[]) : []
    return [DEV_ACCOUNT, ...list.filter((a) => a.email !== DEV_ACCOUNT.email)]
  } catch {
    return [DEV_ACCOUNT]
  }
}

function saveAccounts(accounts: MockAccount[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(accounts.filter((a) => a.email !== DEV_ACCOUNT.email)))
  } catch {
    // storage unavailable: the account only lives for this page load
  }
}

const publicUser = ({ id, name, email }: MockAccount): User => ({ id, name, email })
const tokenFor = (user: User) => `${TOKEN_PREFIX}${user.id}`

export function mockRegister(name: string, email: string, password: string): AuthResponse {
  const cleanEmail = email.trim().toLowerCase()
  if (!name.trim() || !cleanEmail || !password) {
    throw new ApiRequestError(400, 'VALIDATION_ERROR', 'Name, email and password are required.')
  }
  if (password.length < 8) {
    throw new ApiRequestError(400, 'VALIDATION_ERROR', 'The password must have at least 8 characters.')
  }
  const accounts = readAccounts()
  if (accounts.some((a) => a.email === cleanEmail)) {
    throw new ApiRequestError(409, 'CONFLICT', 'An account with this email already exists.')
  }
  const account: MockAccount = { id: Math.max(...accounts.map((a) => a.id)) + 1, name: name.trim(), email: cleanEmail, password }
  saveAccounts([...accounts, account])
  const user = publicUser(account)
  return { token: tokenFor(user), user }
}

export function mockLogin(email: string, password: string): AuthResponse {
  if (!email || !password) throw new ApiRequestError(400, 'VALIDATION_ERROR', 'Email and password are required.')
  const account = readAccounts().find((a) => a.email === email.trim().toLowerCase())
  // Same message for an unknown email and a wrong password, as the real API does.
  if (!account || account.password !== password) {
    throw new ApiRequestError(401, 'UNAUTHORIZED', 'Incorrect email or password.')
  }
  const user = publicUser(account)
  return { token: tokenFor(user), user }
}

export function mockMe(token: string | null): User {
  const id = token?.startsWith(TOKEN_PREFIX) ? Number(token.slice(TOKEN_PREFIX.length)) : NaN
  const account = readAccounts().find((a) => a.id === id)
  if (!account) throw new ApiRequestError(401, 'UNAUTHORIZED', 'Please log in to continue.')
  return publicUser(account)
}