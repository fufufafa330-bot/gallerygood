import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderOpen, Plus } from 'lucide-react'
import { Layout, PageHeading } from '../components/Layout'
import { useAlbums } from '../hooks/useAlbums'

export default function AlbumsPage() {
  const { albums, fetchAlbums, createAlbum, deleteAlbum } = useAlbums()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    fetchAlbums()
  }, [fetchAlbums])

  async function add(event) {
    event.preventDefault()
    if (!name.trim()) return
    await createAlbum(name.trim(), description.trim())
    setName('')
    setDescription('')
  }

  async function remove(id) {
    if (window.confirm('Delete this album?')) await deleteAlbum(id)
  }

  return (
    <Layout>
      <div className="page-container">
        <PageHeading
          eyebrow="Organize"
          title="Albums"
          copy="Give your archive a shape. Group images and films into collections that feel like chapters."
        />
        <div className="form-card">
          <h2>New album</h2>
          <form onSubmit={add}>
            <div className="field">
              <label>Name</label>
              <input value={name} onChange={event => setName(event.target.value)} placeholder="Summer light" />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea value={description} onChange={event => setDescription(event.target.value)} placeholder="A note about this collection" />
            </div>
            <button className="primary-button"><Plus size={16} /> Create album</button>
          </form>
        </div>
        <hr className="section-rule" />
        <div className="album-grid">
          {albums.map(album => (
            <div className="album-card" key={album.id}>
              <Link to={`/albums/${album.id}`}>
                <FolderOpen className="album-icon" size={28} />
                <div className="album-name">{album.name}</div>
                <div className="album-details">
                  <span>{album.description || 'Private collection'}</span>
                  <span>{album.mediaCount || 0} items</span>
                </div>
              </Link>
              <button className="ghost-button" onClick={() => remove(album.id)}>Delete</button>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
