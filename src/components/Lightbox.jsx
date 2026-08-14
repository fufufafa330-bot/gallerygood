import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export default function Lightbox({ item, items, getSignedUrl, onClose }) {
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex(media => media.id === item?.id)))
  const [url, setUrl] = useState(item?.signedUrl || '')
  const [loading, setLoading] = useState(false)
  const touchStart = useRef(null)
  const current = items[index]

  function previous() { setIndex(value => (value - 1 + items.length) % items.length) }
  function next() { setIndex(value => (value + 1) % items.length) }

  useEffect(() => {
    if (!item) return
    setIndex(Math.max(0, items.findIndex(media => media.id === item.id)))
  }, [item, items])

  useEffect(() => {
    if (!current) return
    if (current.id === item?.id && item.signedUrl) { setUrl(item.signedUrl); return }
    setLoading(true)
    setUrl('')
    getSignedUrl(current.file_url).then(setUrl).finally(() => setLoading(false))
  }, [current, getSignedUrl, item])

  useEffect(() => {
    if (!item) {
      document.body.style.overflow = ''
      return undefined
    }

    function handleKey(event) {
      if (event.key === 'ArrowLeft') setIndex(value => (value - 1 + items.length) % items.length)
      if (event.key === 'ArrowRight') setIndex(value => (value + 1) % items.length)
      if (event.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', handleKey) }
  }, [item, items.length, onClose])

  if (!item || !current) return null

  function handleTouchEnd(event) {
    if (touchStart.current === null) return
    const distance = event.changedTouches[0].clientX - touchStart.current
    touchStart.current = null
    if (Math.abs(distance) < 45) return
    if (distance > 0) previous(); else next()
  }

  return <div className="lightbox">
    <div className="lightbox-topbar"><div className="lightbox-details"><strong>{current.title || 'Untitled capture'}</strong><span>{index + 1} / {items.length}</span></div><button className="icon-button lightbox-close" onClick={onClose} title="Close"><X size={20} /></button></div>
    <div className="lightbox-stage" onTouchStart={event => { touchStart.current = event.touches[0].clientX }} onTouchEnd={handleTouchEnd}>
      {loading && <div className="lightbox-loading">Loading media...</div>}
      {!loading && url && (current.media_type === 'video' ? <video key={current.id} src={url} controls autoPlay loop playsInline /> : <img key={current.id} src={url} alt={current.title || 'Expanded media'} />)}
    </div>
    {items.length > 1 && <><button className="lightbox-nav lightbox-previous" onClick={previous} title="Previous media" aria-label="Previous media"><ChevronLeft size={28} /></button><button className="lightbox-nav lightbox-next" onClick={next} title="Next media" aria-label="Next media"><ChevronRight size={28} /></button><div className="lightbox-swipe-hint">Swipe to browse</div></>}
  </div>
}
