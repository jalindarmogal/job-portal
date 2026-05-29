import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiBriefcase, FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi'

const LoginPage = () => {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)

  const { login } = useAuth()
  const navigate  = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!email || !password) {
      toast.error('Please fill in all fields')
      return
    }

    try {
      setLoading(true)
      const user = await login(email, password)
      toast.success(`Welcome back, ${user.name}!`)

      if (user.role === 'employer') {
        navigate('/dashboard/employer')
      } else if (user.role === 'seeker') {
        navigate('/dashboard/seeker')
      } else {
        navigate('/')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* Header */}
        <div style={styles.header}>
          <FiBriefcase size={32} color='#4f46e5' />
          <h1 style={styles.title}>Welcome back</h1>
          <p style={styles.subtitle}>Login to your Job Portal account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>

          <div className='form-group'>
            <label>Email address</label>
            <div style={styles.inputWrapper}>
              <FiMail style={styles.inputIcon} size={16} />
              <input
                type='email'
                placeholder='you@example.com'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.inputWithIcon}
              />
            </div>
          </div>

          <div className='form-group'>
            <label>Password</label>
            <div style={styles.inputWrapper}>
              <FiLock style={styles.inputIcon} size={16} />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder='Enter your password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.inputWithIcon}
              />
              <button
                type='button'
                onClick={() => setShowPass(!showPass)}
                style={styles.eyeBtn}
              >
                {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <button
            type='submit'
            style={{
              ...styles.submitBtn,
              opacity: loading ? 0.7 : 1,
            }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        {/* Footer */}
        <p style={styles.footer}>
          Don't have an account?{' '}
          <Link to='/register' style={styles.footerLink}>
            Register here
          </Link>
        </p>

      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: 'calc(100vh - 64px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    background: '#f0f2f5',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '40px',
    width: '100%',
    maxWidth: '440px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  title: {
    fontSize: '26px',
    fontWeight: '700',
    color: '#111',
    marginTop: '12px',
    marginBottom: '6px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#6b7280',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '14px',
    color: '#9ca3af',
  },
  inputWithIcon: {
    width: '100%',
    padding: '10px 14px 10px 40px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    color: '#111',
    outline: 'none',
    transition: 'border 0.2s',
  },
  eyeBtn: {
    position: 'absolute',
    right: '14px',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: '#9ca3af',
    padding: '0',
    display: 'flex',
    alignItems: 'center',
  },
  submitBtn: {
    width: '100%',
    padding: '12px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '8px',
    transition: 'background 0.2s',
  },
  footer: {
    textAlign: 'center',
    marginTop: '24px',
    fontSize: '14px',
    color: '#6b7280',
  },
  footerLink: {
    color: '#4f46e5',
    fontWeight: '500',
    textDecoration: 'none',
  },
}

export default LoginPage