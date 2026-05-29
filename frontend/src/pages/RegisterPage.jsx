import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  FiBriefcase, FiMail, FiLock, FiUser,
  FiEye, FiEyeOff
} from 'react-icons/fi'

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name:     '',
    email:    '',
    password: '',
    confirm:  '',
    role:     'seeker',
  })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)

  const { register } = useAuth()
  const navigate     = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const { name, email, password, confirm, role } = formData

    if (!name || !email || !password || !confirm) {
      toast.error('Please fill in all fields')
      return
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    if (password !== confirm) {
      toast.error('Passwords do not match')
      return
    }

    try {
      setLoading(true)
      const user = await register(name, email, password, role)
      toast.success(`Account created! Welcome, ${user.name}!`)

      if (user.role === 'employer') {
        navigate('/dashboard/employer')
      } else {
        navigate('/dashboard/seeker')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed')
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
          <h1 style={styles.title}>Create an account</h1>
          <p style={styles.subtitle}>Join Job Portal today — it's free</p>
        </div>

        {/* Role selector */}
        <div style={styles.roleRow}>
          <button
            type='button'
            onClick={() => setFormData({ ...formData, role: 'seeker' })}
            style={{
              ...styles.roleBtn,
              ...(formData.role === 'seeker' ? styles.roleBtnActive : {}),
            }}
          >
            👤 Job Seeker
          </button>
          <button
            type='button'
            onClick={() => setFormData({ ...formData, role: 'employer' })}
            style={{
              ...styles.roleBtn,
              ...(formData.role === 'employer' ? styles.roleBtnActive : {}),
            }}
          >
            🏢 Employer
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>

          <div className='form-group'>
            <label>Full name</label>
            <div style={styles.inputWrapper}>
              <FiUser style={styles.inputIcon} size={16} />
              <input
                type='text'
                name='name'
                placeholder='Aarav Sharma'
                value={formData.name}
                onChange={handleChange}
                style={styles.inputWithIcon}
              />
            </div>
          </div>

          <div className='form-group'>
            <label>Email address</label>
            <div style={styles.inputWrapper}>
              <FiMail style={styles.inputIcon} size={16} />
              <input
                type='email'
                name='email'
                placeholder='you@example.com'
                value={formData.email}
                onChange={handleChange}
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
                name='password'
                placeholder='Min 6 characters'
                value={formData.password}
                onChange={handleChange}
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

          <div className='form-group'>
            <label>Confirm password</label>
            <div style={styles.inputWrapper}>
              <FiLock style={styles.inputIcon} size={16} />
              <input
                type={showPass ? 'text' : 'password'}
                name='confirm'
                placeholder='Re-enter your password'
                value={formData.confirm}
                onChange={handleChange}
                style={styles.inputWithIcon}
              />
            </div>
          </div>

          {/* Password strength indicator */}
          {formData.password.length > 0 && (
            <div style={styles.strengthRow}>
              <div style={styles.strengthBar}>
                <div style={{
                  ...styles.strengthFill,
                  width: formData.password.length >= 10 ? '100%'
                       : formData.password.length >= 6  ? '60%'
                       : '30%',
                  background: formData.password.length >= 10 ? '#10b981'
                            : formData.password.length >= 6  ? '#f59e0b'
                            : '#ef4444',
                }}/>
              </div>
              <span style={styles.strengthLabel}>
                {formData.password.length >= 10 ? 'Strong'
               : formData.password.length >= 6  ? 'Medium'
               : 'Weak'}
              </span>
            </div>
          )}

          <button
            type='submit'
            style={{
              ...styles.submitBtn,
              opacity: loading ? 0.7 : 1,
            }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

        </form>

        {/* Footer */}
        <p style={styles.footer}>
          Already have an account?{' '}
          <Link to='/login' style={styles.footerLink}>
            Login here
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
    marginBottom: '24px',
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
  roleRow: {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px',
  },
  roleBtn: {
    flex: 1,
    padding: '12px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    background: 'white',
    fontSize: '14px',
    fontWeight: '500',
    color: '#374151',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  roleBtnActive: {
    border: '2px solid #4f46e5',
    background: '#eef2ff',
    color: '#4f46e5',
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
  strengthRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px',
    marginTop: '-8px',
  },
  strengthBar: {
    flex: 1,
    height: '4px',
    background: '#e5e7eb',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.3s, background 0.3s',
  },
  strengthLabel: {
    fontSize: '12px',
    fontWeight: '500',
    color: '#6b7280',
    minWidth: '40px',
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

export default RegisterPage