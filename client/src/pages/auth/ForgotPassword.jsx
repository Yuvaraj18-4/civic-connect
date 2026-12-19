import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../../services/authService';
import { 
    FaEnvelope, 
    FaCity, 
    FaArrowLeft, 
    FaCheckCircle, 
    FaExclamationCircle, 
    FaSpinner,
    FaKey
} from 'react-icons/fa';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [token, setToken] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setToken('');
        setSubmitting(true);

        try {
            const response = await forgotPassword(email.trim().toLowerCase());
            setMessage('Password reset token generated successfully.');
            if (response.data.token) {
                setToken(response.data.token);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to request password reset. Please check the email entered.');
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
                    Password Recovery & Account Security
                </p>
            </div>

            {/* Card */}
            <div className="card" style={{ width: '100%', maxWidth: '420px', padding: 'clamp(1.25rem, 5vw, 2rem)', boxShadow: 'var(--shadow-lg)' }}>
                <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 4px 0', color: 'var(--slate-900)' }}>
                        Reset Your Password
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--slate-500)' }}>
                        Enter the registered email associated with your citizen account.
                    </p>
                </div>

                {message && (
                    <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
                        <FaCheckCircle size={14} style={{ flexShrink: 0 }} />
                        <span>{message}</span>
                    </div>
                )}

                {error && (
                    <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
                        <FaExclamationCircle size={14} style={{ flexShrink: 0 }} />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Email Address</label>
                        <div style={{ position: 'relative' }}>
                            <FaEnvelope size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                            <input
                                type="email"
                                className="form-control"
                                style={{ paddingLeft: '34px' }}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                required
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
                                <FaSpinner className="fa-spin" /> Verifying Email...
                            </>
                        ) : (
                            'Generate Password Reset Link'
                        )}
                    </button>
                </form>

                {token && (
                    <div style={{
                        marginTop: '1.5rem',
                        padding: '1rem',
                        background: 'var(--slate-50)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: 'var(--slate-800)', fontSize: '0.85rem' }}>
                            <FaKey color="var(--primary-600)" /> Demo Recovery Link:
                        </div>
                        <Link 
                            to={`/reset-password/${token}`} 
                            className="btn btn-secondary btn-sm"
                            style={{ textAlign: 'center', justifyContent: 'center', color: 'var(--primary-600)', fontWeight: 700 }}
                        >
                            Proceed to Reset Password &rarr;
                        </Link>
                    </div>
                )}

                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                    <Link to="/login" style={{ color: 'var(--slate-600)', fontSize: '0.88rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <FaArrowLeft size={11} /> Back to Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
