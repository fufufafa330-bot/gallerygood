import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../hooks/useAuth'

export default function ResetPasswordPage() {
  const { loading, recoveryMode, updatePassword, signOut } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSaving(true)
    try {
      await updatePassword(password)
      await signOut()
      setSuccess(true)
    } catch (nextError) {
      setError(nextError.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <AuthLayout title="Verifying link" subtitle="Please wait while we verify your recovery session." />
  }

  if (success) {
    return (
      <AuthLayout title="Password updated" subtitle="Your account is secure with the new password.">
        <p className="auth-subtitle">Sign in again using your new password.</p>
        <Link className="primary-button" to="/login">Continue to sign in</Link>
      </AuthLayout>
    )
  }

  if (!recoveryMode) {
    return (
      <AuthLayout title="Link unavailable" subtitle="This recovery link is invalid or has expired.">
        <p className="auth-subtitle">Request a new password reset email to continue.</p>
        <Link className="primary-button" to="/forgot-password">Request new link</Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Choose a new password" subtitle="Use at least 6 characters for your new password.">
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="new-password">New password</label>
          <input id="new-password" type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="new-password" minLength="6" required />
        </div>
        <div className="field">
          <label htmlFor="confirm-password">Confirm new password</label>
          <input id="confirm-password" type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength="6" required />
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="primary-button" disabled={saving}>{saving ? 'Updating password...' : 'Update password'}</button>
      </form>
    </AuthLayout>
  )
}
