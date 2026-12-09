import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { 
    FaMapMarkerAlt, 
    FaCalendarAlt, 
    FaBuilding, 
    FaUser, 
    FaArrowLeft, 
    FaComments, 
    FaExclamationCircle,
    FaCheckCircle,
    FaTools,
    FaShieldAlt,
    FaPaperPlane,
    FaShareAlt
} from 'react-icons/fa';

const IssueDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [issue, setIssue] = useState(null);
    const [newComment, setNewComment] = useState('');
    const [submittingComment, setSubmittingComment] = useState(false);
    const [commentError, setCommentError] = useState('');
    const [copiedShare, setCopiedShare] = useState(false);

    const fetchIssue = useCallback(async () => {
        try {
            const res = await api.get(`/issues/${id}`);
            setIssue(res.data);
        } catch (error) {
            console.error('Error fetching issue details:', error);
        }
    }, [id]);

    useEffect(() => {
        fetchIssue();
    }, [fetchIssue]);

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSubmittingComment(true);
        setCommentError('');
        try {
            await api.post(`/issues/${id}/comments`, { content: newComment.trim() });
            setNewComment('');
            fetchIssue();
        } catch (error) {
            console.error('Error posting comment:', error);
            setCommentError(error.response?.data?.error || 'Failed to post update');
        } finally {
            setSubmittingComment(false);
        }
    };

    const handleShare = () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href);
            setCopiedShare(true);
            setTimeout(() => setCopiedShare(false), 2500);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'New': 
                return <span className="badge badge-new" style={{ padding: '6px 12px', fontSize: '0.85rem' }}><FaExclamationCircle size={12} /> New</span>;
            case 'In Progress': 
                return <span className="badge badge-progress" style={{ padding: '6px 12px', fontSize: '0.85rem' }}><FaTools size={12} /> In Progress</span>;
            case 'Resolved': 
                return <span className="badge badge-resolved" style={{ padding: '6px 12px', fontSize: '0.85rem' }}><FaCheckCircle size={12} /> Resolved</span>;
            default: 
                return <span className="badge badge-slate" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>{status}</span>;
        }
    };

    if (!issue) {
        return (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--slate-500)' }}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    border: '3px solid var(--slate-200)',
                    borderTopColor: 'var(--primary-600)',
                    animation: 'spin 0.8s linear infinite',
                    margin: '0 auto 16px auto'
                }} />
                <p style={{ fontWeight: 600 }}>Loading issue details...</p>
                <style>{`
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Navigation & Breadcrumb */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <Link 
                    to="/issues" 
                    className="btn btn-ghost btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--slate-600)', fontWeight: 600 }}
                >
                    <FaArrowLeft size={12} /> Back to All Issues
                </Link>

                <button
                    onClick={handleShare}
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                    <FaShareAlt size={12} /> {copiedShare ? 'Link Copied!' : 'Share Issue'}
                </button>
            </div>

            {/* Main Issue Card */}
            <article className="card" style={{ padding: 'clamp(1.15rem, 4vw, 2rem)' }}>
                {/* Header Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div style={{ flex: 1, minWidth: 'min(100%, 240px)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                            <span className="badge badge-slate" style={{ fontSize: '0.8rem' }}>
                                #{issue.id}
                            </span>
                            <span style={{ 
                                padding: '3px 10px', 
                                background: 'var(--primary-50)', 
                                color: 'var(--primary-700)', 
                                borderRadius: 'var(--radius-full)', 
                                fontSize: '0.8rem', 
                                fontWeight: 700 
                            }}>
                                {issue.category}
                            </span>
                            <span style={{ fontSize: '0.8rem', color: 'var(--slate-400)' }}>
                                Filed {new Date(issue.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                        </div>

                        <h1 style={{ fontSize: 'clamp(1.35rem, 3.5vw, 1.85rem)', fontWeight: 800, margin: 0, color: 'var(--slate-900)', letterSpacing: '-0.025em' }}>
                            {issue.title}
                        </h1>
                    </div>

                    <div>
                        {getStatusBadge(issue.status)}
                    </div>
                </div>

                {/* Metadata Grid */}
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', 
                    gap: '12px',
                    padding: '1.25rem',
                    background: 'var(--slate-50)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    marginBottom: '1.75rem'
                }}>
                    <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-400)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                            Reported By
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--slate-800)' }}>
                            <FaUser size={12} color="var(--primary-600)" />
                            <span>{issue.creator?.name || 'Concerned Citizen'}</span>
                        </div>
                    </div>

                    <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-400)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                            Assigned Department
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--slate-800)' }}>
                            <FaBuilding size={12} color="var(--primary-600)" />
                            <span>{issue.department || 'Municipal Triage'}</span>
                        </div>
                    </div>

                    <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-400)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                            Location Coordinates
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--slate-800)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            <FaMapMarkerAlt size={12} color="var(--danger-main)" />
                            <span title={issue.location}>{issue.location || 'Location Not Provided'}</span>
                        </div>
                    </div>
                </div>

                {/* Image Showcase */}
                {issue.image && (
                    <div style={{ 
                        marginBottom: '1.75rem', 
                        borderRadius: 'var(--radius-lg)', 
                        overflow: 'hidden', 
                        border: '1px solid var(--border-color)',
                        background: 'var(--slate-900)',
                        boxShadow: 'var(--shadow-sm)'
                    }}>
                        <img 
                            src={issue.image} 
                            alt={issue.title} 
                            style={{ 
                                width: '100%', 
                                maxHeight: '480px', 
                                objectFit: 'contain', 
                                display: 'block',
                                margin: '0 auto'
                            }} 
                        />
                    </div>
                )}

                {/* Description Text */}
                <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--slate-800)' }}>
                        Description & Details
                    </h3>
                    <p style={{ 
                        whiteSpace: 'pre-wrap', 
                        lineHeight: 1.7, 
                        color: 'var(--slate-700)',
                        fontSize: '0.98rem'
                    }}>
                        {issue.description}
                    </p>
                </div>
            </article>

            {/* Discussion & Official Updates Timeline */}
            <div className="card" style={{ padding: 'clamp(1.15rem, 4vw, 2rem)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--primary-50)',
                            color: 'var(--primary-600)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <FaComments size={18} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
                                Timeline & Official Updates
                            </h2>
                            <p style={{ fontSize: '0.85rem', color: 'var(--slate-500)', margin: 0 }}>
                                {issue.Comments?.length || 0} message{issue.Comments?.length === 1 ? '' : 's'} recorded
                            </p>
                        </div>
                    </div>
                </div>

                {/* Timeline comments list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                    {(!issue.Comments || issue.Comments.length === 0) ? (
                        <div style={{ 
                            padding: '2rem', 
                            textAlign: 'center', 
                            background: 'var(--slate-50)', 
                            borderRadius: 'var(--radius-md)', 
                            color: 'var(--slate-500)',
                            fontSize: '0.9rem'
                        }}>
                            No official updates or citizen comments posted on this issue yet.
                        </div>
                    ) : (
                        issue.Comments.map(comment => {
                            const isOfficial = comment.author?.role === 'Admin';

                            return (
                                <div 
                                    key={comment.id} 
                                    style={{
                                        padding: '1.25rem',
                                        borderRadius: 'var(--radius-md)',
                                        background: isOfficial ? 'var(--success-bg)' : 'var(--slate-50)',
                                        border: isOfficial ? '1px solid var(--success-border)' : '1px solid var(--border-color)',
                                        borderLeft: isOfficial ? '4px solid var(--success-main)' : '4px solid var(--slate-300)'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '6px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <strong style={{ fontSize: '0.92rem', color: isOfficial ? 'var(--success-text)' : 'var(--slate-800)' }}>
                                                {comment.author?.name || 'Citizen'}
                                            </strong>
                                            {isOfficial && (
                                                <span style={{ 
                                                    background: 'var(--success-main)', 
                                                    color: 'white', 
                                                    fontSize: '0.72rem', 
                                                    padding: '2px 8px', 
                                                    borderRadius: 'var(--radius-full)', 
                                                    fontWeight: 700,
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}>
                                                    <FaShieldAlt size={10} /> City Official Response
                                                </span>
                                            )}
                                        </div>
                                        <span style={{ fontSize: '0.78rem', color: 'var(--slate-400)' }}>
                                            {new Date(comment.createdAt).toLocaleString(undefined, { 
                                                month: 'short', 
                                                day: 'numeric', 
                                                hour: '2-digit', 
                                                minute: '2-digit' 
                                            })}
                                        </span>
                                    </div>

                                    <p style={{ margin: 0, color: 'var(--slate-800)', whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: '0.93rem' }}>
                                        {comment.content}
                                    </p>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Add Comment Box */}
                {user ? (
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                        <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--slate-800)' }}>
                            Add to this Discussion
                        </h4>

                        {commentError && (
                            <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                                {commentError}
                            </div>
                        )}

                        <form onSubmit={handleAddComment}>
                            <div className="form-group">
                                <textarea
                                    className="form-control"
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Provide additional details, verify resolution status, or leave feedback..."
                                    rows="3"
                                    required
                                />
                            </div>

                            <button 
                                type="submit" 
                                disabled={submittingComment || !newComment.trim()} 
                                className="btn btn-primary"
                            >
                                <FaPaperPlane size={13} /> {submittingComment ? 'Submitting...' : 'Post Update'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div style={{ 
                        borderTop: '1px solid var(--border-color)', 
                        paddingTop: '1.5rem', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        flexWrap: 'wrap', 
                        gap: '12px',
                        background: 'var(--slate-50)',
                        padding: '1.25rem',
                        borderRadius: 'var(--radius-md)'
                    }}>
                        <div>
                            <div style={{ fontWeight: 700, color: 'var(--slate-800)', fontSize: '0.95rem' }}>Want to join this conversation?</div>
                            <div style={{ color: 'var(--slate-500)', fontSize: '0.85rem' }}>Sign in to verify progress or provide neighborhood updates.</div>
                        </div>
                        <Link to="/login" className="btn btn-primary btn-sm">
                            Sign In to Comment
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default IssueDetails;
