import { useEffect, useState } from 'react'
import { Image } from 'lucide-react'
import { Layout, PageHeading, UploadButton } from './Layout'
import MediaCard from './MediaCard'
import UploadModal from './UploadModal'
import Lightbox from './Lightbox'
import { useMedia } from '../hooks/useMedia'
import { useAlbums } from '../hooks/useAlbums'

function MediaGrid({ items, albums, getMediaPreview, onDelete, onOpen, onAssign }) {
  if (!items.length) {
    return (
      <div className="empty-state">
        <Image size={25} />
        <h3>Nothing here yet</h3>
        <p>Add a photo or video to start your archive.</p>
      </div>
    )
  }

  return (
    <div className="media-grid">
      {items.map(item => (
        <MediaCard
          key={item.id}
          item={item}
          albums={albums}
          getMediaPreview={getMediaPreview}
          onDelete={onDelete}
          onOpen={onOpen}
          onAssign={onAssign}
        />
      ))}
    </div>
  )
}

export default function MediaPage({ videosOnly = false, albumId = null }) {
  const {
    mediaItems,
    loading,
    fetchMedia,
    fetchVideos,
    uploadMedia,
    deleteMedia,
    assignToAlbum,
    getSignedUrl,
    getMediaPreview,
  } = useMedia()
  const { albums, fetchAlbums } = useAlbums()
  const [uploadOpen, setUploadOpen] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [selectedAlbum, setSelectedAlbum] = useState(albumId || '')

  useEffect(() => {
    fetchAlbums()
  }, [fetchAlbums])

  useEffect(() => {
    if (videosOnly) fetchVideos()
    else fetchMedia(selectedAlbum || null)
  }, [fetchMedia, fetchVideos, selectedAlbum, videosOnly])

  async function remove(item) {
    if (window.confirm('Delete this media?')) {
      await deleteMedia(item.id, item.file_url)
    }
  }

  async function assign(item, nextAlbum) {
    try {
      await assignToAlbum(item.id, nextAlbum)
      if (selectedAlbum === 'unassigned') fetchMedia('unassigned')
    } catch (error) {
      window.alert(error.message)
    }
  }

  function refresh() {
    setUploadOpen(false)
    if (videosOnly) fetchVideos()
    else fetchMedia(selectedAlbum || null)
  }

  const heading = videosOnly
    ? ['Moving image', 'Videos', 'A focused view of the films in your private archive.']
    : ['Your archive', 'The collection', 'A calm, private home for the moments you choose to keep.']

  return (
    <Layout>
      <div className="page-container">
        <PageHeading
          eyebrow={heading[0]}
          title={heading[1]}
          copy={heading[2]}
          action={<UploadButton onClick={() => setUploadOpen(true)} />}
        />
        {!videosOnly && (
          <div className="filter-bar">
            <select value={selectedAlbum} onChange={event => setSelectedAlbum(event.target.value)}>
              <option value="">All media</option>
              <option value="unassigned">Without album</option>
              {albums.map(album => <option key={album.id} value={album.id}>{album.name}</option>)}
            </select>
            <span className="eyebrow">{mediaItems.length} {mediaItems.length === 1 ? 'item' : 'items'}</span>
          </div>
        )}
        {loading ? (
          <div className="loading-state">Loading your archive...</div>
        ) : (
          <MediaGrid
            items={mediaItems}
            albums={albums}
            getMediaPreview={getMediaPreview}
            onDelete={remove}
            onOpen={setLightbox}
            onAssign={assign}
          />
        )}
      </div>
      {uploadOpen && (
        <UploadModal
          albums={albums}
          initialAlbum={albumId}
          uploadMedia={uploadMedia}
          onClose={() => setUploadOpen(false)}
          onUploaded={refresh}
        />
      )}
      <Lightbox
        item={lightbox}
        items={mediaItems}
        getSignedUrl={getSignedUrl}
        onClose={() => setLightbox(null)}
      />
    </Layout>
  )
}
