import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import instance from '../api/axios'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiBriefcase, FiUsers, FiEye, FiTrash2, FiPlus, FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi'

const EmployerDashboard = () => {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [applicants, setApplicants] = useState([])
  const [appLoading, setAppLoading] = useState(false)
  const [stats, setStats] = useState({ totalJobs: 0, openJobs: 0 })

  useEffect(() => { fetchMyJobs() }, [])

  const fetchMyJobs = async () => {
    try {
      setLoading(true)
      const { data } = await instance.get('/jobs/myjobs')
      setJobs(data.jobs)
      setStats({
        totalJobs: data.jobs.length,
        openJobs: data.jobs.filter(j => j.status === 'open').length,
      })
    } catch (error) {
      toast.error('Failed to fetch your jobs')
    } finally {
      setLoading(false)
    }
  }

  const fetchApplicants = async (jobId) => {
    try {
      setAppLoading(true)
      setSelected(jobId)
      const { data } = await instance.get(`/applications/job/${jobId}`)
      setApplicants(data.applications)
    } catch (error) {
      toast.error('Failed to fetch applicants')
    } finally {
      setAppLoading(false)
    }
  }

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job?')) return
    try {
      await instance.delete(`/jobs/${jobId}`)
      toast.success('Job deleted')
      fetchMyJobs()
      if (selected === jobId) { setSelected(null); setApplicants([]) }
    } catch (error) {
      toast.error('Failed to delete job')
    }
  }

  const handleToggleStatus = async (job) => {
    const newStatus = job.status === 'open' ? 'closed' : 'open'
    try {
      await instance.put(`/jobs/${job._id}`, { status: newStatus })
      toast.success('Job status updated')
      fetchMyJobs()
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const handleUpdateStatus = async (appId, status) => {
    try {
      await instance.patch(`/applications/${appId}/status`, { status })
      toast.success('Status updated')
      fetchApplicants(selected)
    } catch (error) {
      toast.error('Failed to update')
    }
  }

  const getStatusBadge = (status) => {
    const map = { pending: 'badge-yellow', reviewing: 'badge-blue', accepted: 'badge-green', rejected: 'badge-red' }
    return map[status] || 'badge-gray'
  }

  const formatDate = (date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  const selectedJob = jobs.find(j => j._id === selected)

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', background: '#f0f2f5', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 20px' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: '700', color: '#111', marginBottom: '4px' }}>Employer Dashboard</h1>
            <p style={{ fontSize: '14px', color: '#6b7280' }}>Welcome back, {user?.name}</p>
          </div>
          <Link to='/post-job' style={{ display: 'flex', alignItems: 'center', padding: '10px 22px', background: '#4f46e5', color: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: '500', textDecoration: 'none' }}>
            <FiPlus size={16} />
            <span style={{ marginLeft: 6 }}>Post New Job</span>
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '28px' }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '18px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiBriefcase size={20} color='#4f46e5' />
            </div>
            <div>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#111', lineHeight: 1, marginBottom: '4px' }}>{stats.totalJobs}</p>
              <p style={{ fontSize: '12px', color: '#6b7280' }}>Total Jobs</p>
            </div>
          </div>
          <div style={{ background: 'white', borderRadius: '12px', padding: '18px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiCheckCircle size={20} color='#16a34a' />
            </div>
            <div>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#111', lineHeight: 1, marginBottom: '4px' }}>{stats.openJobs}</p>
              <p style={{ fontSize: '12px', color: '#6b7280' }}>Open Jobs</p>
            </div>
          </div>
          <div style={{ background: 'white', borderRadius: '12px', padding: '18px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#fef9c3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiUsers size={20} color='#ca8a04' />
            </div>
            <div>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#111', lineHeight: 1, marginBottom: '4px' }}>{applicants.length}</p>
              <p style={{ fontSize: '12px', color: '#6b7280' }}>Applicants Shown</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>

          <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#111', marginBottom: '18px' }}>Your Job Postings</h2>
            {loading ? (
              <div className='spinner'></div>
            ) : jobs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <FiBriefcase size={40} color='#d1d5db' />
                <p style={{ fontSize: '15px', color: '#6b7280', margin: '10px 0' }}>No jobs posted yet</p>
                <Link to='/post-job' style={{ padding: '8px 20px', background: '#4f46e5', color: 'white', borderRadius: '8px', fontSize: '13px', textDecoration: 'none' }}>Post your first job</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {jobs.map((job) => (
                  <div key={job._id} style={{ borderRadius: '10px', padding: '14px', border: selected === job._id ? '2px solid #4f46e5' : '1px solid #f3f4f6' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', gap: '10px' }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#111', marginBottom: '3px' }}>{job.title}</h3>
                        <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '2px' }}>{job.location} • {job.jobType}</p>
                        <p style={{ fontSize: '12px', color: '#9ca3af' }}>Posted {formatDate(job.createdAt)}</p>
                      </div>
                      <span className={job.status === 'open' ? 'badge badge-green' : 'badge badge-red'}>{job.status}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => fetchApplicants(job._id)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' }}>
                        <FiUsers size={14} /><span>Applicants</span>
                      </button>
                      <button onClick={() => handleToggleStatus(job)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '6px', fontSize: '13px', cursor: 'pointer', color: job.status === 'open' ? '#ef4444' : '#16a34a' }}>
                        {job.status === 'open' ? <FiXCircle size={14} /> : <FiCheckCircle size={14} />}
                        <span>{job.status === 'open' ? 'Close' : 'Reopen'}</span>
                      </button>
                      <button onClick={() => handleDeleteJob(job._id)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '6px', fontSize: '13px', cursor: 'pointer', color: '#ef4444' }}>
                        <FiTrash2 size={14} /><span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', minHeight: '400px' }}>
            {!selected ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '14px' }}>
                <FiEye size={40} color='#d1d5db' />
                <p style={{ fontSize: '14px', color: '#9ca3af', textAlign: 'center', maxWidth: '240px' }}>Click Applicants on any job to view applications</p>
              </div>
            ) : (
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#111', marginBottom: '18px' }}>Applicants for {selectedJob?.title}</h2>
                {appLoading ? (
                  <div className='spinner'></div>
                ) : applicants.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <FiUsers size={40} color='#d1d5db' />
                    <p style={{ fontSize: '15px', color: '#6b7280', marginTop: '10px' }}>No applicants yet</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {applicants.map((app) => (
                      <div key={app._id} style={{ border: '1px solid #f3f4f6', borderRadius: '10px', padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#eef2ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '700', flexShrink: 0 }}>
                            {app.applicant?.name?.charAt(0).toUpperCase()}
                          </div>
                          <div style={{ flex: 1 }}>
                            <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#111', marginBottom: '2px' }}>{app.applicant?.name}</h4>
                            <p style={{ fontSize: '12px', color: '#6b7280' }}>{app.applicant?.email}</p>
                          </div>
                          <span className={'badge ' + getStatusBadge(app.status)}>{app.status}</span>
                        </div>
                        {app.coverLetter && (
                          <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '12px', marginBottom: '10px' }}>
                            <p style={{ fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '6px' }}>Cover Letter</p>
                            <p style={{ fontSize: '13px', color: '#374151', lineHeight: '1.6' }}>{app.coverLetter}</p>
                          </div>
                        )}
                        {app.applicant?.resumeUrl && (
                          <a href={app.applicant.resumeUrl} target='_blank' rel='noreferrer' style={{ display: 'inline-block', fontSize: '13px', color: '#4f46e5', fontWeight: '500', marginBottom: '8px', textDecoration: 'underline' }}>View Resume</a>
                        )}
                        <p style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#9ca3af', marginBottom: '12px' }}>
                          <FiClock size={12} /> Applied {formatDate(app.createdAt)}
                        </p>
                        <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: '12px' }}>
                          <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>Update status:</p>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {['reviewing', 'accepted', 'rejected'].map((s) => (
                              <button key={s} onClick={() => handleUpdateStatus(app._id, s)} disabled={app.status === s}
                                style={{ padding: '5px 14px', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', opacity: app.status === s ? 0.5 : 1, background: s === 'accepted' ? '#dcfce7' : s === 'rejected' ? '#fee2e2' : '#dbeafe', color: s === 'accepted' ? '#16a34a' : s === 'rejected' ? '#dc2626' : '#1d4ed8' }}>
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

export default EmployerDashboard