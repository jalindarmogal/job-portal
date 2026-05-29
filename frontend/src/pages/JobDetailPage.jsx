import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import instance from '../api/axios'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  FiMapPin, FiBriefcase, FiDollarSign,
  FiClock, FiUsers, FiCalendar, FiArrowLeft
} from 'react-icons/fi'

const JobDetailPage = () => {
  const { id }       = useParams()
  const { user }     = useAuth()
  const navigate     = useNavigate()

  const [job, setJob]               = useState(null)
  const [loading, setLoading]       = useState(true)
  const [applying, setApplying]     = useState(false)
  const [applied, setApplied]       = useState(false)
  const [showModal, setShowModal]   = useState(false)
  const [coverLetter, setCoverLetter] = useState('')

  useEffect(() => {
    fetchJob()
  }, [id])

  const fetchJob = async () => {
    try {
      setLoading(true)
      const { data } = await instance.get(`/jobs/${id}`)
      setJob(data)
    } catch (error) {
      toast.error('Job not found')
      navigate('/jobs')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async () => {
    if (!user) {
      toast.error('Please login to apply')
      navigate('/login')
      return
    }

    if (user.role !== 'seeker') {
      toast.error('Only job seekers can apply')
      return
    }

    setShowModal(true)
  }

  const submitApplication = async () => {
    try {
      setApplying(true)
      await instance.post(`/applications/apply/${id}`, { coverLetter })
      setApplied(true)
      setShowModal(false)
      toast.success('Application submitted successfully!')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply')
    } finally {
      setApplying(false)
    }
  }

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) return 'Not disclosed'
    return `₹${(salary.min/1000).toFixed(0)}k – ₹${(salary.max/1000).toFixed(0)}k/mo`
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric'
    })
  }

  const getJobTypeBadge = (type) => {
    const map = {
      'full-time':  'badge-green',
      'part-time':  'badge-blue',
      'internship': 'badge-yellow',
      'freelance':  'badge-purple',
    }
    return map[type] || 'badge-gray'
  }

  if (loading) return <div className='spinner'></div>
  if (!job)    return null

  const isExpired  = new Date(job.deadline) < new Date()
  const isClosed   = job.status === 'closed'
  const cantApply  = isExpired || isClosed || applied

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Back button */}
        <button
          onClick={() => navigate('/jobs')}
          style={styles.backBtn}
        >
          <FiArrowLeft size={16} />
          <span style={{ marginLeft: 6 }}>Back to Jobs</span>
        </button>

        <div style={styles.layout}>

          {/* Left — main content */}
          <div style={styles.main}>

            {/* Job header */}
            <div style={styles.card}>
              <div style={styles.jobHeader}>
                <div style={styles.companyInitial}>
                  {job.company.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h1 style={styles.jobTitle}>{job.title}</h1>
                  <p style={styles.companyName}>{job.company}</p>
                </div>
              </div>

              <div style={styles.badgeRow}>
                <span className={`badge ${getJobTypeBadge(job.jobType)}`}>
                  {job.jobType}
                </span>
                {isClosed && (
                  <span className='badge badge-red'>Closed</span>
                )}
                {isExpired && !isClosed && (
                  <span className='badge badge-red'>Expired</span>
                )}
              </div>

              <div style={styles.metaGrid}>
                <div style={styles.metaItem}>
                  <FiMapPin size={15} color='#4f46e5' />
                  <div>
                    <p style={styles.metaLabel}>Location</p>
                    <p style={styles.metaValue}>{job.location}</p>
                  </div>
                </div>
                <div style={styles.metaItem}>
                  <FiDollarSign size={15} color='#4f46e5' />
                  <div>
                    <p style={styles.metaLabel}>Salary</p>
                    <p style={styles.metaValue}>{formatSalary(job.salary)}</p>
                  </div>
                </div>
                <div style={styles.metaItem}>
                  <FiBriefcase size={15} color='#4f46e5' />
                  <div>
                    <p style={styles.metaLabel}>Experience</p>
                    <p style={styles.metaValue}>{job.experience}</p>
                  </div>
                </div>
                <div style={styles.metaItem}>
                  <FiUsers size={15} color='#4f46e5' />
                  <div>
                    <p style={styles.metaLabel}>Openings</p>
                    <p style={styles.metaValue}>{job.openings}</p>
                  </div>
                </div>
                <div style={styles.metaItem}>
                  <FiCalendar size={15} color='#4f46e5' />
                  <div>
                    <p style={styles.metaLabel}>Deadline</p>
                    <p style={styles.metaValue}>{formatDate(job.deadline)}</p>
                  </div>
                </div>
                <div style={styles.metaItem}>
                  <FiClock size={15} color='#4f46e5' />
                  <div>
                    <p style={styles.metaLabel}>Posted on</p>
                    <p style={styles.metaValue}>{formatDate(job.createdAt)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div style={styles.card}>
              <h2 style={styles.sectionTitle}>Job Description</h2>
              <p style={styles.description}>{job.description}</p>
            </div>

            {/* Skills */}
            {job.skillsRequired?.length > 0 && (
              <div style={styles.card}>
                <h2 style={styles.sectionTitle}>Skills Required</h2>
                <div style={styles.skillRow}>
                  {job.skillsRequired.map((skill, i) => (
                    <span key={i} style={styles.skill}>{skill}</span>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right — apply sidebar */}
          <div style={styles.sidebar}>
            <div style={styles.card}>
              <h3 style={styles.sidebarTitle}>Ready to apply?</h3>
              <p style={styles.sidebarText}>
                {cantApply
                  ? applied
                    ? 'You have already applied to this job.'
                    : 'This job is no longer accepting applications.'
                  : 'Submit your application now and take the next step in your career.'}
              </p>

              <button
                onClick={handleApply}
                disabled={cantApply}
                style={{
                  ...styles.applyBtn,
                  background: cantApply ? '#d1d5db' : '#4f46e5',
                  cursor: cantApply ? 'not-allowed' : 'pointer',
                }}
              >
                {applied      ? '✓ Applied'
                 : cantApply  ? 'Not Available'
                 : 'Apply Now'}
              </button>

              {!user && (
                <p style={styles.loginHint}>
                  <button
                    onClick={() => navigate('/login')}
                    style={styles.loginLink}
                  >
                    Login
                  </button>
                  {' '}to apply for this job
                </p>
              )}

              {/* Posted by */}
              {job.postedBy && (
                <div style={styles.postedBy}>
                  <p style={styles.postedByLabel}>Posted by</p>
                  <p style={styles.postedByName}>{job.postedBy.name}</p>
                  <p style={styles.postedByEmail}>{job.postedBy.email}</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Apply Modal */}
      {showModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h2 style={styles.modalTitle}>Apply for {job.title}</h2>
            <p style={styles.modalSubtitle}>at {job.company}</p>

            <div className='form-group' style={{ marginTop: 20 }}>
              <label>Cover Letter (optional)</label>
              <textarea
                rows={5}
                placeholder='Tell the employer why you are a great fit for this role...'
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                style={styles.textarea}
              />
            </div>

            <div style={styles.modalButtons}>
              <button
                onClick={() => setShowModal(false)}
                style={styles.cancelBtn}
              >
                Cancel
              </button>
              <button
                onClick={submitApplication}
                disabled={applying}
                style={{
                  ...styles.submitBtn,
                  opacity: applying ? 0.7 : 1,
                }}
              >
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}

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
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '32px 20px',
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    background: 'transparent',
    border: 'none',
    color: '#4f46e5',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    marginBottom: '24px',
    padding: 0,
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 320px',
    gap: '24px',
    alignItems: 'start',
  },
  main: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  sidebar: {
    position: 'sticky',
    top: '84px',
  },
  card: {
    background: 'white',
    borderRadius: '14px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
  },
  jobHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '16px',
  },
  companyInitial: {
    width: '54px',
    height: '54px',
    borderRadius: '12px',
    background: '#eef2ff',
    color: '#4f46e5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    fontWeight: '700',
    flexShrink: 0,
  },
  jobTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#111',
    marginBottom: '4px',
  },
  companyName: {
    fontSize: '15px',
    color: '#6b7280',
  },
  badgeRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '20px',
  },
  metaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    background: '#f9fafb',
    padding: '12px',
    borderRadius: '10px',
  },
  metaLabel: {
    fontSize: '11px',
    color: '#9ca3af',
    fontWeight: '500',
    marginBottom: '2px',
    textTransform: 'uppercase',
  },
  metaValue: {
    fontSize: '14px',
    color: '#111',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: '17px',
    fontWeight: '700',
    color: '#111',
    marginBottom: '14px',
  },
  description: {
    fontSize: '14px',
    color: '#374151',
    lineHeight: '1.8',
    whiteSpace: 'pre-line',
  },
  skillRow: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  skill: {
    background: '#eef2ff',
    color: '#4f46e5',
    padding: '6px 14px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
  },
  sidebarTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#111',
    marginBottom: '10px',
  },
  sidebarText: {
    fontSize: '13px',
    color: '#6b7280',
    lineHeight: '1.6',
    marginBottom: '18px',
  },
  applyBtn: {
    width: '100%',
    padding: '13px',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '600',
    transition: 'background 0.2s',
  },
  loginHint: {
    textAlign: 'center',
    marginTop: '12px',
    fontSize: '13px',
    color: '#6b7280',
  },
  loginLink: {
    background: 'transparent',
    border: 'none',
    color: '#4f46e5',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '13px',
  },
  postedBy: {
    marginTop: '20px',
    paddingTop: '16px',
    borderTop: '1px solid #f3f4f6',
  },
  postedByLabel: {
    fontSize: '11px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    fontWeight: '500',
    marginBottom: '4px',
  },
  postedByName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#111',
  },
  postedByEmail: {
    fontSize: '13px',
    color: '#6b7280',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 200,
    padding: '20px',
  },
  modal: {
    background: 'white',
    borderRadius: '16px',
    padding: '32px',
    width: '100%',
    maxWidth: '500px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#111',
  },
  modalSubtitle: {
    fontSize: '14px',
    color: '#6b7280',
    marginTop: '4px',
  },
  textarea: {
    width: '100%',
    padding: '12px 14px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    resize: 'vertical',
    outline: 'none',
    fontFamily: 'inherit',
  },
  modalButtons: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '20px',
  },
  cancelBtn: {
    padding: '10px 24px',
    background: '#f3f4f6',
    color: '#374151',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  submitBtn: {
    padding: '10px 24px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

export default JobDetailPage