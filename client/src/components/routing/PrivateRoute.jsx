import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import PageLoader from '../common/PageLoader';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <PageLoader />;
    return user ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;

