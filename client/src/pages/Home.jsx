import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { fetchIssues } from '../services/issueService';
import { fetchEvents, markEventInterested } from '../services/eventService';
import StatusBadge from '../components/common/StatusBadge';
import { formatLongDate } from '../utils/dateUtils';
import { 
    FaMapMarkerAlt, 
    FaCalendarCheck, 
    FaThumbsUp, 
    FaPlusCircle, 
    FaArrowRight, 
    FaExclamationCircle,
    FaCheckCircle,
    FaCalendarAlt,
    FaClock
} from 'react-icons/fa';

const Home = () => {
    const { user } = useAuth();
    const [recentIssues, setRecentIssues] = useState([]);
    const [upcomingEvents, setUpcomingEvents] = useState([]);
    const [interestedEvents, setInterestedEvents] = useState({});
    const [pendingRsvp, setPendingRsvp] = useState({});
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [issuesRes, eventsRes] = await Promise.all([
                fetchIssues({ limit: 4 }),
                fetchEvents({ limit: 3 })
            ]);
            setRecentIssues(Array.isArray(issuesRes.data) ? issuesRes.data.slice(0, 4) : []);
            const eventsList = Array.isArray(eventsRes.data) ? eventsRes.data.slice(0, 3) : [];
            setUpcomingEvents(eventsList);
            const initialInterested = {};
            eventsList.forEach(ev => {
                if (ev.userInterested) initialInterested[ev.id] = true;
            });
            setInterestedEvents(initialInterested);
        } catch (error) {
            console.error('Error fetching home data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleInterested = async (eventId) => {
        if (pendingRsvp[eventId]) return;
        try {
            setPendingRsvp(prev => ({ ...prev, [eventId]: true }));
            const res = await markEventInterested(eventId);
            const isNowInterested = res.data.interested ?? true;
            setInterestedEvents(prev => ({ ...prev, [eventId]: isNowInterested }));
            setUpcomingEvents(prev =>
                prev.map(ev => ev.id === eventId ? { ...ev, interested_count: res.data.interested_count } : ev)
            );
        } catch (error) {
            console.error('Error updating interested status:', error);
        } finally {
            setPendingRsvp(prev => ({ ...prev, [eventId]: false }));
        }
    };

    const todayDate = formatLongDate(new Date());

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Hero Civic Welcome Banner */}
            <div style={{
                background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                color: 'white',
                borderRadius: 'var(--radius-xl)',
                padding: 'clamp(1.25rem, 5vw, 2.5rem)',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.25)'
            }}>
                <div style={{
                    position: 'absolute',
                    top: '-40px',
                    right: '-40px',
                    width: '260px',
                    height: '260px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0) 70%)',
                    pointerEvents: 'none'
                }} />

                <div style={{ position: 'relative', zIndex: 1, maxWidth: '720px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '4px 12px', background: 'rgba(255,255,255,0.1)', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, color: '#c7d2fe', marginBottom: '1rem', backdropFilter: 'blur(4px)' }}>
                        <span>📍 City Pulse</span>
                        <span>•</span>
                        <span>{todayDate}</span>
                    </div>

                    <h1 style={{ color: 'white', fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', fontWeight: 800, margin: '0 0 0.75rem 0', letterSpacing: '-0.025em' }}>
                        Welcome back, {user?.name || 'Citizen'}!
                    </h1>

                    <p style={{ color: '#cbd5e1', fontSize: 'clamp(0.92rem, 1.8vw, 1.05rem)', margin: '0 0 1.5rem 0', lineHeight: 1.6 }}>
                        Track neighborhood repairs, participate in civic events, and help make our municipality safer and better together.
                    </p>

                    <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                        <Link to="/report-issue" className="btn btn-primary" style={{ padding: '0.75rem 1.4rem', minHeight: '44px' }}>
                            <FaPlusCircle size={15} /> Report New Issue
                        </Link>
                        <Link to="/issues" className="btn btn-secondary" style={{ padding: '0.75rem 1.4rem', background: 'rgba(255, 255, 255, 0.1)', color: 'white', borderColor: 'rgba(255,255,255,0.2)', minHeight: '44px' }}>
                            Explore Issues &rarr;
                        </Link>
                    </div>
                </div>
            </div>

            {/* Core Action Pillars */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                gap: '1.25rem'
            }}>
                <Link to="/report-issue" className="card card-interactive card-padding" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: 'var(--radius-md)',
                        background: '#e0e7ff',
                        color: 'var(--primary-600)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.2rem'
                    }}>
                        <FaMapMarkerAlt />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.35rem 0' }}>Report Civic Issue</h3>
                        <p style={{ fontSize: '0.88rem', color: 'var(--slate-500)', margin: 0 }}>
                            Spot a pothole, broken streetlight, or leak? Submit with photos & coordinates in seconds.
                        </p>
                    </div>
                    <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-600)' }}>
                        File a Report <FaArrowRight size={12} />
                    </div>
                </Link>

                <Link to="/issues" className="card card-interactive card-padding" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: 'var(--radius-md)',
                        background: '#ecfdf5',
                        color: '#059669',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.2rem'
                    }}>
                        <FaCheckCircle />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.35rem 0' }}>Monitor Progress</h3>
                        <p style={{ fontSize: '0.88rem', color: 'var(--slate-500)', margin: 0 }}>
                            Track department assignments, status milestones, and official municipal responses.
                        </p>
                    </div>
                    <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700, color: '#059669' }}>
                        View All Issues <FaArrowRight size={12} />
                    </div>
                </Link>

                <Link to="/events" className="card card-interactive card-padding" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: 'var(--radius-md)',
                        background: '#f5f3ff',
                        color: '#7c3aed',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.2rem'
                    }}>
                        <FaCalendarCheck />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.35rem 0' }}>Community Events</h3>
                        <p style={{ fontSize: '0.88rem', color: 'var(--slate-500)', margin: 0 }}>
                            Join local town halls, volunteer clean-up initiatives, and neighborhood meetings.
                        </p>
                    </div>
                    <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700, color: '#7c3aed' }}>
                        Browse Calendar <FaArrowRight size={12} />
                    </div>
                </Link>
            </div>

            {/* Split Content: Recent Issues & Upcoming Events */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.75rem' }}>
                {/* Recent Issues Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Recent Community Reports</h2>
                            <p style={{ fontSize: '0.85rem', color: 'var(--slate-500)', margin: 0 }}>Latest issues reported by neighbors</p>
                        </div>
                        <Link to="/issues" className="btn btn-ghost btn-sm" style={{ color: 'var(--primary-600)', fontWeight: 700 }}>
                            View all &rarr;
                        </Link>
                    </div>

                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[1, 2, 3].map(i => (
                                <div key={i} className="card" style={{ padding: '16px', height: '80px', background: 'var(--slate-100)', opacity: 0.6 }} />
                            ))}
                        </div>
                    ) : recentIssues.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">
                                <FaExclamationCircle size={24} />
                            </div>
                            <div className="empty-state-title">No issues reported yet</div>
                            <div className="empty-state-text">Everything looks clear in your neighborhood! Report the first issue if you see one.</div>
                            <Link to="/report-issue" className="btn btn-primary btn-sm">Report Issue</Link>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {recentIssues.map(issue => (
                                <Link
                                    key={issue.id}
                                    to={`/issues/${issue.id}`}
                                    className="card card-interactive"
                                    style={{
                                        display: 'flex',
                                        gap: '14px',
                                        padding: '14px',
                                        alignItems: 'center',
                                        textDecoration: 'none',
                                        color: 'inherit'
                                    }}
                                >
                                    <div style={{
                                        width: '64px',
                                        height: '64px',
                                        borderRadius: 'var(--radius-md)',
                                        overflow: 'hidden',
                                        flexShrink: 0,
                                        background: 'var(--slate-100)',
                                        border: '1px solid var(--border-color)',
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
                                            <FaExclamationCircle color="var(--slate-300)" size={22} />
                                        )}
                                    </div>

                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                {issue.category}
                                            </span>
                                            <StatusBadge status={issue.status} />
                                        </div>

                                        <h4 style={{
                                            fontSize: '0.98rem',
                                            fontWeight: 700,
                                            margin: '0 0 4px 0',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            color: 'var(--slate-900)'
                                        }}>
                                            {issue.title}
                                        </h4>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                                            <FaMapMarkerAlt size={11} color="var(--slate-400)" />
                                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {issue.location || 'Location unspecified'}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Upcoming Events Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Upcoming Local Events</h2>
                            <p style={{ fontSize: '0.85rem', color: 'var(--slate-500)', margin: 0 }}>Participate in municipal gatherings</p>
                        </div>
                        <Link to="/events" className="btn btn-ghost btn-sm" style={{ color: 'var(--primary-600)', fontWeight: 700 }}>
                            View all &rarr;
                        </Link>
                    </div>

                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[1, 2].map(i => (
                                <div key={i} className="card" style={{ padding: '16px', height: '100px', background: 'var(--slate-100)', opacity: 0.6 }} />
                            ))}
                        </div>
                    ) : upcomingEvents.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">
                                <FaCalendarAlt size={24} />
                            </div>
                            <div className="empty-state-title">No upcoming events scheduled</div>
                            <div className="empty-state-text">Check back soon for city hall hearings, ward meetings, and green volunteer drives.</div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {upcomingEvents.map(event => {
                                const eventDate = new Date(event.date);
                                const isInterested = interestedEvents[event.id];

                                return (
                                    <div key={event.id} className="card" style={{ padding: '16px' }}>
                                        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                                            {/* Date Pill Box */}
                                            <div style={{
                                                width: '54px',
                                                height: '58px',
                                                borderRadius: 'var(--radius-md)',
                                                background: 'linear-gradient(180deg, var(--primary-50) 0%, #ffffff 100%)',
                                                border: '1px solid var(--primary-200)',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0,
                                                boxShadow: 'var(--shadow-xs)'
                                            }}>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary-600)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                    {eventDate.toLocaleString('default', { month: 'short' })}
                                                </span>
                                                <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--slate-900)', lineHeight: 1 }}>
                                                    {eventDate.getDate()}
                                                </span>
                                            </div>

                                            {/* Event Info */}
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--slate-900)' }}>
                                                    {event.title}
                                                </h4>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8rem', color: 'var(--slate-500)', marginBottom: '8px', flexWrap: 'wrap' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        <FaClock size={11} /> {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        <FaMapMarkerAlt size={11} /> {event.venue || 'Venue TBA'}
                                                    </span>
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
                                                    <button
                                                        onClick={() => handleInterested(event.id)}
                                                        disabled={!!pendingRsvp[event.id]}
                                                        className={`btn btn-sm ${isInterested ? 'btn-primary' : 'btn-secondary'}`}
                                                    >
                                                        <FaThumbsUp size={11} /> {isInterested ? 'Attending' : 'RSVP Interested'}
                                                    </button>
                                                    {(event.interested_count > 0 || isInterested) && (
                                                        <span style={{ fontSize: '0.8rem', color: 'var(--slate-500)', fontWeight: 600 }}>
                                                            {event.interested_count || 1} neighbor{event.interested_count === 1 ? '' : 's'} going
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Home;
