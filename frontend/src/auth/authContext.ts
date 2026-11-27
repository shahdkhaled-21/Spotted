import { createContext } from 'react'
import type { User } from '../types/venue'

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn'

export interface AuthValue {
  user: User | null
  status: AuthStatus
  /** Throws ApiRequestError with a message that is safe to show to the user. */
  login(email: string, password: string): Promise<void>
  register(name: string, email: string, password: string): Promise<void>
  /** Forgets the token (there are no refresh tokens). */
  logout(): void
}

export const AuthContext = createContext<AuthValue | null>(null)