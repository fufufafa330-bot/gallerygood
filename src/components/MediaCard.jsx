import { useEffect, useState } from 'react'
import { Image, Play, Trash2, Maximize2 } from 'lucide-react'
import { format } from '../utils'

export default function MediaCard({ item, albums = [], getMediaPreview, onDelete, onOpen, onAssign }) {
  const [url, setUrl] = useState(item.signedUrl || '')
  const [previewUrl, setPreviewUrl] = useState('')
  const [previewFailed, setPreviewFailed] = useState(false)
  const isVideo = item.media_type === 'video'

  useEffect(() => {
    let active = true
    if (item.signedUrl) setUrl(item.signedUrl)
    if (!item.file_url) return undefined
    getMediaPreview(item).then(({ mediaUrl, previewUrl: nextPreviewUrl }) => {
      if (!active) return
      setUrl(mediaUrl)
      setPreviewUrl(nextPreviewUrl)
    }).catch(() => { if (active) setPreviewFailed(true) })
    return () => { active = false }
  }, [getMediaPreview, item])
  return (
    <article className="media-card" tabIndex="0">
      {isVideo
        ? (previewUrl ? <img className="media-card-media" src={previewUrl} alt={item.title || 'Video thumbnail'} loading="lazy" /> : (previewFailed && url ? <video className="media-card-media" src={url} muted preload="metadata" playsInline /> : <div className="video-placeholder"><Play size={32} /></div>))
        : (previewUrl ? <img className="media-card-media" src={previewUrl} alt={item.title || 'Gallery media'} loading="lazy" /> : <div className="video-placeholder"><Image size={32} /></div>)}
      <div className="media-overlay">
        <div className="media-title">{item.title || 'Untitled capture'}</div>
        <div className="media-meta">
          <span className="media-type">{isVideo ? <Play size={11} /> : <Image size={11} />}{isVideo ? 'Video' : 'Image'}</span>
          <span className="media-date">{format(item.created_at)}</span>
          <div className="media-actions">
            <button className="media-action" onClick={() => onOpen({ ...item, signedUrl: url })} title="Open media" aria-label="Open media"><Maximize2 size={15} /></button>
            <button className="media-action" onClick={() => onDelete(item)} title="Delete media" aria-label="Delete media"><Trash2 size={15} /></button>
          </div>
        </div>
        {item.album_id === null && albums.length > 0 && (
          <select
            className="media-album-select"
            defaultValue=""
            onChange={event => event.target.value && onAssign(item, event.target.value)}
            aria-label="Add media to album"
          >
            <option value="">Add to album...</option>
            {albums.map(album => <option key={album.id} value={album.id}>{album.name}</option>)}
          </select>
        )}
      </div>
    </article>
  )
}
