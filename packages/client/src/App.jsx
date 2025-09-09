import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import MainLayout from './components/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastContainer } from './components/ui/Toast';
import useAuthStore from './stores/authStore';
import Home from './pages/Home';
import About from './pages/About';
import Features from './pages/Features';
import Impact from './pages/Impact';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import SchoolJoin from './pages/SchoolJoin';
import Learn from './pages/Learn';
import Challenges from './pages/Challenges';
import ChallengeDetail from './pages/ChallengeDetail';
import MyProgress from './pages/MyProgress';
import TeacherReviewQueue from './pages/TeacherReviewQueue';
import Leaderboards from './pages/Leaderboards';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminPanel from './pages/AdminPanel';
import Ranks from './pages/Ranks';

// Dashboard redirect component
const DashboardRedirect = () => {
  const { user } = useAuthStore();

  if (user?.role === 'student') {
    return <Navigate to="/dashboard/student" replace />;
  } else if (user?.role === 'teacher' || user?.role === 'admin') {
    return <Navigate to="/dashboard/teacher" replace />;
  } else {
    return <Navigate to="/" replace />;
  }
};

function App() {
  return (
    <>
      <ToastContainer />
      <Routes>
        {/* Public routes with traditional navbar */}
        <Route
          path="/"
          element={
            <Layout>
              <Home />
            </Layout>
          }
        />
        <Route
          path="/about"
          element={
            <Layout>
              <About />
            </Layout>
          }
        />
        <Route
          path="/features"
          element={
            <Layout>
              <Features />
            </Layout>
          }
        />
        <Route
          path="/impact"
          element={
            <Layout>
              <Impact />
            </Layout>
          }
        />
        <Route
          path="/contact"
          element={
            <Layout>
              <Contact />
            </Layout>
          }
        />
        <Route
          path="/login"
          element={
            <Layout>
              <Login />
            </Layout>
          }
        />
        <Route
          path="/register"
          element={
            <Layout>
              <Register />
            </Layout>
          }
        />

        {/* Protected routes with sidebar layout */}
        <Route
          path="/learn"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Learn />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Profile />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/school-join"
          element={
            <ProtectedRoute>
              <MainLayout>
                <SchoolJoin />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/school/join"
          element={
            <ProtectedRoute>
              <MainLayout>
                <SchoolJoin />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <MainLayout>
                <MyProgress />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/challenges"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Challenges />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/challenges/:id"
          element={
            <ProtectedRoute>
              <MainLayout>
                <MyProgress />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-progress"
          element={
            <ProtectedRoute>
              <MainLayout>
                <MyProgress />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/review"
          element={
            <ProtectedRoute allowedRoles={['teacher', 'admin']}>
              <MainLayout>
                <TeacherReviewQueue />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/leaderboards"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Leaderboards />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/ranks"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Ranks />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardRedirect />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/student"
          element={
            <ProtectedRoute requiredRole="student">
              <MainLayout>
                <StudentDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/teacher"
          element={
            <ProtectedRoute allowedRoles={['teacher', 'admin']}>
              <MainLayout>
                <TeacherDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <MainLayout>
                <AdminPanel />
              </MainLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
