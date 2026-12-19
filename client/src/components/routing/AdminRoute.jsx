import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import PageLoader from '../common/PageLoader';

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <PageLoader />;
    return user && user.role === 'Admin' ? children : <Navigate to="/" replace />;
};

export default AdminRoute;

