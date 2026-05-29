import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import instance from '../api/axios'
import toast from 'react-hot-toast'
import { FiBriefcase } from 'react-icons/fi'

const PostJobPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title:        '',
    description:  '',
    company:      '',
    location:     '',
    jobType:      'full-time',
    experience:   'fresher',
    openings:     1,
    deadline:     '',
    salaryMin:    '',
    salaryMax:    '',
    skillsInput:  '',
    skillsRequired: [],
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleAddSkill = () => {
    const skill = formData.skillsInput.trim()
    if (!skill) return
    if (formData.skillsRequired.includes(skill)) {
      toast.error('Skill already added')
      return
    }
    setFormData({
      ...formData,
      skillsRequired: [...formData.skillsRequired, skill],
      skillsInput: '',
    })
  }

  const handleRemoveSkill = (skill) => {
    setFormData({
      ...formData,
      skillsRequired: formData.skillsRequired.filter(s => s !== skill),
    })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddSkill()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.description ||
        !formData.company || !formData.location || !formData.deadline) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      setLoading(true)
      await instance.post('/jobs', {
        title:          formData.title,
        description:    formData.description,
        company:        formData.company,
        location:       formData.location,
        jobType:        formData.jobType,
        experience:     formData.experience,
        openings:       Number(formData.openings),
        deadline:       formData.deadline,
        salary: {
          min: Number(formData.salaryMin) || 0,
          max: Number(formData.salaryMax) || 0,
        },
        skillsRequired: formData.skillsRequired,
      })
      toast.success('Job posted successfully!')
      navigate('/dashboard/employer')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post job')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <div style={styles.header}>
          <div style={styles.headerIcon}>
            <FiBriefcase size={24} color='#4f46e5' />
          </div>
          <div>
            <h1 style={styles.title}>Post a New Job</h1>
            <p style={styles.subtitle}>
              Fill in the details below to find the right candidate
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>Basic Information</h2>

            <div style={styles.grid2}>
              <div className='form-group'>
                <label>Job Title *</label>
                <input
                  type='text'
                  name='title'
                  placeholder='e.g. React Developer'
                  value={formData.title}
                  onChange={handleChange}
                />
              </div>
              <div className='form-group'>
                <label>Company Name *</label>
                <input
                  type='text'
                  name='company'
                  placeholder='e.g. Tech Corp'
                  value={formData.company}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className='form-group'>
              <label>Job Description *</label>
              <textarea
                name='description'
                rows={5}
                placeholder='Describe the role, responsibilities and requirements...'
                value={formData.description}
                onChange={handleChange}
                style={styles.textarea}
              />
            </div>

            <div style={styles.grid2}>
              <div className='form-group'>
                <label>Location *</label>
                <input
                  type='text'
                  name='location'
                  placeholder='e.g. Bangalore'
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>
              <div className='form-group'>
                <label>Application Deadline *</label>
                <input
                  type='date'
                  name='deadline'
                  value={formData.deadline}
                  onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
          </div>

          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>Job Details</h2>

            <div style={styles.grid3}>
              <div className='form-group'>
                <label>Job Type</label>
                <select
                  name='jobType'
                  value={formData.jobType}
                  onChange={handleChange}
                >
                  <option value='full-time'>Full Time</option>
                  <option value='part-time'>Part Time</option>
                  <option value='internship'>Internship</option>
                  <option value='freelance'>Freelance</option>
                </select>
              </div>
              <div className='form-group'>
                <label>Experience Level</label>
                <select
                  name='experience'
                  value={formData.experience}
                  onChange={handleChange}
                >
                  <option value='fresher'>Fresher</option>
                  <option value='1-2 years'>1-2 Years</option>
                  <option value='2-5 years'>2-5 Years</option>
                  <option value='5+ years'>5+ Years</option>
                </select>
              </div>
              <div className='form-group'>
                <label>Number of Openings</label>
                <input
                  type='number'
                  name='openings'
                  min='1'
                  value={formData.openings}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={styles.grid2}>
              <div className='form-group'>
                <label>Minimum Salary (per month)</label>
                <input
                  type='number'
                  name='salaryMin'
                  placeholder='e.g. 30000'
                  value={formData.salaryMin}
                  onChange={handleChange}
                />
              </div>
              <div className='form-group'>
                <label>Maximum Salary (per month)</label>
                <input
                  type='number'
                  name='salaryMax'
                  placeholder='e.g. 60000'
                  value={formData.salaryMax}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>Skills Required</h2>

            <div style={styles.skillInputRow}>
              <input
                type='text'
                name='skillsInput'
                placeholder='Type a skill and press Enter or Add'
                value={formData.skillsInput}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                style={styles.skillInput}
              />
              <button
                type='button'
                onClick={handleAddSkill}
                style={styles.addSkillBtn}
              >
                Add
              </button>
            </div>

            {formData.skillsRequired.length > 0 && (
              <div style={styles.skillTags}>
                {formData.skillsRequired.map((skill, i) => (
                  <span key={i} style={styles.skillTag}>
                    {skill}
                    <button
                      type='button'
                      onClick={() => handleRemoveSkill(skill)}
                      style={styles.removeSkillBtn}
                    >
                      x
                    </button>
                  </span>
                ))}
              </div>
            )}

            {formData.skillsRequired.length === 0 && (
              <p style={styles.skillHint}>
                No skills added yet. Add skills to help candidates find your job.
              </p>
            )}
          </div>

          <div style={styles.formFooter}>
            <button
              type='button'
              onClick={() => navigate('/dashboard/employer')}
              style={styles.cancelBtn}
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={loading}
              style={{
                ...styles.submitBtn,
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Posting...' : 'Post Job'}
            </button>
          </div>

        </form>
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
    maxWidth: '800px',
    margin: '0 auto',
    padding: '36px 20px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '28px',
  },
  headerIcon: {
    width: '52px',
    height: '52px',
    borderRadius: '12px',
    background: '#eef2ff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  title: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#111',
    marginBottom: '4px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#6b7280',
  },
  card: {
    background: 'white',
    borderRadius: '14px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
    marginBottom: '20px',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#111',
    marginBottom: '20px',
    paddingBottom: '12px',
    borderBottom: '1px solid #f3f4f6',
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  grid3: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '16px',
  },
  textarea: {
    width: '100%',
    padding: '10px 14px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    resize: 'vertical',
    fontFamily: 'inherit',
    outline: 'none',
  },
  skillInputRow: {
    display: 'flex',
    gap: '10px',
    marginBottom: '14px',
  },
  skillInput: {
    flex: 1,
    padding: '10px 14px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
  },
  addSkillBtn: {
    padding: '10px 22px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  skillTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  skillTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#eef2ff',
    color: '#4f46e5',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
  },
  removeSkillBtn: {
    background: 'transparent',
    border: 'none',
    color: '#4f46e5',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '700',
    padding: '0',
    lineHeight: 1,
  },
  skillHint: {
    fontSize: '13px',
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  formFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '8px',
  },
  cancelBtn: {
    padding: '11px 28px',
    background: 'white',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  submitBtn: {
    padding: '11px 36px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

export default PostJobPage