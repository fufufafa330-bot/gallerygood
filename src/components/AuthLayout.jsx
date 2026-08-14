import { Link } from 'react-router-dom'

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-copy">
          <div className="eyebrow">A quieter place for your memories</div>
          <h1>Keep the moments that matter.</h1>
          <p>A private visual archive for photographs, films, and stories that belong to you.</p>
        </div>
      </div>
      <section className="auth-panel">
        <Link className="brand" to="/">
          <span className="brand-mark">/</span> mygallery
        </Link>
        <div className="auth-form">
          <h2>{title}</h2>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  )
}
