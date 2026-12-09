import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { 
    FaArrowLeft, 
    FaThumbsUp, 
    FaComments, 
    FaUser, 
    FaClock, 
    FaPaperPlane, 
    FaShieldAlt,
    FaShareAlt,
    FaExclamationTriangle
} from 'react-icons/fa';

const TopicDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [topic, setTopic] = useState(null);
    const [newComment, setNewComment] = useState('');
    const [submittingComment, setSubmittingComment] = useState(false);
    const [isUpvoted, setIsUpvoted] = useState(false);
    const [copiedShare, setCopiedShare] = useState(false);
    const [error, setError] = useState('');

    const fetchTopic = useCallback(async () => {
        try {
            const res = await api.get(`/forum/topics/${id}`);
            setTopic(res.data);
        } catch (err) {
            console.error('Error fetching topic:', err);
        }
    }, [id]);

    useEffect(() => {
        fetchTopic();
    }, [fetchTopic]);

    const handleUpvote = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        try {
            const res = await api.post(`/forum/topics/${id}/upvote`);
            setIsUpvoted(true);
            setTopic(prev => ({ ...prev, upvotes: res.data.upvotes }));
        } catch (err) {
            console.error('Error upvoting topic:', err);
        }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSubmittingComment(true);
        setError('');
        try {
            await api.post(`/forum/topics/${id}/comments`, { content: newComment.trim() });
            setNewComment('');
            fetchTopic();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || 'Failed to post reply');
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

    if (!topic) {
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
                <p style={{ fontWeight: 600 }}>Loading discussion thread...</p>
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
        <div style={{ maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Navigation Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <Link 
                    to="/forum" 
                    className="btn btn-ghost btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--slate-600)', fontWeight: 600 }}
                >
                    <FaArrowLeft size={12} /> Back to Forum
                </Link>

                <button
                    onClick={handleShare}
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                    <FaShareAlt size={12} /> {copiedShare ? 'Link Copied!' : 'Share Discussion'}
                </button>
            </div>

            {/* Topic Discussion Header Card */}
            <article className="card card-padding">
                <div style={{ display: 'flex', gap: 'clamp(0.75rem, 3vw, 1.25rem)', alignItems: 'flex-start' }}>
                    {/* Upvote Pill */}
                    <button
                        onClick={handleUpvote}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '10px 14px',
                            borderRadius: 'var(--radius-md)',
                            border: isUpvoted ? '1px solid var(--primary-400)' : '1px solid var(--border-color)',
                            background: isUpvoted ? 'var(--primary-50)' : 'var(--slate-50)',
                            color: isUpvoted ? 'var(--primary-700)' : 'var(--slate-600)',
                            cursor: 'pointer',
                            minWidth: '58px',
                            transition: 'all 0.15s ease',
                            flexShrink: 0
                        }}
                        title="Upvote this discussion"
                    >
                        <FaThumbsUp size={16} color={isUpvoted ? 'var(--primary-600)' : 'var(--slate-400)'} />
                        <span style={{ fontSize: '0.95rem', fontWeight: 800, marginTop: '4px' }}>
                            {topic.upvotes || 0}
                        </span>
                    </button>

                    {/* Topic Main Body */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <h1 style={{ fontSize: 'clamp(1.25rem, 3.5vw, 1.75rem)', fontWeight: 800, margin: '0 0 0.75rem 0', color: 'var(--slate-900)', letterSpacing: '-0.025em' }}>
                            {topic.title}
                        </h1>

                        <p style={{ fontSize: '1rem', lineHeight: 1.7, color: 'var(--slate-700)', whiteSpace: 'pre-wrap', margin: '0 0 1.25rem 0' }}>
                            {topic.description}
                        </p>

                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px', 
                            fontSize: '0.85rem', 
                            color: 'var(--slate-500)',
                            paddingTop: '0.75rem',
                            borderTop: '1px solid var(--border-color)',
                            flexWrap: 'wrap'
                        }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600, color: 'var(--slate-700)' }}>
                                <FaUser size={12} color="var(--primary-600)" />
                                {topic.author?.name || 'Citizen'}
                            </span>
                            <span>•</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <FaClock size={12} />
                                {new Date(topic.createdAt).toLocaleString(undefined, { 
                                    month: 'short', 
                                    day: 'numeric', 
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                    </div>
                </div>
            </article>

            {/* Replies Section Card */}
            <div className="card card-padding">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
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
                            Community Discussion ({topic.Comments?.length || 0})
                        </h2>
                        <p style={{ fontSize: '0.85rem', color: 'var(--slate-500)', margin: 0 }}>
                            Public perspectives and neighbor thoughts
                        </p>
                    </div>
                </div>

                {/* Comment List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                    {(!topic.Comments || topic.Comments.length === 0) ? (
                        <div style={{
                            padding: '2rem',
                            textAlign: 'center',
                            background: 'var(--slate-50)',
                            borderRadius: 'var(--radius-md)',
                            color: 'var(--slate-500)',
                            fontSize: '0.9rem'
                        }}>
                            No replies yet. Be the first to join this conversation!
                        </div>
                    ) : (
                        topic.Comments.map(comment => {
                            const isOfficial = comment.author?.role === 'Admin';

                            return (
                                <div
                                    key={comment.id}
                                    style={{
                                        padding: '1.15rem',
                                        borderRadius: 'var(--radius-md)',
                                        background: isOfficial ? 'var(--success-bg)' : 'var(--slate-50)',
                                        border: isOfficial ? '1px solid var(--success-border)' : '1px solid var(--border-color)',
                                        borderLeft: isOfficial ? '4px solid var(--success-main)' : '4px solid var(--slate-300)'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '6px' }}>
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
                                                    <FaShieldAlt size={10} /> City Official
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

                                    <p style={{ margin: 0, color: 'var(--slate-800)', whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: '0.92rem' }}>
                                        {comment.content}
                                    </p>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Reply Form */}
                {user ? (
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                        <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--slate-800)' }}>
                            Share your perspective
                        </h4>

                        {error && (
                            <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                                <FaExclamationTriangle size={14} /> {error}
                            </div>
                        )}

                        <form onSubmit={handleComment}>
                            <div className="form-group">
                                <textarea
                                    className="form-control"
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Write a constructive, respectful response..."
                                    rows="3"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submittingComment || !newComment.trim()}
                                className="btn btn-primary"
                            >
                                <FaPaperPlane size={12} /> {submittingComment ? 'Posting...' : 'Post Reply'}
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
                            <div style={{ fontWeight: 700, color: 'var(--slate-800)', fontSize: '0.95rem' }}>Join the conversation</div>
                            <div style={{ color: 'var(--slate-500)', fontSize: '0.85rem' }}>Sign in with your citizen account to share ideas and reply.</div>
                        </div>
                        <Link to="/login" className="btn btn-primary btn-sm">
                            Sign In to Reply
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TopicDetails;
