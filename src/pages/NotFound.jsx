import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/common/Button'

export default function NotFound() {
  const { isAuthenticated } = useAuth()
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>This page doesn't exist.</p>
      <Link to={isAuthenticated ? '/dashboard' : '/'}>
        <Button>Take me back</Button>
      </Link>
    </div>
  )
}
