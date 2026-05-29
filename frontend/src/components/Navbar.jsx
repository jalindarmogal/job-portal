import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiBriefcase, FiUser, FiLogOut, FiMenu, FiX } from 'react-icons/fi'
import { useState } from 'react'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  const getDashboardLink = () => {
    if (user?.role === 'employer') return '/dashboard/employer'
    if (user?.role === 'seeker')   return '/dashboard/seeker'
    return '/'
  }

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>

        {/* Logo */}
        <Link to='/' style={styles.logo}>
          <FiBriefcase size={22} style={{ marginRight: 8 }} />
          JobPortal
        </Link>

        {/* Desktop Links */}
        <div style={styles.desktopLinks}>
          <Link to='/jobs' style={styles.link}>Browse Jobs</Link>

          {user ? (
            <>
              <Link to={getDashboardLink()} style={styles.link}>
                Dashboard
              </Link>
              <Link to='/profile' style={styles.link}>
                Profile
              </Link>
              {user.role === 'employer' && (
                <Link to='/post-job' style={styles.postJobBtn}>
                  + Post Job
                </Link>
              )}
              <div style={styles.userInfo}>
                <FiUser size={16} />
                <span style={{ marginLeft: 6 }}>{user.name}</span>
              </div>
              <button onClick={handleLogout} style={styles.logoutBtn}>
                <FiLogOut size={16} />
                <span style={{ marginLeft: 6 }}>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to='/login'    style={styles.link}>Login</Link>
              <Link to='/register' style={styles.registerBtn}>
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          style={styles.menuBtn}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>

      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          <Link to='/jobs' style={styles.mobileLink}
            onClick={() => setMenuOpen(false)}>
            Browse Jobs
          </Link>

          {user ? (
            <>
              <Link to={getDashboardLink()} style={styles.mobileLink}
                onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              <Link to='/profile' style={styles.mobileLink}
                onClick={() => setMenuOpen(false)}>
                Profile
              </Link>
              {user.role === 'employer' && (
                <Link to='/post-job' style={styles.mobileLink}
                  onClick={() => setMenuOpen(false)}>
                  + Post Job
                </Link>
              )}
              <button onClick={handleLogout} style={styles.mobileLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to='/login' style={styles.mobileLink}
                onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to='/register' style={styles.mobileLink}
                onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}

const styles = {
  nav: {
    background: 'white',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '20px',
    fontWeight: '700',
    color: '#4f46e5',
    textDecoration: 'none',
  },
  desktopLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  link: {
    fontSize: '14px',
    color: '#374151',
    textDecoration: 'none',
    fontWeight: '500',
    transition: 'color 0.2s',
  },
  registerBtn: {
    background: '#4f46e5',
    color: 'white',
    padding: '8px 20px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    textDecoration: 'none',
  },
  postJobBtn: {
    background: '#10b981',
    color: 'white',
    padding: '8px 20px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    textDecoration: 'none',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '14px',
    color: '#374151',
    fontWeight: '500',
    background: '#f3f4f6',
    padding: '6px 12px',
    borderRadius: '8px',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    background: 'transparent',
    color: '#ef4444',
    border: '1px solid #ef4444',
    padding: '6px 14px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  menuBtn: {
    display: 'none',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: '#374151',
  },
  mobileMenu: {
    display: 'flex',
    flexDirection: 'column',
    background: 'white',
    borderTop: '1px solid #e5e7eb',
    padding: '12px 20px',
  },
  mobileLink: {
    padding: '12px 0',
    fontSize: '15px',
    color: '#374151',
    textDecoration: 'none',
    fontWeight: '500',
    borderBottom: '1px solid #f3f4f6',
  },
  mobileLogout: {
    marginTop: '12px',
    padding: '10px',
    background: '#fee2e2',
    color: '#ef4444',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    textAlign: 'left',
  },
}

export default Navbar 
