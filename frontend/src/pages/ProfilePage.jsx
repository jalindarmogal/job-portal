import { useState, useEffect } from 'react'
import instance from '../api/axios'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiPhone, FiMapPin, FiUpload, FiEdit, FiSave, FiX } from 'react-icons/fi'

const ProfilePage = () => {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '', location: '', password: '', confirm: '' })

  useEffect(() => { fetchProfile() }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const { data } = await instance.get('/users/profile')
      setProfile(data)
      setFormData({ name: data.name || '', phone: data.phone || '', location: data.location || '', password: '', confirm: '' })
    } catch (error) {
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSave = async () => {
    if (formData.password && formData.password !== formData.confirm) {
      toast.error('Passwords do not match')
      return
    }
    if (formData.password && formData.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    try {
      setSaving(true)
      const payload = { name: formData.name, phone: formData.phone, location: formData.location }
      if (formData.password) payload.password = formData.password
      const { data } = await instance.put('/users/profile', payload)
      setProfile({ ...profile, ...data })
      setEditing(false)
      toast.success('Profile updated successfully!')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.type !== 'application/pdf') { toast.error('Please upload a PDF file only'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('File size must be under 5MB'); return }
    try {
      setUploading(true)
      const form = new FormData()
      form.append('resume', file)
      const { data } = await instance.post('/upload/resume', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      setProfile({ ...profile, resumeUrl: data.resumeUrl })
      toast.success('Resume uploaded successfully!')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handlePictureUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) { toast.error('Please upload JPG or PNG only'); return }
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return }
    try {
      setUploading(true)
      const form = new FormData()
      form.append('profilePicture', file)
      const { data } = await instance.post('/upload/profile-picture', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      setProfile({ ...profile, profilePicture: data.profilePicture })
      toast.success('Profile picture updated!')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  if (loading) return <div className='spinner'></div>
  if (!profile) return null

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', background: '#f0f2f5', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '36px 20px' }}>

        <h1 style={{ fontSize: '22px', fontWeight: '700', color: '#111', marginBottom: '28px' }}>My Profile</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px', alignItems: 'start' }}>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', marginBottom: '12px', border: '3px solid #eef2ff' }}>
                  {profile.profilePicture ? (
                    <img src={profile.profilePicture} alt='profile' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FiUser size={36} color='#4f46e5' />
                    </div>
                  )}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', padding: '6px 14px', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px', fontWeight: '500', color: '#374151', cursor: 'pointer' }}>
                  <FiUpload size={14} />
                  <span style={{ marginLeft: 6 }}>{uploading ? 'Uploading...' : 'Change Photo'}</span>
                  <input type='file' accept='image/jpeg,image/jpg,image/png' onChange={handlePictureUpload} style={{ display: 'none' }} disabled={uploading} />
                </label>
              </div>

              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#111', textAlign: 'center', marginBottom: '4px' }}>{profile.name}</h2>
              <p style={{ fontSize: '13px', color: '#6b7280', textAlign: 'center', marginBottom: '12px' }}>{profile.email}</p>

              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <span style={{ padding: '4px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', background: profile.role === 'employer' ? '#dbeafe' : '#dcfce7', color: profile.role === 'employer' ? '#1d4ed8' : '#166534' }}>
                  {profile.role === 'employer' ? 'Employer' : 'Job Seeker'}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                {profile.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#374151' }}>
                    <FiPhone size={14} color='#6b7280' /><span>{profile.phone}</span>
                  </div>
                )}
                {profile.location && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#374151' }}>
                    <FiMapPin size={14} color='#6b7280' /><span>{profile.location}</span>
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#374151' }}>
                  <FiMail size={14} color='#6b7280' /><span>{profile.email}</span>
                </div>
              </div>

              <p style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center', borderTop: '1px solid #f3f4f6', paddingTop: '14px' }}>
                Member since {new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </p>
            </div>

            {profile.role === 'seeker' && (
              <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#111', marginBottom: '16px' }}>Resume</h3>
                {profile.resumeUrl ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9fafb', borderRadius: '10px', padding: '14px', border: '1px solid #e5e7eb' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700' }}>PDF</div>
                      <div>
                        <p style={{ fontSize: '14px', fontWeight: '600', color: '#111', marginBottom: '2px' }}>My Resume</p>
                        <a href={profile.resumeUrl} target='_blank' rel='noreferrer' style={{ fontSize: '12px', color: '#4f46e5', textDecoration: 'underline' }}>View Resume</a>
                      </div>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', padding: '6px 12px', background: '#eef2ff', color: '#4f46e5', borderRadius: '8px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', border: '1px solid #c7d2fe' }}>
                      <FiUpload size={13} />
                      <span style={{ marginLeft: 4 }}>{uploading ? 'Uploading...' : 'Update'}</span>
                      <input type='file' accept='application/pdf' onChange={handleResumeUpload} style={{ display: 'none' }} disabled={uploading} />
                    </label>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '14px' }}>No resume uploaded yet</p>
                    <label style={{ display: 'inline-flex', alignItems: 'center', padding: '10px 20px', background: '#4f46e5', color: 'white', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                      <FiUpload size={14} />
                      <span style={{ marginLeft: 6 }}>{uploading ? 'Uploading...' : 'Upload Resume PDF'}</span>
                      <input type='file' accept='application/pdf' onChange={handleResumeUpload} style={{ display: 'none' }} disabled={uploading} />
                    </label>
                  </div>
                )}
              </div>
            )}

          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#111' }}>Personal Information</h3>
                {!editing ? (
                  <button onClick={() => setEditing(true)} style={{ display: 'flex', alignItems: 'center', padding: '7px 16px', background: '#eef2ff', color: '#4f46e5', border: '1px solid #c7d2fe', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                    <FiEdit size={14} /><span style={{ marginLeft: 6 }}>Edit</span>
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => setEditing(false)} style={{ display: 'flex', alignItems: 'center', padding: '7px 14px', background: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}>
                      <FiX size={14} /><span style={{ marginLeft: 4 }}>Cancel</span>
                    </button>
                    <button onClick={handleSave} disabled={saving} style={{ display: 'flex', alignItems: 'center', padding: '7px 16px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
                      <FiSave size={14} /><span style={{ marginLeft: 4 }}>{saving ? 'Saving...' : 'Save'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className='form-group'>
                <label>Full Name</label>
                <input type='text' name='name' value={formData.name} onChange={handleChange} disabled={!editing} style={{ opacity: editing ? 1 : 0.7 }} />
              </div>

              <div className='form-group'>
                <label>Email Address</label>
                <input type='email' value={profile.email} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Email cannot be changed</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className='form-group'>
                  <label>Phone Number</label>
                  <input type='text' name='phone' placeholder='Your phone number' value={formData.phone} onChange={handleChange} disabled={!editing} style={{ opacity: editing ? 1 : 0.7 }} />
                </div>
                <div className='form-group'>
                  <label>Location</label>
                  <input type='text' name='location' placeholder='Your city' value={formData.location} onChange={handleChange} disabled={!editing} style={{ opacity: editing ? 1 : 0.7 }} />
                </div>
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#111', marginBottom: '6px' }}>Change Password</h3>
              <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '16px' }}>Leave blank to keep your current password</p>

              <div className='form-group'>
                <label>New Password</label>
                <input type='password' name='password' placeholder='Min 6 characters' value={formData.password} onChange={handleChange} disabled={!editing} style={{ opacity: editing ? 1 : 0.7 }} />
              </div>

              <div className='form-group'>
                <label>Confirm New Password</label>
                <input type='password' name='confirm' placeholder='Re-enter new password' value={formData.confirm} onChange={handleChange} disabled={!editing} style={{ opacity: editing ? 1 : 0.7 }} />
              </div>

              {!editing && (
                <p style={{ fontSize: '12px', color: '#9ca3af' }}>Click Edit above to make changes</p>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage