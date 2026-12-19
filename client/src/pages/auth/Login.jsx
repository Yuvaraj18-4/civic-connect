import { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { 
    FaUser, 
    FaShieldAlt, 
    FaEnvelope, 
    FaLock, 
    FaEye, 
    FaEyeSlash, 
    FaCity, 
    FaSpinner,
    FaExclamationCircle 
} from 'react-icons/fa';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState('Citizen'); // 'Citizen' | 'Government'
    const [submitting, setSubmitting] = useState(false);
    const { user, login, logout } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            navigate(user.role === 'Admin' ? '/admin' : '/');
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const loggedInUser = await login(email.trim(), password);
            if (role === 'Government' && loggedInUser?.role !== 'Admin') {
                logout();
                setError('Access denied: This account does not possess official city administrative privileges.');
                return;
            }
            if (loggedInUser?.role === 'Admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Invalid email or password. Please verify your credentials.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            background: 'radial-gradient(ellipse at top, #e0e7ff 0%, #f8fafc 60%, #f1f5f9 100%)'
        }}>
            {/* Brand Header */}
            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
                <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
                    <div style={{
                        width: '44px',
                        height: '44px',
                        background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 100%)',
                        borderRadius: 'var(--radius-md)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: '0 8px 16px rgba(79, 70, 229, 0.25)'
                    }}>
                        <FaCity size={22} />
                    </div>
                    <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.75rem', fontWeight: 800, color: 'var(--slate-900)', letterSpacing: '-0.025em' }}>
                        CivicConnect
                    </span>
                </Link>
                <p style={{ margin: '6px 0 0 0', color: 'var(--slate-500)', fontSize: '0.95rem' }}>
                    Municipal Engagement & Community Issue Resolution
                </p>
            </div>

            {/* Portal Role Toggle */}
            <div style={{
                background: 'white',
                padding: '4px',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                marginBottom: '1.25rem',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-xs)',
                width: '100%',
                maxWidth: '420px'
            }}>
                <button
                    type="button"
                    onClick={() => setRole('Citizen')}
                    style={{
                        padding: '8px clamp(8px, 3vw, 16px)',
                        border: 'none',
                        borderRadius: 'var(--radius-md)',
                        background: role === 'Citizen' ? 'var(--primary-600)' : 'transparent',
                        color: role === 'Citizen' ? 'white' : 'var(--slate-600)',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        flex: 1,
                        transition: 'all 0.15s ease'
                    }}
                >
                    <FaUser size={13} /> Citizen Access
                </button>
                <button
                    type="button"
                    onClick={() => setRole('Government')}
                    style={{
                        padding: '8px clamp(8px, 3vw, 16px)',
                        border: 'none',
                        borderRadius: 'var(--radius-md)',
                        background: role === 'Government' ? 'var(--primary-600)' : 'transparent',
                        color: role === 'Government' ? 'white' : 'var(--slate-600)',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        flex: 1,
                        transition: 'all 0.15s ease'
                    }}
                >
                    <FaShieldAlt size={13} /> Official Portal
                </button>
            </div>

            {/* Login Card */}
            <div className="card" style={{ width: '100%', maxWidth: '420px', padding: 'clamp(1.25rem, 5vw, 2rem)', boxShadow: 'var(--shadow-lg)' }}>
                <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 4px 0', color: 'var(--slate-900)' }}>
                        {role === 'Citizen' ? 'Citizen Sign In' : 'Official Administration'}
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--slate-500)' }}>
                        {role === 'Citizen' 
                            ? 'Report issues, track repairs, and join neighborhood forums.' 
                            : 'Secure triage and dispatch console for municipal officials.'}
                    </p>
                </div>

                {error && (
                    <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
                        <FaExclamationCircle size={14} style={{ flexShrink: 0 }} />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">
                            {role === 'Citizen' ? 'Email Address' : 'Official Gov Email'}
                        </label>
                        <div style={{ position: 'relative' }}>
                            <FaEnvelope size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                            <input
                                type="email"
                                className="form-control"
                                style={{ paddingLeft: '34px' }}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={role === 'Citizen' ? "citizen@civic.com" : "admin@civic.com"}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                            <label className="form-label" style={{ margin: 0 }}>Password</label>
                            {role === 'Citizen' && (
                                <Link to="/forgot-password" style={{ color: 'var(--primary-600)', fontSize: '0.8rem', fontWeight: 600 }}>
                                    Forgot password?
                                </Link>
                            )}
                        </div>
                        <div style={{ position: 'relative' }}>
                            <FaLock size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                            <input
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                style={{ paddingLeft: '34px', paddingRight: '36px' }}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '10px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--slate-400)',
                                    cursor: 'pointer',
                                    padding: '4px'
                                }}
                                title={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="btn btn-primary btn-block"
                        style={{ padding: '0.8rem', marginTop: '0.5rem' }}
                    >
                        {submitting ? (
                            <>
                                <FaSpinner className="fa-spin" /> Authenticating...
                            </>
                        ) : (
                            role === 'Citizen' ? 'Sign In to Account' : 'Access Admin Dashboard'
                        )}
                    </button>
                </form>

                {role === 'Citizen' && (
                    <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.88rem' }}>
                        <span style={{ color: 'var(--slate-500)' }}>New to Civic Connect? </span>
                        <Link to="/signup" style={{ color: 'var(--primary-600)', fontWeight: 700 }}>
                            Create account &rarr;
                        </Link>
                    </div>
                )}

                {/* Quick Demo Credentials */}
                <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
                    <div style={{ fontWeight: 700, color: 'var(--slate-500)', marginBottom: '8px', textAlign: 'center', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Quick Demo Logins
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))', gap: '8px' }}>
                        <button
                            type="button"
                            onClick={() => {
                                setRole('Government');
                                setEmail('admin@civic.com');
                                setPassword('admin123');
                            }}
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.78rem', padding: '6px 8px' }}
                        >
                            👑 City Admin
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setRole('Citizen');
                                setEmail('lcartoon510@gmail.com');
                                setPassword('123456');
                            }}
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.78rem', padding: '6px 8px' }}
                        >
                            👤 Citizen Demo
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
