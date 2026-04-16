import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthProvider from './context/AuthProvider';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from "./context/ThemeProvider";
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import PatientDashboard from './pages/patient/Dashboard';
import SymptomChecker from './pages/patient/SymptomChecker';
import DoctorDashboard from './pages/doctor/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import Departments from './pages/Departments';
import DepartmentDetails from './pages/DepartmentDetails';
import Doctors from './pages/Doctors';
import Contact from './pages/Contact';

// Protected Route Components
const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (roles && !roles.includes(user.role)) {
    // Redirect based on role if they try to access unauthorized page
    if (user.role === 'admin') return <Navigate to="/admin" />;
    if (user.role === 'doctor') return <Navigate to="/doctor" />;
    return <Navigate to="/dashboard" />;
  }

  return children;
};


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              } />
              <Route path="departments" element={
                <PrivateRoute>
                  <Departments />
                </PrivateRoute>
              } />
              <Route path="departments/:id" element={
                <PrivateRoute>
                  <DepartmentDetails />
                </PrivateRoute>
              } />
              <Route path="doctors" element={
                <PrivateRoute>
                  <Doctors />
                </PrivateRoute>
              } />
              <Route path="contact" element={
                <PrivateRoute>
                  <Contact />
                </PrivateRoute>
              } />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />

              <Route path="dashboard" element={
                <PrivateRoute roles={['patient']}>
                  <PatientDashboard />
                </PrivateRoute>
              } />

              <Route path="symptom-checker" element={
                <PrivateRoute roles={['patient', 'doctor']}>
                  <SymptomChecker />
                </PrivateRoute>
              } />

              <Route path="doctor" element={
                <PrivateRoute roles={['doctor']}>
                  <DoctorDashboard />
                </PrivateRoute>
              } />

              <Route path="admin" element={
                <PrivateRoute roles={['admin']}>
                  <AdminDashboard />
                </PrivateRoute>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
