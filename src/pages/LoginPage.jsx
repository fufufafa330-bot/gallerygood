import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(email, password)
      navigate('/dashboard')
    } catch (nextError) {
      setError(nextError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to return to your archive.">
      <form onSubmit={submit}>
        <div className="field"><label>Email</label><input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></div>
        <div className="field"><label>Password</label><input type="password" value={password} onChange={event => setPassword(event.target.value)} required /></div>
        {error && <div className="form-error">{error}</div>}
        <button className="primary-button" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <p className="auth-switch"><Link to="/forgot-password">Forgot password?</Link></p>
      <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
    </AuthLayout>
  )
}
