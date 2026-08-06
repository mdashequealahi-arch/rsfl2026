import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { SettingsProvider } from './contexts/SettingsContext';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/admin/ProtectedRoute';
import UserProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';

// Lazy load non-critical user pages
const Fixtures = lazy(() => import('./pages/Fixtures'));
const MatchDetail = lazy(() => import('./pages/MatchDetail'));
const About = lazy(() => import('./pages/About'));
const Tournaments = lazy(() => import('./pages/Tournaments'));
const Teams = lazy(() => import('./pages/Teams'));
const TeamDetail = lazy(() => import('./pages/TeamDetail'));
const PlayerDetail = lazy(() => import('./pages/PlayerDetail'));
const TournamentDetail = lazy(() => import('./pages/TournamentDetail'));
const TournamentRegistration = lazy(() => import('./pages/TournamentRegistration'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Live = lazy(() => import('./pages/Live'));
const Contact = lazy(() => import('./pages/Contact'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const UserLogin = lazy(() => import('./pages/auth/Login'));
const UserRegister = lazy(() => import('./pages/auth/Register'));
const UserDashboard = lazy(() => import('./pages/user/Dashboard'));

// Lazy load admin pages
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminTournaments = lazy(() => import('./pages/admin/Tournaments'));
const AdminCashPayments = lazy(() => import('./pages/admin/CashPayments'));
const AdminTeams = lazy(() => import('./pages/admin/Teams'));
const AdminPlayers = lazy(() => import('./pages/admin/Players'));
const AdminFixtures = lazy(() => import('./pages/admin/Fixtures'));
const AdminMatchControl = lazy(() => import('./pages/admin/MatchControl'));
const AdminGallery = lazy(() => import('./pages/admin/Gallery'));
const AdminLiveStream = lazy(() => import('./pages/admin/LiveStream'));
const AdminUsers = lazy(() => import('./pages/admin/Users'));
const AdminProfile = lazy(() => import('./pages/admin/Profile'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));

// Lightweight Spinner
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="w-8 h-8 border-4 border-blue-900 border-t-amber-500 rounded-full animate-spin"></div>
  </div>
);

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <Router>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="fixtures" element={<Fixtures />} />
                <Route path="fixtures/:id" element={<MatchDetail />} />
                <Route path="tournaments" element={<Tournaments />} />
                <Route path="tournaments/:id" element={<TournamentDetail />} />
                <Route path="teams" element={<Teams />} />
                <Route path="teams/:id" element={<TeamDetail />} />
                <Route path="players/:id" element={<PlayerDetail />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="live" element={<Live />} />
                <Route path="contact" element={<Contact />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="terms" element={<Terms />} />
                <Route path="login" element={<UserLogin />} />
                <Route path="register" element={<UserRegister />} />
                <Route element={<UserProtectedRoute />}>
                  <Route path="tournaments/:id/register" element={<TournamentRegistration />} />
                  <Route path="dashboard" element={<UserDashboard />} />
                </Route>
              </Route>
              <Route path="/admin" element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="tournaments" element={<AdminTournaments />} />
                  <Route path="cash-payments" element={<AdminCashPayments />} />
                  <Route path="teams" element={<AdminTeams />} />
                  <Route path="players" element={<AdminPlayers />} />
                  <Route path="fixtures" element={<AdminFixtures />} />
                  <Route path="match-control/:id" element={<AdminMatchControl />} />
                  <Route path="gallery" element={<AdminGallery />} />
                  <Route path="live-stream" element={<AdminLiveStream />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="profile" element={<AdminProfile />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </AuthProvider>
    </SettingsProvider>
  );
}
