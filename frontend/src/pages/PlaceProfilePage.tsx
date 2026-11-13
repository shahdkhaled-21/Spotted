import { useParams } from 'react-router-dom'

export default function PlaceProfilePage() {
  const { id } = useParams()
  return <h1 className="text-2xl font-bold">Place profile (id: {id})</h1>
}