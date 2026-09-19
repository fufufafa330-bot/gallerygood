import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { getCachedThumbnail } from '../utils'

const BUCKET = 'user_media'
const signedUrlCache = new Map()

if (typeof window !== 'undefined') {
  window.addEventListener('mygallery:media-cache-cleared', () => signedUrlCache.clear())
}

// ============================================
// useMedia Hook
// ============================================
export function useMedia() {
  const { user } = useAuth()
  const [mediaItems, setMediaItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  /** Fetch all media, optionally filtered by albumId or unassigned media */
  const fetchMedia = useCallback(async (albumId = null) => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      let query = supabase
        .from('media')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (albumId === 'unassigned') {
        query = query.is('album_id', null)
      } else if (albumId) {
        query = query.eq('album_id', albumId)
      }

      const { data, error } = await query
      if (error) throw error
      setMediaItems(data ?? [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  /** Fetch only videos */
  const fetchVideos = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('media')
        .select('*')
        .eq('user_id', user.id)
        .eq('media_type', 'video')
        .order('created_at', { ascending: false })
      if (error) throw error
      setMediaItems(data ?? [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  /** Upload a file to Storage, then insert a record in the media table */
  const uploadMedia = useCallback(async (file, albumId = null, title = '') => {
    if (!user) return
    setUploadProgress(0)

    // Build storage path: {user_id}/{timestamp}_{sanitized_filename}
    const timestamp = Date.now()
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const storagePath = `${user.id}/${timestamp}_${safeName}`

    // Determine media type
    const mediaType = file.type.startsWith('video/') ? 'video' : 'image'

    // Upload to Storage
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, file, {
        cacheControl: '10800',
        upsert: false,
      })
    if (uploadError) throw uploadError
    setUploadProgress(80)

    // Get signed URL (private bucket)
    const { data: urlData, error: urlError } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(storagePath, 60 * 60 * 24 * 7) // 7 days
    if (urlError) throw urlError

    // Insert media record
    const { data, error: insertError } = await supabase
      .from('media')
      .insert({
        user_id: user.id,
        album_id: albumId || null,
        title: title || file.name,
        media_type: mediaType,
        file_url: storagePath, // store path, generate signed URL on render
      })
      .select()
      .single()
    if (insertError) throw insertError

    setUploadProgress(100)
    // Reset progress after short delay
    setTimeout(() => setUploadProgress(0), 1000)
    setMediaItems(prev => [{ ...data, signedUrl: urlData.signedUrl }, ...prev])
    return data
  }, [user])

  /** Delete media: remove from Storage + delete DB record */
  const deleteMedia = useCallback(async (mediaId, filePath) => {
    if (!user) return
    // Remove from Storage
    const { error: storageError } = await supabase.storage
      .from(BUCKET)
      .remove([filePath])
    if (storageError) throw storageError

    // Delete DB record (user_id filter = defense-in-depth on top of RLS)
    const { error: dbError } = await supabase
      .from('media')
      .delete()
      .eq('id', mediaId)
      .eq('user_id', user.id)
    if (dbError) throw dbError

    setMediaItems(prev => prev.filter(m => m.id !== mediaId))
  }, [user])

  /** Assign an existing media item to one of the user's albums */
  const assignToAlbum = useCallback(async (mediaId, albumId) => {
    if (!user) return
    const { data, error } = await supabase
      .from('media')
      .update({ album_id: albumId })
      .eq('id', mediaId)
      .eq('user_id', user.id)
      .select()
      .single()
    if (error) throw error
    setMediaItems(prev => prev.map(item => item.id === mediaId ? { ...item, ...data } : item))
    return data
  }, [user])

  /** Reuse signed URLs so remounting a media card does not create a new URL. */
  const getSignedUrl = useCallback(async (filePath, expiresIn = 3 * 60 * 60, options = {}) => {
    const cacheKey = `${filePath}:${JSON.stringify(options)}`
    const cached = signedUrlCache.get(cacheKey)
    if (cached && cached.expiresAt > Date.now()) return cached.url

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(filePath, expiresIn, options)
    if (error) throw error
    signedUrlCache.set(cacheKey, { url: data.signedUrl, expiresAt: Date.now() + (expiresIn - 60) * 1000 })
    return data.signedUrl
  }, [])

  const getMediaPreview = useCallback(async item => {
    const mediaUrl = await getSignedUrl(item.file_url)
    const transform = item.media_type === 'image'
      ? { transform: { width: 640, height: 640, resize: 'contain', quality: 75 } }
      : {}
    const thumbnailSourceUrl = item.media_type === 'image'
      ? await getSignedUrl(item.file_url, 3 * 60 * 60, transform)
      : mediaUrl
    const previewUrl = await getCachedThumbnail(item.file_url, item.media_type, thumbnailSourceUrl)
    return { mediaUrl, previewUrl }
  }, [getSignedUrl])

  return {
    mediaItems,
    loading,
    error,
    uploadProgress,
    fetchMedia,
    fetchVideos,
    uploadMedia,
    deleteMedia,
    assignToAlbum,
    getSignedUrl,
    getMediaPreview,
  }
}
