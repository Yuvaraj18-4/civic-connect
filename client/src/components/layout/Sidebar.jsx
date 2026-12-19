import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { fetchNotifications } from '../../services/notificationService';
import { 
    FaHome, 
    FaExclamationCircle, 
    FaComments, 
    FaCalendarAlt, 
    FaUser, 
    FaSignOutAlt, 
    FaSignInAlt, 
    FaBell, 
    FaShieldAlt, 
    FaCity,
    FaPlusCircle,
    FaBars,
    FaTimes
} from 'react-icons/fa';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [unreadCount, setUnreadCount] = useState(0);
    const [mobileOpen, setMobileOpen] = useState(false);
    const closeButtonRef = useRef(null);

    const handleLogout = () => {
        logout();
        setMobileOpen(false);
        navigate('/login');
    };

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path);
    };

    // Close mobile drawer on route change
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    // Handle Escape key to close mobile drawer
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && mobileOpen) {
                setMobileOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileOpen]);

    // Focus close button when drawer opens for a11y
    useEffect(() => {
        if (mobileOpen && closeButtonRef.current) {
            closeButtonRef.current.focus();
        }
    }, [mobileOpen]);

    // Prevent body scroll when drawer is open
    useEffect(() => {
        if (mobileOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    // Fetch unread notification counts
    useEffect(() => {
        if (!user) {
            setUnreadCount(0);
            return;
        }
        let isMounted = true;
        const fetchUnread = async () => {
            try {
                const res = await fetchNotifications();
                if (!isMounted) return;
                if (res.data && typeof res.data.unreadCount === 'number') {
                    setUnreadCount(res.data.unreadCount);
                } else if (Array.isArray(res.data)) {
                    setUnreadCount(res.data.filter(n => !n.read).length);
                }
            } catch {
                // Silently ignore background polling errors
            }
        };
        fetchUnread();
        window.addEventListener('notifications-updated', fetchUnread);
        return () => {
            isMounted = false;
            window.removeEventListener('notifications-updated', fetchUnread);
        };
    }, [user, location.pathname]);

    const navItems = [
        { path: '/', icon: <FaHome size={18} />, label: 'Overview' },
        { path: '/issues', icon: <FaExclamationCircle size={18} />, label: 'Civic Issues' },
        { path: '/forum', icon: <FaComments size={18} />, label: 'Community Forum' },
        { path: '/events', icon: <FaCalendarAlt size={18} />, label: 'Local Events' },
    ];

    if (user) {
        navItems.push({ path: '/profile', icon: <FaUser size={18} />, label: 'My Civic Profile' });
    }

    if (user?.role === 'Admin') {
        navItems.push({ path: '/admin', icon: <FaShieldAlt size={18} />, label: 'Government Portal' });
    }

    // Shared navigation content for both desktop sidebar and mobile drawer
    const renderNavContent = () => (
        <>
            {/* Quick Action Button */}
            <div className="nav-action-wrapper" style={{ padding: '1rem 1rem 0.5rem 1rem' }}>
                <Link 
                    to="/report-issue" 
                    className="btn btn-primary btn-block"
                    style={{ 
                        padding: '0.75rem 1rem', 
                        fontSize: '0.9rem',
                        borderRadius: 'var(--radius-md)'
                    }}
                    onClick={() => setMobileOpen(false)}
                >
                    <FaPlusCircle size={15} /> Report an Issue
                </Link>
            </div>

            {/* Navigation Menu */}
            <nav className="nav-menu">
                <div className="nav-section-label">Main Navigation</div>
                {navItems.map(item => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                        onClick={() => setMobileOpen(false)}
                    >
                        {item.icon}
                        <span>{item.label}</span>
                    </Link>
                ))}

                {user && (
                    <>
                        <div className="nav-section-label" style={{ marginTop: '0.75rem' }}>Activity & Alerts</div>
                        <Link
                            to="/notifications"
                            className={`nav-item ${isActive('/notifications') ? 'active' : ''}`}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                            onClick={() => setMobileOpen(false)}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                                <FaBell size={18} />
                                <span>Notifications</span>
                            </div>
                            {unreadCount > 0 && (
                                <span style={{
                                    background: 'var(--danger-main)',
                                    color: 'white',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    padding: '2px 8px',
                                    borderRadius: '10px'
                                }}>
                                    {unreadCount}
                                </span>
                            )}
                        </Link>
                    </>
                )}
            </nav>

            {/* Footer Profile or Sign In */}
            <div className="sidebar-footer">
                {user ? (
                    <div className="user-profile">
                        <Link 
                            to="/profile" 
                            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: 0, textDecoration: 'none' }}
                            onClick={() => setMobileOpen(false)}
                        >
                            <div className="user-avatar">
                                {user.name ? user.name.charAt(0).toUpperCase() : <FaUser size={14} />}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ 
                                    fontSize: '0.9rem', 
                                    fontWeight: 700, 
                                    color: 'var(--slate-900)',
                                    whiteSpace: 'nowrap', 
                                    overflow: 'hidden', 
                                    textOverflow: 'ellipsis' 
                                }}>
                                    {user.name}
                                </div>
                                <div style={{ 
                                    fontSize: '0.75rem', 
                                    color: user.role === 'Admin' ? 'var(--primary-600)' : 'var(--slate-500)',
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}>
                                    {user.role === 'Admin' ? '🛡️ City Official' : '👤 Citizen'}
                                </div>
                            </div>
                        </Link>
                        <button 
                            onClick={handleLogout} 
                            title="Sign out of your account" 
                            aria-label="Sign out"
                            style={{ 
                                background: 'transparent', 
                                border: 'none', 
                                cursor: 'pointer', 
                                color: 'var(--slate-400)', 
                                padding: '8px',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <FaSignOutAlt size={16} />
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <Link 
                            to="/login" 
                            className="btn btn-primary btn-block"
                            onClick={() => setMobileOpen(false)}
                        >
                            <FaSignInAlt size={14} /> Sign In
                        </Link>
                        <Link 
                            to="/signup" 
                            className="btn btn-secondary btn-block" 
                            style={{ fontSize: '0.825rem', padding: '0.5rem' }}
                            onClick={() => setMobileOpen(false)}
                        >
                            Create Citizen Account
                        </Link>
                    </div>
                )}
            </div>
        </>
    );

    return (
        <>
            {/* Desktop Sticky Sidebar (Visible >= 992px) */}
            <aside className="sidebar desktop-sidebar" aria-label="Main Navigation">
                <div className="sidebar-header">
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div className="sidebar-logo">
                            <FaCity size={20} />
                        </div>
                        <div>
                            <span className="sidebar-title">CivicConnect</span>
                            <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--slate-400)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                                Community Hub
                            </div>
                        </div>
                    </Link>
                </div>
                {renderNavContent()}
            </aside>

            {/* Mobile Top App Bar (Visible < 992px) */}
            <header className="mobile-top-bar" aria-label="Mobile Header">
                <button
                    onClick={() => setMobileOpen(true)}
                    className="mobile-menu-btn"
                    aria-label="Open navigation menu"
                    aria-expanded={mobileOpen}
                >
                    <FaBars size={20} />
                </button>

                <Link to="/" className="mobile-brand" onClick={() => setMobileOpen(false)}>
                    <div className="sidebar-logo" style={{ width: '32px', height: '32px' }}>
                        <FaCity size={16} />
                    </div>
                    <span className="sidebar-title" style={{ fontSize: '1.15rem' }}>CivicConnect</span>
                </Link>

                <div className="mobile-actions">
                    {user ? (
                        <>
                            <Link 
                                to="/notifications" 
                                className="mobile-action-icon"
                                aria-label="Notifications"
                            >
                                <FaBell size={18} />
                                {unreadCount > 0 && (
                                    <span className="mobile-notif-dot" />
                                )}
                            </Link>
                            <Link to="/profile" className="mobile-avatar" aria-label="My Profile">
                                {user.name ? user.name.charAt(0).toUpperCase() : <FaUser size={12} />}
                            </Link>
                        </>
                    ) : (
                        <Link to="/login" className="btn btn-primary btn-sm" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                            Sign In
                        </Link>
                    )}
                </div>
            </header>

            {/* Mobile Drawer Backdrop */}
            {mobileOpen && (
                <div 
                    className="drawer-backdrop" 
                    onClick={() => setMobileOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Mobile Navigation Drawer Panel */}
            <div 
                className={`drawer-panel ${mobileOpen ? 'open' : ''}`}
                role="dialog"
                aria-modal="true"
                aria-label="Navigation Menu"
            >
                <div className="sidebar-header" style={{ justifyContent: 'space-between' }}>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }} onClick={() => setMobileOpen(false)}>
                        <div className="sidebar-logo" style={{ width: '32px', height: '32px' }}>
                            <FaCity size={16} />
                        </div>
                        <span className="sidebar-title" style={{ fontSize: '1.15rem' }}>CivicConnect</span>
                    </Link>

                    <button
                        ref={closeButtonRef}
                        onClick={() => setMobileOpen(false)}
                        className="drawer-close-btn"
                        aria-label="Close navigation menu"
                    >
                        <FaTimes size={18} />
                    </button>
                </div>

                <div className="drawer-body">
                    {renderNavContent()}
                </div>
            </div>
        </>
    );
};

export default Sidebar;
