import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../hooks/useAuth'

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    try {
      await resetPassword(email, { redirectTo: `${window.location.origin}/reset-password` })
      setSent(true)
    } catch (nextError) {
      setError(nextError.message)
    }
  }

  return (
    <AuthLayout
      title="Reset access"
      subtitle={sent ? 'Check your inbox for a reset link.' : 'We will send a secure link to your email.'}
    >
      {sent ? (
        <p className="auth-subtitle">The reset email has been sent. <Link to="/login">Return to sign in</Link></p>
      ) : (
        <form onSubmit={submit}>
          <div className="field"><label>Email</label><input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></div>
          {error && <div className="form-error">{error}</div>}
          <button className="primary-button">Send reset link</button>
        </form>
      )}
    </AuthLayout>
  )
}
