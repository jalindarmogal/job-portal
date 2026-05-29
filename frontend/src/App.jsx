import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar            from './components/Navbar'
import HomePage          from './pages/HomePage'
import LoginPage         from './pages/LoginPage'
import RegisterPage      from './pages/RegisterPage'
import JobsPage          from './pages/JobsPage'
import JobDetailPage     from './pages/JobDetailPage'
import SeekerDashboard   from './pages/SeekerDashboard'
import EmployerDashboard from './pages/EmployerDashboard'
import PostJobPage       from './pages/PostJobPage'
import ProfilePage       from './pages/ProfilePage'
import ProtectedRoute    from './utils/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path='/'         element={<HomePage />} />
        <Route path='/login'    element={<LoginPage />} />
        <Route path='/register' element={<RegisterPage />} />
        <Route path='/jobs'     element={<JobsPage />} />
        <Route path='/jobs/:id' element={<JobDetailPage />} />

        <Route path='/dashboard/seeker' element={
          <ProtectedRoute allowedRoles={['seeker']}>
            <SeekerDashboard />
          </ProtectedRoute>
        }/>

        <Route path='/dashboard/employer' element={
          <ProtectedRoute allowedRoles={['employer']}>
            <EmployerDashboard />
          </ProtectedRoute>
        }/>

        <Route path='/post-job' element={
          <ProtectedRoute allowedRoles={['employer']}>
            <PostJobPage />
          </ProtectedRoute>
        }/>

        <Route path='/profile' element={
          <ProtectedRoute allowedRoles={['seeker','employer']}>
            <ProfilePage />
          </ProtectedRoute>
        }/>
      </Routes>
    </BrowserRouter>
  )
}

export default App