import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

// ============================================
// useAlbums Hook
// ============================================
export function useAlbums() {
  const { user } = useAuth()
  const [albums, setAlbums] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchAlbums = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('albums')
        .select('*, media(count)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      // Flatten media count into album object
      const withCount = (data ?? []).map(a => ({
        ...a,
        mediaCount: a.media?.[0]?.count ?? 0,
      }))
      setAlbums(withCount)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  const createAlbum = useCallback(async (name, description = '') => {
    if (!user) return
    const { data, error } = await supabase
      .from('albums')
      .insert({ user_id: user.id, name, description })
      .select()
      .single()
    if (error) throw error
    setAlbums(prev => [data, ...prev])
    return data
  }, [user])

  const deleteAlbum = useCallback(async (albumId) => {
    if (!user) return
    const { error } = await supabase
      .from('albums')
      .delete()
      .eq('id', albumId)
      .eq('user_id', user.id)   // defense-in-depth (RLS also enforces this)
    if (error) throw error
    setAlbums(prev => prev.filter(a => a.id !== albumId))
  }, [user])

  return { albums, loading, error, fetchAlbums, createAlbum, deleteAlbum }
}
