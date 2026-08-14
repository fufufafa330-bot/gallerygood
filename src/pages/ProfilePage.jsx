import { useEffect, useState } from 'react'
import { CheckCircle2, KeyRound, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { Layout, PageHeading } from '../components/Layout'
import { useAuth } from '../hooks/useAuth'

export default function ProfilePage() {
  const { user, updateEmail, changePassword } = useAuth()
  const [email, setEmail] = useState(user?.email || '')
  const [emailError, setEmailError] = useState('')
  const [emailMessage, setEmailMessage] = useState('')
  const [emailSaving, setEmailSaving] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)

  useEffect(() => {
    setEmail(user?.email || '')
  }, [user?.email])

  async function submitEmail(event) {
    event.preventDefault()
    const nextEmail = email.trim()
    setEmailError('')
    setEmailMessage('')

    if (!nextEmail || nextEmail === user?.email) {
      setEmailError(nextEmail ? 'Enter a different email address.' : 'Email is required.')
      return
    }

    setEmailSaving(true)
    try {
      const { user: updatedUser } = await updateEmail(nextEmail)
      const pendingEmail = updatedUser?.new_email || nextEmail
      setEmailMessage(`Confirmation instructions were sent to ${pendingEmail}.`)
    } catch (error) {
      setEmailError(error.message)
    } finally {
      setEmailSaving(false)
    }
  }

  async function submitPassword(event) {
    event.preventDefault()
    setPasswordError('')
    setPasswordMessage('')

    if (password.length < 6) {
      setPasswordError('Password must contain at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match.')
      return
    }

    setPasswordSaving(true)
    try {
      await changePassword(password)
      setPassword('')
      setConfirmPassword('')
      setPasswordMessage('Your password has been updated successfully.')
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <Layout>
      <div className="page-container">
        <PageHeading
          eyebrow="Account settings"
          title="Profile"
          copy="Manage the credentials used to access your private visual archive."
        />

        <section className="profile-summary">
          <div className="profile-avatar"><UserRound size={28} /></div>
          <div>
            <span className="eyebrow">Signed in as</span>
            <h2>{user?.email}</h2>
          </div>
          <div className="profile-security"><ShieldCheck size={16} /> Private account</div>
        </section>

        <div className="profile-grid">
          <section className="form-card profile-card">
            <div className="profile-card-heading"><Mail size={20} /><div><h2>Email address</h2><p>Change the email used to sign in.</p></div></div>
            <form onSubmit={submitEmail}>
              <div className="field">
                <label htmlFor="profile-email">New email</label>
                <input id="profile-email" type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" required />
              </div>
              {emailError && <div className="form-error">{emailError}</div>}
              {emailMessage && <div className="form-success"><CheckCircle2 size={15} /> {emailMessage}</div>}
              <button className="primary-button" disabled={emailSaving}>{emailSaving ? 'Updating...' : 'Update email'}</button>
            </form>
          </section>

          <section className="form-card profile-card">
            <div className="profile-card-heading"><KeyRound size={20} /><div><h2>Password</h2><p>Choose a new password for this account.</p></div></div>
            <form onSubmit={submitPassword}>
              <div className="field">
                <label htmlFor="profile-password">New password</label>
                <input id="profile-password" type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="new-password" minLength="6" required />
              </div>
              <div className="field">
                <label htmlFor="profile-password-confirm">Confirm password</label>
                <input id="profile-password-confirm" type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength="6" required />
              </div>
              {passwordError && <div className="form-error">{passwordError}</div>}
              {passwordMessage && <div className="form-success"><CheckCircle2 size={15} /> {passwordMessage}</div>}
              <button className="primary-button" disabled={passwordSaving}>{passwordSaving ? 'Updating...' : 'Update password'}</button>
            </form>
          </section>
        </div>
      </div>
    </Layout>
  )
}
