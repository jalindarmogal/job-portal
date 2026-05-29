import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import instance from '../api/axios'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  FiBriefcase, FiClock, FiCheckCircle,
  FiXCircle, FiEye, FiTrash2, FiUser
} from 'react-icons/fi'

const SeekerDashboard = () => {
  const { user }                        = useAuth()
  const navigate                        = useNavigate()
  const [applications, setApplications] = useState([])
  const [loading, setLoading]           = useState(true)
  const [stats, setStats]               = useState({
    total: 0, pending: 0, accepted: 0, rejected: 0
  })

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      setLoading(true)
      const { data } = await instance.get('/applications/my')
      setApplications(data.applications)
      calculateStats(data.applications)
    } catch (error) {
      toast.error('Failed to fetch applications')
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (apps) => {
    setStats({
      total:    apps.length,
      pending:  apps.filter(a => a.status === 'pending' || a.status === 'reviewing').length,
      accepted: apps.filter(a => a.status === 'accepted').length,
      rejected: apps.filter(a => a.status === 'rejected').length,
    })
  }

  const handleWithdraw = async (applicationId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return
    try {
      await instance.delete(`/applications/${applicationId}/withdraw`)
      toast.success('Application withdrawn')
      fetchApplications()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to withdraw')
    }
  }

  const getStatusBadge = (status) => {
    const map = {
      pending:   { class: 'badge-yellow', label: 'Pending',   icon: <FiClock size={11}/> },
      reviewing: { class: 'badge-blue',   label: 'Reviewing', icon: <FiEye size={11}/> },
      accepted:  { class: 'badge-green',  label: 'Accepted',  icon: <FiCheckCircle size={11}/> },
      rejected:  { class: 'badge-red',    label: 'Rejected',  icon: <FiXCircle size={11}/> },
    }
    return map[status] || { class: 'badge-gray', label: status, icon: null }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    })
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Welcome header */}
        <div style={styles.header}>
          <div style={styles.welcomeLeft}>
            <div style={styles.avatar}>
              <FiUser size={24} color='#4f46e5' />
            </div>
            <div>
              <h1 style={styles.welcomeTitle}>
                Welcome back, {user?.name}!
              </h1>
              <p style={styles.welcomeSub}>
                Track and manage your job applications
              </p>
            </div>
          </div>
          <Link to='/jobs' style={styles.browseBtn}>
            Browse Jobs
          </Link>
        </div>

        {/* Stats cards */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: '#eef2ff' }}>
              <FiBriefcase size={20} color='#4f46e5' />
            </div>
            <div>
              <p style={styles.statNum}>{stats.total}</p>
              <p style={styles.statLabel}>Total Applied</p>
            </div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: '#fef9c3' }}>
              <FiClock size={20} color='#ca8a04' />
            </div>
            <div>
              <p style={styles.statNum}>{stats.pending}</p>
              <p style={styles.statLabel}>In Progress</p>
            </div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: '#dcfce7' }}>
              <FiCheckCircle size={20} color='#16a34a' />
            </div>
            <div>
              <p style={styles.statNum}>{stats.accepted}</p>
              <p style={styles.statLabel}>Accepted</p>
            </div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: '#fee2e2' }}>
              <FiXCircle size={20} color='#dc2626' />
            </div>
            <div>
              <p style={styles.statNum}>{stats.rejected}</p>
              <p style={styles.statLabel}>Rejected</p>
            </div>
          </div>
        </div>

        {/* Applications list */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>My Applications</h2>

          {loading ? (
            <div className='spinner'></div>
          ) : applications.length === 0 ? (
            <div style={styles.empty}>
              <FiBriefcase size={48} color='#d1d5db' />
              <h3 style={styles.emptyTitle}>No applications yet</h3>
              <p style={styles.emptyText}>
                Start applying to jobs and track them here
              </p>
              <Link to='/jobs' style={styles.emptyBtn}>
                Browse Jobs
              </Link>
            </div>
          ) : (
            <div style={styles.appList}>
              {applications.map((app) => {
                const badge = getStatusBadge(app.status)
                return (
                  <div key={app._id} style={styles.appCard}>

                    {/* Left */}
                    <div style={styles.appLeft}>
                      <div style={styles.companyInitial}>
                        {app.job?.company?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <div>
                        <h3 style={styles.appTitle}>
                          {app.job?.title || 'Job no longer available'}
                        </h3>
                        <p style={styles.appCompany}>
                          {app.job?.company} • {app.job?.location}
                        </p>
                        <div style={styles.appMeta}>
                          <span style={styles.metaText}>
                            <FiClock size={12} />
                            Applied {formatDate(app.appliedAt || app.createdAt)}
                          </span>
                          {app.job?.salary && (
                            <span style={styles.metaText}>
                              ₹{(app.job.salary.min/1000).toFixed(0)}k –
                              ₹{(app.job.salary.max/1000).toFixed(0)}k/mo
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right */}
                    <div style={styles.appRight}>
                      <span
                        className={`badge ${badge.class}`}
                        style={styles.statusBadge}
                      >
                        {badge.icon}
                        <span style={{ marginLeft: 4 }}>{badge.label}</span>
                      </span>

                      <div style={styles.appActions}>
                        {app.job?._id && (
                          <Link
                            to={`/jobs/${app.job._id}`}
                            style={styles.viewBtn}
                          >
                            <FiEye size={14} />
                          </Link>
                        )}
                        {app.status !== 'accepted' && (
                          <button
                            onClick={() => handleWithdraw(app._id)}
                            style={styles.withdrawBtn}
                            title='Withdraw application'
                          >
                            <FiTrash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div style={styles.quickLinks}>
          <Link to='/profile' style={styles.quickLink}>
            <FiUser size={18} color='#4f46e5' />
            <span>Update Profile</span>
          </Link>
          <Link to='/jobs' style={styles.quickLink}>
            <FiBriefcase size={18} color='#4f46e5' />
            <span>Browse All Jobs</span>
          </Link>
        </div>

      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: 'calc(100vh - 64px)',
    background: '#f0f2f5',
    paddingBottom: '60px',
  },
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '36px 20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  welcomeLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  avatar: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    background: '#eef2ff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  welcomeTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#111',
    marginBottom: '4px',
  },
  welcomeSub: {
    fontSize: '14px',
    color: '#6b7280',
  },
  browseBtn: {
    padding: '10px 22px',
    background: '#4f46e5',
    color: 'white',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    textDecoration: 'none',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '16px',
    marginBottom: '28px',
  },
  statCard: {
    background: 'white',
    borderRadius: '12px',
    padding: '18px',
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
  },
  statIcon: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  statNum: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#111',
    lineHeight: 1,
    marginBottom: '4px',
  },
  statLabel: {
    fontSize: '12px',
    color: '#6b7280',
    fontWeight: '500',
  },
  section: {
    background: 'white',
    borderRadius: '14px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
    marginBottom: '20px',
  },
  sectionTitle: {
    fontSize: '17px',
    fontWeight: '700',
    color: '#111',
    marginBottom: '20px',
  },
  appList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  appCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    border: '1px solid #f3f4f6',
    borderRadius: '10px',
    gap: '12px',
    flexWrap: 'wrap',
    transition: 'border-color 0.2s',
  },
  appLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    flex: 1,
  },
  companyInitial: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    background: '#eef2ff',
    color: '#4f46e5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: '700',
    flexShrink: 0,
  },
  appTitle: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#111',
    marginBottom: '3px',
  },
  appCompany: {
    fontSize: '13px',
    color: '#6b7280',
    marginBottom: '6px',
  },
  appMeta: {
    display: 'flex',
    gap: '14px',
    flexWrap: 'wrap',
  },
  metaText: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '12px',
    color: '#9ca3af',
  },
  appRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexShrink: 0,
  },
  statusBadge: {
    display: 'flex',
    alignItems: 'center',
  },
  appActions: {
    display: 'flex',
    gap: '8px',
  },
  viewBtn: {
    width: '32px',
    height: '32px',
    background: '#eef2ff',
    color: '#4f46e5',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textDecoration: 'none',
  },
  withdrawBtn: {
    width: '32px',
    height: '32px',
    background: '#fee2e2',
    color: '#ef4444',
    border: 'none',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
  },
  emptyTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#374151',
    marginTop: '16px',
    marginBottom: '8px',
  },
  emptyText: {
    fontSize: '14px',
    color: '#9ca3af',
    marginBottom: '20px',
  },
  emptyBtn: {
    display: 'inline-block',
    padding: '10px 24px',
    background: '#4f46e5',
    color: 'white',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    textDecoration: 'none',
  },
  quickLinks: {
    display: 'flex',
    gap: '14px',
    flexWrap: 'wrap',
  },
  quickLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'white',
    padding: '14px 20px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#374151',
    textDecoration: 'none',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
    flex: 1,
    minWidth: '180px',
  },
}

export default SeekerDashboard