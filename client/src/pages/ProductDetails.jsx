import { useParams } from 'react-router'
import PagePlaceholder from '../components/PagePlaceholder.jsx'

export default function ProductDetails() {
  const { slug } = useParams()
  return (
    <PagePlaceholder title="Product details">
      The full page for <strong>{slug}</strong> (large photo, description, quantity picker) is
      coming next.
    </PagePlaceholder>
  )
}
