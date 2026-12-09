import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
    FaUser, 
    FaMapMarkerAlt, 
    FaEnvelope, 
    FaShieldAlt, 
    FaEdit, 
    FaCheck, 
    FaTimes, 
    FaPlusCircle, 
    FaExclamationTriangle,
    FaClipboardList,
    FaCheckCircle,
    FaTools,
    FaCalendarAlt
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [issues, setIssues] = useState([]);
    const [loadingIssues, setLoadingIssues] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        location: user?.location || ''
    });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const fetchMyIssues = useCallback(async (userId) => {
        try {
            setLoadingIssues(true);
            const res = await api.get(`/issues?created_by=${userId}`);
            setIssues(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error('Error fetching user issues:', error);
        } finally {
            setLoadingIssues(false);
        }
    }, []);

    useEffect(() => {
        if (user?.id) {
            fetchMyIssues(user.id);
            setFormData({
                name: user.name || '',
                location: user.location || ''
            });
        }
    }, [user, fetchMyIssues]);

    const handleSave = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            setMessage({ type: 'error', text: 'Name cannot be empty.' });
            return;
        }

        try {
            setSaving(true);
            setMessage({ type: '', text: '' });
            const res = await api.put('/auth/profile', {
                name: formData.name.trim(),
                location: formData.location.trim()
            });
            const updatedUser = res.data.user || res.data;
            updateUser({
                name: updatedUser.name,
                location: updatedUser.location
            });
            setMessage({ type: 'success', text: 'Civic profile updated successfully!' });
            setIsEditing(false);
            setTimeout(() => setMessage({ type: '', text: '' }), 4000);
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || 'Failed to update profile.'
            });
        } finally {
            setSaving(false);
        }
    };

    if (!user) {
        return (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--slate-500)' }}>
                Loading profile...
            </div>
        );
    }

    const resolvedCount = issues.filter(i => i.status === 'Resolved').length;
    const inProgressCount = issues.filter(i => i.status === 'In Progress').length;
    const pendingCount = issues.filter(i => i.status === 'New' || i.status === 'Pending').length;

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Resolved': return <span className="badge badge-resolved">Resolved</span>;
            case 'In Progress': return <span className="badge badge-progress">In Progress</span>;
            default: return <span className="badge badge-new">New</span>;
        }
    };

    return (
        <div style={{ maxWidth: '920px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {/* Header Citizen Identity Card */}
            <div className="card card-padding">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                        <div style={{
                            width: '78px',
                            height: '78px',
                            borderRadius: 'var(--radius-full)',
                            background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '2rem',
                            fontWeight: 800,
                            color: 'white',
                            boxShadow: '0 8px 16px rgba(79, 70, 229, 0.25)',
                            flexShrink: 0
                        }}>
                            {user.name ? user.name.charAt(0).toUpperCase() : <FaUser size={30} />}
                        </div>

                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                                <h1 style={{ margin: 0, fontSize: '1.6rem', color: 'var(--slate-900)', fontWeight: 800 }}>
                                    {user.name}
                                </h1>
                                <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '3px 10px',
                                    borderRadius: 'var(--radius-full)',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    background: user.role === 'Admin' ? 'var(--danger-bg)' : 'var(--primary-50)',
                                    color: user.role === 'Admin' ? 'var(--danger-text)' : 'var(--primary-700)'
                                }}>
                                    <FaShieldAlt size={10} /> {user.role === 'Admin' ? 'City Official' : 'Registered Citizen'}
                                </span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', color: 'var(--slate-500)', fontSize: '0.88rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <FaEnvelope size={12} color="var(--slate-400)" /> {user.email}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <FaMapMarkerAlt size={12} color="var(--slate-400)" /> {user.location || 'Location Not Set'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {!isEditing && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="btn btn-secondary btn-sm"
                            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                            <FaEdit size={13} /> Edit Profile
                        </button>
                    )}
                </div>

                {message.text && (
                    <div className={`alert ${message.type === 'error' ? 'alert-danger' : 'alert-success'}`} style={{ marginTop: '1.25rem', marginBottom: 0 }}>
                        {message.type === 'error' ? <FaExclamationTriangle size={14} /> : <FaCheck size={14} />}
                        <span>{message.text}</span>
                    </div>
                )}

                {/* Inline Profile Editing Form */}
                {isEditing && (
                    <form onSubmit={handleSave} style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 1rem 0', color: 'var(--slate-800)' }}>
                            Update Your Information
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">Full Name <span className="required">*</span></label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">Neighborhood / Ward / City</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="e.g. Ward 4, Downtown"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsEditing(false);
                                    setFormData({ name: user.name || '', location: user.location || '' });
                                }}
                                className="btn btn-secondary btn-sm"
                            >
                                <FaTimes size={12} /> Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="btn btn-primary btn-sm"
                            >
                                <FaCheck size={12} /> {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Impact Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: '1rem' }}>
                <div className="stat-card">
                    <div className="stat-card-title">My Reports</div>
                    <div className="stat-card-value" style={{ color: 'var(--primary-600)' }}>{issues.length}</div>
                    <div className="stat-card-meta">Total issues submitted</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-title">Resolved</div>
                    <div className="stat-card-value" style={{ color: 'var(--success-main)' }}>{resolvedCount}</div>
                    <div className="stat-card-meta">Fixed by city teams</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-title">In Progress</div>
                    <div className="stat-card-value" style={{ color: 'var(--warning-main)' }}>{inProgressCount}</div>
                    <div className="stat-card-meta">Active work orders</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-title">New / Triage</div>
                    <div className="stat-card-value" style={{ color: 'var(--slate-700)' }}>{pendingCount}</div>
                    <div className="stat-card-meta">Awaiting assignment</div>
                </div>
            </div>

            {/* My Reported Issues Section */}
            <div className="card card-padding">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--slate-900)' }}>
                            My Reported Issues
                        </h2>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--slate-500)' }}>
                            Track real-time progress and official dispatch updates on your submissions
                        </p>
                    </div>

                    <Link to="/report-issue" className="btn btn-primary btn-sm">
                        <FaPlusCircle size={13} /> Report New Issue
                    </Link>
                </div>

                {loadingIssues ? (
                    <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--slate-400)' }}>
                        Loading your reported issues...
                    </div>
                ) : issues.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <FaClipboardList size={24} />
                        </div>
                        <div className="empty-state-title">No issues filed yet</div>
                        <div className="empty-state-text">
                            You have not submitted any civic reports. Help improve your local neighborhood by reporting public hazards or concerns.
                        </div>
                        <Link to="/report-issue" className="btn btn-primary btn-sm">
                            Submit Your First Report
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {issues.map(issue => (
                            <Link
                                key={issue.id}
                                to={`/issues/${issue.id}`}
                                className="card card-interactive"
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '14px 18px',
                                    gap: '12px',
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    flexWrap: 'wrap'
                                }}
                            >
                                <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: 'var(--radius-sm)', background: 'var(--slate-100)', color: 'var(--slate-700)' }}>
                                            {issue.category}
                                        </span>
                                        {getStatusBadge(issue.status)}
                                        <span style={{ fontSize: '0.78rem', color: 'var(--slate-400)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <FaCalendarAlt size={10} /> {new Date(issue.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--slate-900)', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {issue.title}
                                    </h4>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--slate-500)', marginTop: '2px' }}>
                                        <FaMapMarkerAlt size={11} color="var(--slate-400)" />
                                        <span>{issue.location || 'Location Not Specified'}</span>
                                    </div>
                                </div>

                                <div style={{ color: 'var(--primary-600)', fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap', alignSelf: 'flex-end' }}>
                                    View Details &rarr;
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
