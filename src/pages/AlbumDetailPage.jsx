import { useParams } from 'react-router-dom'
import MediaPage from '../components/MediaPage'

export default function AlbumDetailPage() {
  const { id } = useParams()
  return <MediaPage albumId={id} />
}
