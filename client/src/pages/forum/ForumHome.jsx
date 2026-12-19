import { useState, useEffect, useCallback } from 'react';
import { fetchTopics as getTopics, createTopic, upvoteTopic } from '../../services/forumService';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { 
    FaComments, 
    FaThumbsUp, 
    FaPlus, 
    FaSearch, 
    FaUser, 
    FaClock, 
    FaTimes,
    FaPaperPlane,
    FaExclamationTriangle
} from 'react-icons/fa';

const ForumHome = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [newTopic, setNewTopic] = useState({ title: '', description: '' });
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [upvotedMap, setUpvotedMap] = useState({});
    const [pendingVotes, setPendingVotes] = useState({});
    const [error, setError] = useState('');

    const fetchTopics = useCallback(async () => {
        try {
            setLoading(true);
            const res = await getTopics();
            const list = Array.isArray(res.data) ? res.data : [];
            setTopics(list);
            const initialVotes = {};
            list.forEach(t => {
                if (t.userUpvoted) initialVotes[t.id] = true;
            });
            setUpvotedMap(initialVotes);
        } catch (err) {
            console.error('Error fetching topics:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTopics();
    }, [fetchTopics]);

    const handleCreateTopic = async (e) => {
        e.preventDefault();
        if (!newTopic.title.trim() || !newTopic.description.trim()) return;

        setError('');
        setSubmitting(true);
        try {
            await createTopic({
                title: newTopic.title.trim(),
                description: newTopic.description.trim()
            });
            setNewTopic({ title: '', description: '' });
            setShowForm(false);
            fetchTopics();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || 'Failed to publish new topic.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpvote = async (topicId) => {
        if (!user) {
            navigate('/login');
            return;
        }
        if (pendingVotes[topicId]) return;

        try {
            setPendingVotes(prev => ({ ...prev, [topicId]: true }));
            const res = await upvoteTopic(topicId);
            const isNowUpvoted = res.data.upvoted ?? true;
            setUpvotedMap(prev => ({ ...prev, [topicId]: isNowUpvoted }));
            setTopics(prev =>
                prev.map(t => t.id === topicId ? { ...t, upvotes: res.data.upvotes } : t)
            );
        } catch (err) {
            console.error('Error upvoting topic:', err);
        } finally {
            setPendingVotes(prev => ({ ...prev, [topicId]: false }));
        }
    };

    const filteredTopics = topics.filter(t => {
        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return t.title?.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q) || t.author?.name?.toLowerCase().includes(q);
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {/* Page Header */}
            <div className="page-header">
                <div className="page-header-content">
                    <h1 className="page-title">Community Discussion Forum</h1>
                    <p className="page-description">
                        Exchange neighborhood ideas, discuss local policy proposals, organize clean-ups, and connect with fellow residents.
                    </p>
                </div>
                <div className="page-actions">
                    <button
                        onClick={() => {
                            if (!user) {
                                navigate('/login');
                                return;
                            }
                            setShowForm(!showForm);
                        }}
                        className="btn btn-primary"
                    >
                        {showForm ? <><FaTimes size={13} /> Close Form</> : <><FaPlus size={13} /> Start Discussion</>}
                    </button>
                </div>
            </div>

            {/* Topic Creation Card (Expandable) */}
            {showForm && (
                <div className="card card-padding" style={{ background: 'var(--surface-card)', border: '2px solid var(--primary-300)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px 0' }}>Start a New Conversation</h2>
                            <p style={{ fontSize: '0.88rem', color: 'var(--slate-500)', margin: 0 }}>
                                Propose an idea, share information, or start a productive civic dialogue.
                            </p>
                        </div>
                        <button onClick={() => setShowForm(false)} className="btn btn-ghost btn-sm" style={{ padding: '6px' }}>
                            <FaTimes size={14} />
                        </button>
                    </div>

                    {error && (
                        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                            <FaExclamationTriangle size={14} /> {error}
                        </div>
                    )}

                    <form onSubmit={handleCreateTopic} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">
                                Topic Title <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                value={newTopic.title}
                                onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                                placeholder="e.g. Proposition to expand weekend farmers market hours"
                                required
                            />
                        </div>

                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">
                                Discussion Details <span className="required">*</span>
                            </label>
                            <textarea
                                className="form-control"
                                value={newTopic.description}
                                onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })}
                                placeholder="Provide background, proposed solution, questions for neighbors..."
                                rows="4"
                                required
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                            <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary" style={{ flex: '1 1 auto', minWidth: '90px', textAlign: 'center' }}>
                                Cancel
                            </button>
                            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ flex: '2 1 auto', minWidth: '150px' }}>
                                <FaPaperPlane size={12} /> {submitting ? 'Publishing...' : 'Publish Topic'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Search Bar */}
            <div className="card" style={{ padding: '1rem' }}>
                <div style={{ position: 'relative' }}>
                    <FaSearch size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                    <input
                        type="text"
                        className="form-control"
                        style={{ paddingLeft: '38px' }}
                        placeholder="Search forum topics, discussions, or authors..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Topics List */}
            {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {[1, 2, 3, 4].map(n => (
                        <div key={n} className="card" style={{ height: '110px', background: 'var(--slate-100)', opacity: 0.6 }} />
                    ))}
                </div>
            ) : filteredTopics.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">
                        <FaComments size={24} />
                    </div>
                    <div className="empty-state-title">No conversations found</div>
                    <div className="empty-state-text">
                        {searchTerm ? 'No discussions matched your search term.' : 'Be the first neighbor to spark a dialogue!'}
                    </div>
                    {searchTerm ? (
                        <button onClick={() => setSearchTerm('')} className="btn btn-secondary btn-sm">Clear Search</button>
                    ) : (
                        <button
                            onClick={() => {
                                if (!user) {
                                    navigate('/login');
                                    return;
                                }
                                setShowForm(true);
                            }}
                            className="btn btn-primary btn-sm"
                        >
                            Start First Topic
                        </button>
                    )}
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {filteredTopics.map(topic => {
                        const isUpvoted = upvotedMap[topic.id];

                        return (
                            <div 
                                key={topic.id} 
                                className="card card-interactive" 
                                style={{ padding: '1.25rem' }}
                            >
                                <div style={{ display: 'flex', gap: 'clamp(0.75rem, 3vw, 1.25rem)', alignItems: 'flex-start' }}>
                                    {/* Upvote Pill */}
                                    <button
                                        onClick={() => handleUpvote(topic.id)}
                                        disabled={!!pendingVotes[topic.id]}
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: '8px 12px',
                                            borderRadius: 'var(--radius-md)',
                                            border: isUpvoted ? '1px solid var(--primary-400)' : '1px solid var(--border-color)',
                                            background: isUpvoted ? 'var(--primary-50)' : 'var(--slate-50)',
                                            color: isUpvoted ? 'var(--primary-700)' : 'var(--slate-600)',
                                            cursor: 'pointer',
                                            minWidth: '54px',
                                            transition: 'all 0.15s ease',
                                            flexShrink: 0
                                        }}
                                        title="Upvote this conversation"
                                    >
                                        <FaThumbsUp size={14} color={isUpvoted ? 'var(--primary-600)' : 'var(--slate-400)'} />
                                        <span style={{ fontSize: '0.85rem', fontWeight: 800, marginTop: '4px' }}>
                                            {topic.upvotes || 0}
                                        </span>
                                    </button>

                                    {/* Topic Summary */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <h3 style={{ 
                                            fontSize: '1.15rem', 
                                            fontWeight: 700, 
                                            margin: '0 0 0.35rem 0',
                                            color: 'var(--slate-900)'
                                        }}>
                                            <Link to={`/forum/${topic.id}`} style={{ color: 'inherit' }}>
                                                {topic.title}
                                            </Link>
                                        </h3>

                                        <p style={{ 
                                            fontSize: '0.9rem', 
                                            color: 'var(--slate-600)', 
                                            margin: '0 0 0.75rem 0',
                                            lineHeight: 1.5,
                                            display: '-webkit-box',
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden'
                                        }}>
                                            {topic.description}
                                        </p>

                                        <div style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: '12px', 
                                            fontSize: '0.8rem', 
                                            color: 'var(--slate-400)',
                                            flexWrap: 'wrap'
                                        }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--slate-600)', fontWeight: 600 }}>
                                                <FaUser size={11} color="var(--primary-600)" />
                                                {topic.author?.name || 'Citizen'}
                                            </span>
                                            <span>•</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                <FaClock size={11} />
                                                {new Date(topic.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </span>
                                            <span>•</span>
                                            <Link 
                                                to={`/forum/${topic.id}`} 
                                                style={{ 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    gap: '5px', 
                                                    color: 'var(--primary-600)',
                                                    fontWeight: 600
                                                }}
                                            >
                                                <FaComments size={12} />
                                                <span>{topic.Comments?.length || 0} {topic.Comments?.length === 1 ? 'reply' : 'replies'}</span>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ForumHome;
