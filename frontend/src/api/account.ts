import type {
  AuthResponse,
  CrowdLevel,
  CrowdReport,
  ListResponse,
  SavedComparison,
  SavedPlace,
  User,
} from '../types/venue'
import { request, setToken } from './client'

// ---- Auth ----

export async function register(name: string, email: string, password: string) {
  const result = await request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
  setToken(result.token) // registering logs the user in straight away
  return result
}

export async function login(email: string, password: string) {
  const result = await request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  setToken(result.token)
  return result
}

// Logging out only means forgetting the token (there are no refresh tokens).
export const logout = () => setToken(null)

// Used on page load to restore the session from a stored token.
export const getMe = () => request<User>('/me')

export const getVerificationStatus = () =>
  request<{ emailVerified: boolean }>('/auth/verification-status')

export const verifyEmail = (token: string) =>
  request<{ verified: boolean }>('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
  })

export const resendVerification = (email: string) =>
  request<{ sent: boolean }>('/auth/resend-verification', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })

export const forgotPassword = (email: string) =>
  request<{ message: string }>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })

export const resetPassword = (token: string, newPassword: string) =>
  request<{ reset: boolean }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  })

export interface UpdateProfileBody {
  name?: string
  currentPassword?: string
  newPassword?: string
}

export const updateProfile = (body: UpdateProfileBody) =>
  request<User>('/me', {
    method: 'PATCH',
    body: JSON.stringify(body),
  })

export interface UserCrowdReport {
  id: number
  venueId: number
  venueName: string
  venueCategory: string
  level: CrowdLevel
  reportedAt: string
  quality: 'user_reported' | 'simulated'
  isStale: boolean
}

export const getMyCrowdReports = () =>
  request<ListResponse<UserCrowdReport>>('/me/crowd-reports')

// ---- Saved places ----

export const getSavedPlaces = () => request<ListResponse<SavedPlace>>('/me/saved-places')

export const savePlace = (venueId: number) =>
  request<SavedPlace>('/me/saved-places', {
    method: 'POST',
    body: JSON.stringify({ venueId }),
  })

export const unsavePlace = (venueId: number) =>
  request<void>(`/me/saved-places/${venueId}`, { method: 'DELETE' })

// ---- Saved comparisons ----

export const getComparisons = () => request<ListResponse<SavedComparison>>('/me/comparisons')

export const saveComparison = (venueIds: number[], name?: string) =>
  request<SavedComparison>('/me/comparisons', {
    method: 'POST',
    body: JSON.stringify({ venueIds, name }),
  })

export const deleteComparison = (id: number) =>
  request<void>(`/me/comparisons/${id}`, { method: 'DELETE' })

// ---- Crowd reports (reading is public, posting needs login) ----

export const getCrowdReports = (venueId: number) =>
  request<ListResponse<CrowdReport>>(`/venues/${venueId}/crowd-reports`)

// Only the level is sent. The server sets the time and the "user_reported" label.
export const postCrowdReport = (venueId: number, level: CrowdLevel) =>
  request<CrowdReport>(`/venues/${venueId}/crowd-reports`, {
    method: 'POST',
    body: JSON.stringify({ level }),
  })