import { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { 
    FaUser, 
    FaEnvelope, 
    FaLock, 
    FaMapMarkerAlt, 
    FaEye, 
    FaEyeSlash, 
    FaCity, 
    FaSpinner,
    FaExclamationCircle 
} from 'react-icons/fa';

const Signup = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', location: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const { user, register } = useAuth();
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

        if (!formData.name.trim()) {
            setError('Full name is required.');
            return;
        }
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setSubmitting(true);
        try {
            await register({
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
                location: formData.location.trim()
            });
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please check your information.');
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
            padding: 'clamp(1rem, 4vw, 1.5rem)',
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
                    Join your community to report and resolve local civic challenges
                </p>
            </div>

            {/* Signup Card */}
            <div className="card" style={{ width: '100%', maxWidth: '440px', padding: 'clamp(1.25rem, 5vw, 2rem)', boxShadow: 'var(--shadow-lg)' }}>
                <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 4px 0', color: 'var(--slate-900)' }}>
                        Create Citizen Account
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--slate-500)' }}>
                        Be heard by local municipal leaders and track community improvements.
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
                            Full Name <span className="required">*</span>
                        </label>
                        <div style={{ position: 'relative' }}>
                            <FaUser size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                            <input
                                type="text"
                                className="form-control"
                                style={{ paddingLeft: '34px' }}
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Jane Doe"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">
                            Email Address <span className="required">*</span>
                        </label>
                        <div style={{ position: 'relative' }}>
                            <FaEnvelope size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                            <input
                                type="email"
                                className="form-control"
                                style={{ paddingLeft: '34px' }}
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                placeholder="citizen@example.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">
                            Password <span className="required">*</span>
                        </label>
                        <div style={{ position: 'relative' }}>
                            <FaLock size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                            <input
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                style={{ paddingLeft: '34px', paddingRight: '36px' }}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                placeholder="Create a secure password"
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

                    <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Neighborhood / Ward / City</label>
                        <div style={{ position: 'relative' }}>
                            <FaMapMarkerAlt size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                            <input
                                type="text"
                                className="form-control"
                                style={{ paddingLeft: '34px' }}
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                placeholder="e.g. Ward 4, Downtown"
                            />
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
                                <FaSpinner className="fa-spin" /> Creating Account...
                            </>
                        ) : (
                            'Sign Up & Get Started'
                        )}
                    </button>
                </form>

                <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.88rem' }}>
                    <span style={{ color: 'var(--slate-500)' }}>Already have an account? </span>
                    <Link to="/login" style={{ color: 'var(--primary-600)', fontWeight: 700 }}>
                        Sign in here &rarr;
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Signup;
