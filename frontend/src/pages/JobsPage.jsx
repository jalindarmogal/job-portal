 
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import instance from '../api/axios'
import toast from 'react-hot-toast'
import {
  FiSearch, FiMapPin, FiBriefcase,
  FiClock, FiDollarSign, FiFilter
} from 'react-icons/fi'

const JobsPage = () => {
  const [jobs, setJobs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [filters, setFilters]   = useState({
    keyword:    '',
    location:   '',
    jobType:    '',
    experience: '',
  })
  const [showFilters, setShowFilters] = useState(false)

  const fetchJobs = async (params = {}) => {
    try {
      setLoading(true)
      const query = new URLSearchParams(params).toString()
      const { data } = await instance.get(`/jobs?${query}`)
      setJobs(data.jobs)
    } catch (error) {
      toast.error('Failed to fetch jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchJobs(filters)
  }

  const handleReset = () => {
    const empty = { keyword: '', location: '', jobType: '', experience: '' }
    setFilters(empty)
    fetchJobs(empty)
  }

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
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

  const getExperienceBadge = (exp) => {
    const map = {
      'fresher':   'badge-green',
      '1-2 years': 'badge-blue',
      '2-5 years': 'badge-yellow',
      '5+ years':  'badge-red',
    }
    return map[exp] || 'badge-gray'
  }

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) return 'Not disclosed'
    if (salary.min && salary.max) {
      return `₹${(salary.min/1000).toFixed(0)}k – ₹${(salary.max/1000).toFixed(0)}k/mo`
    }
    return `₹${(salary.min/1000).toFixed(0)}k/mo`
  }

  const formatDate = (date) => {
    const d    = new Date(date)
    const now  = new Date()
    const diff = Math.floor((now - d) / (1000 * 60 * 60 * 24))
    if (diff === 0) return 'Today'
    if (diff === 1) return 'Yesterday'
    if (diff < 7)  return `${diff} days ago`
    return d.toLocaleDateString('en-IN', { day:'numeric', month:'short' })
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Page header */}
        <div style={styles.header}>
          <h1 className='page-title'>Find your dream job</h1>
          <p className='page-subtitle'>
            {jobs.length} jobs available right now
          </p>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <div style={styles.searchRow}>

            <div style={styles.searchInput}>
              <FiSearch style={styles.searchIcon} size={18} />
              <input
                type='text'
                name='keyword'
                placeholder='Job title, company or keyword...'
                value={filters.keyword}
                onChange={handleChange}
                style={styles.searchField}
              />
            </div>

            <div style={styles.searchInput}>
              <FiMapPin style={styles.searchIcon} size={18} />
              <input
                type='text'
                name='location'
                placeholder='City or location...'
                value={filters.location}
                onChange={handleChange}
                style={styles.searchField}
              />
            </div>

            <button type='submit' style={styles.searchBtn}>
              Search
            </button>

            <button
              type='button'
              onClick={() => setShowFilters(!showFilters)}
              style={styles.filterBtn}
            >
              <FiFilter size={16} />
              <span style={{ marginLeft: 6 }}>Filters</span>
            </button>

          </div>

          {/* Extra filters */}
          {showFilters && (
            <div style={styles.filterRow}>
              <select
                name='jobType'
                value={filters.jobType}
                onChange={handleChange}
                style={styles.select}
              >
                <option value=''>All job types</option>
                <option value='full-time'>Full Time</option>
                <option value='part-time'>Part Time</option>
                <option value='internship'>Internship</option>
                <option value='freelance'>Freelance</option>
              </select>

              <select
                name='experience'
                value={filters.experience}
                onChange={handleChange}
                style={styles.select}
              >
                <option value=''>All experience levels</option>
                <option value='fresher'>Fresher</option>
                <option value='1-2 years'>1-2 Years</option>
                <option value='2-5 years'>2-5 Years</option>
                <option value='5+ years'>5+ Years</option>
              </select>

              <button
                type='button'
                onClick={handleReset}
                style={styles.resetBtn}
              >
                Reset filters
              </button>
            </div>
          )}
        </form>

        {/* Jobs list */}
        {loading ? (
          <div className='spinner'></div>
        ) : jobs.length === 0 ? (
          <div style={styles.empty}>
            <FiBriefcase size={48} color='#d1d5db' />
            <h3 style={styles.emptyTitle}>No jobs found</h3>
            <p style={styles.emptyText}>
              Try adjusting your search or filters
            </p>
            <button onClick={handleReset} style={styles.resetBtn}>
              Clear filters
            </button>
          </div>
        ) : (
          <div style={styles.jobGrid}>
            {jobs.map((job) => (
              <div key={job._id} style={styles.jobCard}>

                {/* Card top */}
                <div style={styles.cardTop}>
                  <div style={styles.companyInitial}>
                    {job.company.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 style={styles.jobTitle}>{job.title}</h3>
                    <p style={styles.companyName}>{job.company}</p>
                  </div>
                </div>

                {/* Badges */}
                <div style={styles.badgeRow}>
                  <span className={`badge ${getJobTypeBadge(job.jobType)}`}>
                    {job.jobType}
                  </span>
                  <span className={`badge ${getExperienceBadge(job.experience)}`}>
                    {job.experience}
                  </span>
                </div>

                {/* Details */}
                <div style={styles.detailRow}>
                  <span style={styles.detail}>
                    <FiMapPin size={13} />
                    {job.location}
                  </span>
                  <span style={styles.detail}>
                    <FiDollarSign size={13} />
                    {formatSalary(job.salary)}
                  </span>
                </div>

                {/* Skills */}
                {job.skillsRequired?.length > 0 && (
                  <div style={styles.skillRow}>
                    {job.skillsRequired.slice(0, 3).map((skill, i) => (
                      <span key={i} style={styles.skill}>{skill}</span>
                    ))}
                    {job.skillsRequired.length > 3 && (
                      <span style={styles.skill}>
                        +{job.skillsRequired.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {/* Card footer */}
                <div style={styles.cardFooter}>
                  <span style={styles.postedTime}>
                    <FiClock size={13} />
                    {formatDate(job.createdAt)}
                  </span>
                  <Link
                    to={`/jobs/${job._id}`}
                    style={styles.viewBtn}
                  >
                    View Job
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}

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
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  header: {
    marginBottom: '28px',
  },
  searchForm: {
    background: 'white',
    borderRadius: '16px',
    padding: '20px',
    marginBottom: '28px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  },
  searchRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  searchInput: {
    flex: 1,
    minWidth: '200px',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    color: '#9ca3af',
  },
  searchField: {
    width: '100%',
    padding: '10px 14px 10px 40px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
  },
  searchBtn: {
    padding: '10px 28px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  filterBtn: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 18px',
    background: 'white',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  filterRow: {
    display: 'flex',
    gap: '12px',
    marginTop: '14px',
    flexWrap: 'wrap',
  },
  select: {
    padding: '10px 14px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    color: '#374151',
    background: 'white',
    cursor: 'pointer',
    outline: 'none',
    minWidth: '180px',
  },
  resetBtn: {
    padding: '10px 18px',
    background: '#fee2e2',
    color: '#ef4444',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  jobGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '20px',
  },
  jobCard: {
    background: 'white',
    borderRadius: '14px',
    padding: '22px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    border: '1px solid #f3f4f6',
  },
  cardTop: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '14px',
  },
  companyInitial: {
    width: '46px',
    height: '46px',
    borderRadius: '10px',
    background: '#eef2ff',
    color: '#4f46e5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    fontWeight: '700',
    flexShrink: 0,
  },
  jobTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#111',
    marginBottom: '2px',
  },
  companyName: {
    fontSize: '13px',
    color: '#6b7280',
  },
  badgeRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '14px',
    flexWrap: 'wrap',
  },
  detailRow: {
    display: 'flex',
    gap: '16px',
    marginBottom: '14px',
    flexWrap: 'wrap',
  },
  detail: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '13px',
    color: '#6b7280',
  },
  skillRow: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    marginBottom: '16px',
  },
  skill: {
    background: '#f3f4f6',
    color: '#374151',
    padding: '3px 10px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '500',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid #f3f4f6',
    paddingTop: '14px',
    marginTop: '4px',
  },
  postedTime: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '12px',
    color: '#9ca3af',
  },
  viewBtn: {
    padding: '7px 18px',
    background: '#4f46e5',
    color: 'white',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    textDecoration: 'none',
  },
  empty: {
    textAlign: 'center',
    padding: '80px 20px',
  },
  emptyTitle: {
    fontSize: '20px',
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
}

export default JobsPage