import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Moon, Sun, LogOut, Plus, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'

export function Layout({ children }) {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [['/dashboard', 'Overview'], ['/library', 'Library'], ['/albums', 'Albums'], ['/videos', 'Videos'], ['/profile', 'Profile']]
  return <div className="app-shell">
    <header className="site-header">
      <div className="header-inner">
        <div className="header-top">
          <span className="header-note">Private visual archive</span>
          <Link className="brand" to="/dashboard"><span className="brand-mark">/</span> mygallery</Link>
          <div className="header-actions">
            <button className="icon-button" onClick={toggleTheme} title="Toggle theme" aria-label="Toggle theme">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
            <button className="icon-button" onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut size={16} /></button>
            <button className="icon-button mobile-toggle" onClick={() => setMenuOpen(value => !value)} title="Toggle navigation" aria-label="Toggle navigation">{menuOpen ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
        </div>
        <nav className={`nav ${menuOpen ? 'open' : ''}`}>
          {links.map(([path, label]) => <NavLink key={path} to={path} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
        </nav>
      </div>
    </header>
    <main>{children}</main>
    <footer className="site-footer">{user?.email || 'Personal archive'} · Mygallery</footer>
  </div>
}

export function PageHeading({ eyebrow, title, copy, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1 className="page-title">{title}</h1></div><div>{copy && <p className="page-copy">{copy}</p>}{action}</div></div>
}

export function UploadButton({ onClick }) { return <button className="primary-button" onClick={onClick}><Plus size={16} /> Add media</button> }
