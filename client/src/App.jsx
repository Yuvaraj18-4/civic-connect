import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AUTH_ROUTES } from './config/constants';
import MainLayout from './layouts/MainLayout';
import PrivateRoute from './components/routing/PrivateRoute';
import AdminRoute from './components/routing/AdminRoute';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Home from './pages/Home';
import ReportIssue from './pages/issues/ReportIssue';
import IssueList from './pages/issues/IssueList';
import IssueDetails from './pages/issues/IssueDetails';
import ForumHome from './pages/forum/ForumHome';
import TopicDetails from './pages/forum/TopicDetails';
import EventsList from './pages/events/EventsList';
import AdminDashboard from './pages/admin/AdminDashboard';
import Profile from './pages/user/Profile';
import Notifications from './pages/user/Notifications';
import './styles/global.css';

function App() {
    const location = useLocation();
    const isAuthPage =
        AUTH_ROUTES.includes(location.pathname) ||
        location.pathname.startsWith('/reset-password');

    if (isAuthPage) {
        return (
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        );
    }

    return (
        <MainLayout>
            <Routes>
                <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
                <Route path="/report-issue" element={<PrivateRoute><ReportIssue /></PrivateRoute>} />
                <Route path="/issues" element={<IssueList />} />
                <Route path="/issues/:id" element={<IssueDetails />} />
                <Route path="/forum" element={<ForumHome />} />
                <Route path="/forum/:id" element={<TopicDetails />} />
                <Route path="/events" element={<EventsList />} />
                <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </MainLayout>
    );
}

export default App;
