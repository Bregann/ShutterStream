import { fn } from 'storybook/test'
import type { ReactNode } from 'react'

// Stands in for context/authContext (see main.ts): signed in as the story user, and never touches cookies.
// A story shows what a visitor sees with `parameters: { auth: { signedIn: false } }`
export const storyUser = { username: 'ben' }

let signedIn = true

export const setStoryAuth = (auth: { signedIn?: boolean } | undefined) => {
  signedIn = auth?.signedIn ?? true
}

export const login = fn(async () => true).mockName('login')
export const logout = fn(async () => undefined).mockName('logout')

export const AuthProvider = ({ children }: { children: ReactNode }) => children

export const useAuth = () => ({ isAuthenticated: signedIn, user: signedIn ? storyUser : null, login, logout })
