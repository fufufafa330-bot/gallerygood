import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../hooks/useAuth'

export default function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (password !== confirm) return setError('Passwords do not match.')
    try {
      await signUp(email, password)
      navigate('/login')
    } catch (nextError) {
      setError(nextError.message)
    }
  }

  return (
    <AuthLayout title="Start collecting" subtitle="Create a private space for your visual stories.">
      <form onSubmit={submit}>
        <div className="field"><label>Email</label><input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></div>
        <div className="field"><label>Password</label><input type="password" value={password} onChange={event => setPassword(event.target.value)} minLength="6" required /></div>
        <div className="field"><label>Confirm password</label><input type="password" value={confirm} onChange={event => setConfirm(event.target.value)} required /></div>
        {error && <div className="form-error">{error}</div>}
        <button className="primary-button">Create account</button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthLayout>
  )
}
