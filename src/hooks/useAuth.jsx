import { useState, useEffect, useContext, createContext, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { clearMediaThumbnailCache } from '../utils'

// ============================================
// Auth Context
// ============================================
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recoveryMode, setRecoveryMode] = useState(() => sessionStorage.getItem('password-recovery') === 'true')

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      if (event === 'SIGNED_OUT') clearMediaThumbnailCache().catch(() => {})
      if (event === 'PASSWORD_RECOVERY') {
        sessionStorage.setItem('password-recovery', 'true')
        setRecoveryMode(true)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
    return data
  }, [])

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }, [])

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }, [])

  const resetPassword = useCallback(async (email, options = {}) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, options)
    if (error) throw error
    return data
  }, [])

  const updatePassword = useCallback(async (password) => {
    const { data, error } = await supabase.auth.updateUser({ password })
    if (error) throw error
    sessionStorage.removeItem('password-recovery')
    setRecoveryMode(false)
    return data
  }, [])

  const updateEmail = useCallback(async (email) => {
    const { data, error } = await supabase.auth.updateUser({ email })
    if (error) throw error
    return data
  }, [])

  const changePassword = useCallback(async (password) => {
    const { data, error } = await supabase.auth.updateUser({ password })
    if (error) throw error
    return data
  }, [])

  const value = {
    user,
    loading,
    recoveryMode,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    updateEmail,
    changePassword,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ============================================
// useAuth Hook
// ============================================
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
