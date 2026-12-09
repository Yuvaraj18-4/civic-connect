import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaBell, FaCity, FaSignOutAlt, FaPlus } from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="top-nav" aria-label="Top Navigation">
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '1.25rem', color: 'var(--slate-900)' }}>
                <FaCity color="var(--primary-600)" />
                <span>CivicConnect</span>
            </Link>

            <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Link to="/issues" className="btn btn-ghost btn-sm">Issues</Link>
                <Link to="/forum" className="btn btn-ghost btn-sm">Forum</Link>
                <Link to="/events" className="btn btn-ghost btn-sm">Events</Link>
                {user ? (
                    <>
                        {user.role === 'Admin' && <Link to="/admin" className="btn btn-ghost btn-sm">Admin</Link>}
                        <Link to="/report-issue" className="btn btn-primary btn-sm">
                            <FaPlus size={11} /> Report Issue
                        </Link>
                        <Link to="/notifications" className="btn btn-ghost btn-sm" title="Notifications">
                            <FaBell />
                        </Link>
                        <Link to="/profile" className="btn btn-ghost btn-sm">Profile</Link>
                        <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Logout">
                            <FaSignOutAlt />
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
                        <Link to="/signup" className="btn btn-primary btn-sm">Join</Link>
                    </>
                )}
            </nav>
        </header>
    );
};

export default Navbar;
