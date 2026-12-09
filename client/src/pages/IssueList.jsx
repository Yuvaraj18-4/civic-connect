import { useState, useEffect, useCallback } from 'react';
import api from '../api';
import { Link } from 'react-router-dom';
import { 
    FaMapMarkerAlt, 
    FaPlus, 
    FaSearch, 
    FaFilter, 
    FaTimes, 
    FaExclamationCircle,
    FaCheckCircle,
    FaTools,
    FaCalendarAlt,
    FaBuilding
} from 'react-icons/fa';

const IssueList = () => {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState({ category: '', status: '' });

    const fetchIssues = useCallback(async () => {
        const params = {};
        if (filter.category) params.category = filter.category;
        if (filter.status) params.status = filter.status;

        try {
            setLoading(true);
            const res = await api.get('/issues', { params });
            setIssues(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error('Error fetching issues:', error);
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        fetchIssues();
    }, [fetchIssues]);

    const getStatusBadge = (status) => {
        switch (status) {
            case 'New': 
                return <span className="badge badge-new"><FaExclamationCircle size={10} /> New</span>;
            case 'In Progress': 
                return <span className="badge badge-progress"><FaTools size={10} /> In Progress</span>;
            case 'Resolved': 
                return <span className="badge badge-resolved"><FaCheckCircle size={10} /> Resolved</span>;
            default: 
                return <span className="badge badge-slate">{status}</span>;
        }
    };

    // Client-side text filter over the retrieved issues
    const filteredIssues = issues.filter(issue => {
        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return (
            issue.title?.toLowerCase().includes(q) ||
            issue.description?.toLowerCase().includes(q) ||
            issue.location?.toLowerCase().includes(q) ||
            issue.department?.toLowerCase().includes(q)
        );
    });

    const hasActiveFilters = filter.category || filter.status || searchTerm;

    const clearAllFilters = () => {
        setFilter({ category: '', status: '' });
        setSearchTerm('');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {/* Header */}
            <div className="page-header">
                <div className="page-header-content">
                    <h1 className="page-title">Civic Issues & Reports</h1>
                    <p className="page-description">
                        Monitor public works, community safety, infrastructure requests, and official resolution updates.
                    </p>
                </div>
                <div className="page-actions">
                    <Link to="/report-issue" className="btn btn-primary">
                        <FaPlus size={13} /> Report an Issue
                    </Link>
                </div>
            </div>

            {/* Filter and Search Bar Card */}
            <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Search Input */}
                    <div style={{ flex: '2', minWidth: 'min(100%, 220px)', position: 'relative' }}>
                        <FaSearch size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                        <input
                            type="text"
                            className="form-control"
                            style={{ paddingLeft: '34px' }}
                            placeholder="Search by keywords, street, or department..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Category Select */}
                    <div style={{ flex: '1', minWidth: 'min(100%, 140px)' }}>
                        <select
                            className="form-select"
                            value={filter.category}
                            onChange={(e) => setFilter(prev => ({ ...prev, category: e.target.value }))}
                        >
                            <option value="">All Categories</option>
                            <option value="Road">Road & Pavements</option>
                            <option value="Water">Water & Drainage</option>
                            <option value="Electricity">Electricity & Lighting</option>
                            <option value="Garbage">Garbage & Sanitation</option>
                            <option value="Public Safety">Public Safety</option>
                            <option value="Other">Other Concerns</option>
                        </select>
                    </div>

                    {/* Status Select */}
                    <div style={{ flex: '1', minWidth: 'min(100%, 130px)' }}>
                        <select
                            className="form-select"
                            value={filter.status}
                            onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value }))}
                        >
                            <option value="">All Statuses</option>
                            <option value="New">New</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                        </select>
                    </div>

                    {/* Clear Button */}
                    {hasActiveFilters && (
                        <button
                            onClick={clearAllFilters}
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--slate-600)', display: 'flex', alignItems: 'center', gap: '4px' }}
                            title="Reset all search filters"
                        >
                            <FaTimes size={12} /> Clear Filters
                        </button>
                    )}
                </div>

                {/* Status Bar Count */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', fontSize: '0.85rem', color: 'var(--slate-500)' }}>
                    <span>Showing <strong>{filteredIssues.length}</strong> {filteredIssues.length === 1 ? 'issue' : 'issues'}</span>
                    {hasActiveFilters && (
                        <span style={{ color: 'var(--primary-600)', fontWeight: 600 }}>Active filters applied</span>
                    )}
                </div>
            </div>

            {/* Content List */}
            {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
                    {[1, 2, 3, 4, 5, 6].map(n => (
                        <div key={n} className="card" style={{ height: '320px', background: 'var(--slate-100)', opacity: 0.6 }} />
                    ))}
                </div>
            ) : filteredIssues.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">
                        <FaFilter size={24} />
                    </div>
                    <div className="empty-state-title">No issues found</div>
                    <div className="empty-state-text">
                        {hasActiveFilters 
                            ? 'No reported issues match your active search or filter criteria. Try adjusting your parameters.' 
                            : 'There are currently no civic reports submitted. Be the first to bring a local concern to light.'}
                    </div>
                    {hasActiveFilters ? (
                        <button onClick={clearAllFilters} className="btn btn-secondary btn-sm">Clear Filters</button>
                    ) : (
                        <Link to="/report-issue" className="btn btn-primary btn-sm">Report an Issue</Link>
                    )}
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
                    {filteredIssues.map(issue => (
                        <div 
                            key={issue.id} 
                            className="card card-interactive" 
                            style={{ 
                                display: 'flex', 
                                flexDirection: 'column',
                                overflow: 'hidden'
                            }}
                        >
                            {/* Image Banner / Placeholder */}
                            <div style={{ 
                                height: '180px', 
                                background: 'linear-gradient(135deg, var(--slate-100) 0%, var(--slate-200) 100%)', 
                                position: 'relative',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                {issue.image ? (
                                    <img 
                                        src={issue.image} 
                                        alt={issue.title} 
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                    />
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'var(--slate-400)', gap: '6px' }}>
                                        <FaExclamationCircle size={28} />
                                        <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>No Photo Attached</span>
                                    </div>
                                )}

                                {/* Category Tag in top left */}
                                <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
                                    <span style={{
                                        background: 'rgba(15, 23, 42, 0.75)',
                                        color: 'white',
                                        padding: '4px 10px',
                                        borderRadius: 'var(--radius-sm)',
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        letterSpacing: '0.03em',
                                        backdropFilter: 'blur(4px)'
                                    }}>
                                        {issue.category}
                                    </span>
                                </div>

                                {/* Status Tag in top right */}
                                <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
                                    {getStatusBadge(issue.status)}
                                </div>
                            </div>

                            {/* Card Body */}
                            <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: 'var(--slate-500)', marginBottom: '4px' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <FaBuilding size={11} /> {issue.department || 'Triage Assigned'}
                                        </span>
                                        <span>•</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <FaCalendarAlt size={11} /> {new Date(issue.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <h3 style={{
                                        fontSize: '1.1rem',
                                        fontWeight: 700,
                                        margin: '0 0 0.35rem 0',
                                        color: 'var(--slate-900)',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis'
                                    }}>
                                        <Link to={`/issues/${issue.id}`} style={{ color: 'inherit' }}>
                                            {issue.title}
                                        </Link>
                                    </h3>

                                    <p style={{
                                        fontSize: '0.88rem',
                                        color: 'var(--slate-600)',
                                        margin: 0,
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden',
                                        lineHeight: 1.5
                                    }}>
                                        {issue.description}
                                    </p>
                                </div>

                                <div style={{ 
                                    marginTop: 'auto', 
                                    paddingTop: '0.85rem', 
                                    borderTop: '1px solid var(--border-color)', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'space-between',
                                    gap: '8px',
                                    flexWrap: 'wrap'
                                }}>
                                    <div style={{ 
                                        fontSize: '0.8rem', 
                                        color: 'var(--slate-500)', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '5px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        flex: '1',
                                        minWidth: '120px'
                                    }}>
                                        <FaMapMarkerAlt size={12} color="var(--slate-400)" style={{ flexShrink: 0 }} />
                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{issue.location || 'Location Not Set'}</span>
                                    </div>

                                    <Link 
                                        to={`/issues/${issue.id}`} 
                                        className="btn btn-secondary btn-sm"
                                        style={{ fontSize: '0.825rem', flexShrink: 0 }}
                                    >
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default IssueList;
