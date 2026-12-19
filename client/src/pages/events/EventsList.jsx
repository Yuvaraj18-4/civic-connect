import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchEvents as getEvents, createEvent, markEventInterested } from '../../services/eventService';
import useAuth from '../../hooks/useAuth';
import { 
    FaCalendarAlt, 
    FaMapMarkerAlt, 
    FaPlus, 
    FaThumbsUp, 
    FaClock, 
    FaTimes, 
    FaShieldAlt,
    FaExclamationTriangle
} from 'react-icons/fa';

const EventsList = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newEvent, setNewEvent] = useState({ title: '', description: '', date: '', venue: '' });
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [interestedEvents, setInterestedEvents] = useState({});
    const [pendingRsvp, setPendingRsvp] = useState({});
    const [error, setError] = useState('');

    const fetchEvents = useCallback(async () => {
        try {
            setLoading(true);
            const res = await getEvents();
            const list = Array.isArray(res.data) ? res.data : [];
            setEvents(list);
            const initialInterested = {};
            list.forEach(ev => {
                if (ev.userInterested) initialInterested[ev.id] = true;
            });
            setInterestedEvents(initialInterested);
        } catch (err) {
            console.error('Error fetching events:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await createEvent(newEvent);
            setNewEvent({ title: '', description: '', date: '', venue: '' });
            setShowForm(false);
            fetchEvents();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || 'Failed to create event. City official privileges required.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleInterested = async (eventId) => {
        if (!user) {
            navigate('/login');
            return;
        }
        if (pendingRsvp[eventId]) return;

        try {
            setError('');
            setPendingRsvp(prev => ({ ...prev, [eventId]: true }));
            const res = await markEventInterested(eventId);
            const isNowInterested = res.data.interested ?? true;
            setInterestedEvents(prev => ({ ...prev, [eventId]: isNowInterested }));
            setEvents(prev =>
                prev.map(ev => ev.id === eventId ? { ...ev, interested_count: res.data.interested_count } : ev)
            );
        } catch (err) {
            console.error('Error updating interested status:', err);
            setError(err.response?.data?.error || 'Failed to update RSVP status.');
        } finally {
            setPendingRsvp(prev => ({ ...prev, [eventId]: false }));
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {/* Page Header */}
            <div className="page-header">
                <div className="page-header-content">
                    <h1 className="page-title">Community & Municipal Events</h1>
                    <p className="page-description">
                        Town hall hearings, green neighborhood clean-ups, ward forums, and public workshops.
                    </p>
                </div>
                <div className="page-actions">
                    {user?.role === 'Admin' && (
                        <button 
                            onClick={() => setShowForm(!showForm)} 
                            className="btn btn-primary"
                        >
                            {showForm ? <><FaTimes size={13} /> Cancel</> : <><FaPlus size={13} /> Schedule Official Event</>}
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="alert alert-danger">
                    <FaExclamationTriangle size={14} /> {error}
                </div>
            )}

            {/* Event Creation Form (Admins Only) */}
            {showForm && (
                <div className="card card-padding" style={{ border: '2px solid var(--primary-300)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                        <div>
                            <span style={{ 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                gap: '4px', 
                                fontSize: '0.75rem', 
                                fontWeight: 700, 
                                background: 'var(--primary-50)', 
                                color: 'var(--primary-700)', 
                                padding: '2px 8px', 
                                borderRadius: 'var(--radius-full)',
                                marginBottom: '4px' 
                            }}>
                                <FaShieldAlt size={10} /> Official Municipal Dispatch
                            </span>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '4px 0 0 0' }}>Schedule Civic Event</h2>
                        </div>
                        <button onClick={() => setShowForm(false)} className="btn btn-ghost btn-sm" style={{ padding: '6px' }}>
                            <FaTimes size={14} />
                        </button>
                    </div>

                    <form onSubmit={handleCreateEvent} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Event Title <span className="required">*</span></label>
                            <input
                                type="text"
                                className="form-control"
                                value={newEvent.title}
                                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                                placeholder="e.g. Annual Ward 4 Budget Review & Citizen Q&A"
                                required
                            />
                        </div>

                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Description & Agenda <span className="required">*</span></label>
                            <textarea
                                className="form-control"
                                value={newEvent.description}
                                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                                rows="3"
                                placeholder="Detail the agenda, speakers, objectives, and what attendees should bring..."
                                required
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">Date & Time <span className="required">*</span></label>
                                <input
                                    type="datetime-local"
                                    className="form-control"
                                    value={newEvent.date}
                                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">Venue / Meeting Location</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={newEvent.venue}
                                    onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                                    placeholder="e.g. Municipal Hall Conference Room B"
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                            <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary" style={{ flex: '1 1 auto', minWidth: '90px', textAlign: 'center' }}>
                                Cancel
                            </button>
                            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ flex: '2 1 auto', minWidth: '160px' }}>
                                {submitting ? 'Creating Event...' : 'Publish Official Event'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Events Grid */}
            {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
                    {[1, 2, 3].map(n => (
                        <div key={n} className="card" style={{ height: '260px', background: 'var(--slate-100)', opacity: 0.6 }} />
                    ))}
                </div>
            ) : events.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">
                        <FaCalendarAlt size={24} />
                    </div>
                    <div className="empty-state-title">No upcoming events scheduled</div>
                    <div className="empty-state-text">
                        Municipal hearings and neighborhood community drives will appear here once scheduled.
                    </div>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
                    {events.map(event => {
                        const eventDate = new Date(event.date);
                        const isInterested = interestedEvents[event.id];

                        return (
                            <div 
                                key={event.id} 
                                className="card card-interactive" 
                                style={{ 
                                    display: 'flex', 
                                    flexDirection: 'column', 
                                    overflow: 'hidden'
                                }}
                            >
                                {/* Header Color Banner */}
                                <div style={{ 
                                    background: 'linear-gradient(135deg, var(--slate-900) 0%, #1e293b 100%)', 
                                    padding: '1.5rem', 
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '16px',
                                    position: 'relative'
                                }}>
                                    <div style={{
                                        width: '58px',
                                        height: '62px',
                                        borderRadius: 'var(--radius-md)',
                                        background: 'rgba(255, 255, 255, 0.12)',
                                        border: '1px solid rgba(255, 255, 255, 0.25)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                        backdropFilter: 'blur(4px)'
                                    }}>
                                        <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#c7d2fe' }}>
                                            {eventDate.toLocaleString('default', { month: 'short' })}
                                        </span>
                                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', lineHeight: 1 }}>
                                            {eventDate.getDate()}
                                        </span>
                                    </div>

                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <h3 style={{ 
                                            fontSize: '1.15rem', 
                                            fontWeight: 700, 
                                            margin: '0 0 4px 0', 
                                            color: 'white',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            {event.title}
                                        </h3>
                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <FaClock size={11} /> {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>

                                {/* Body */}
                                <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--slate-600)', fontWeight: 500 }}>
                                        <FaMapMarkerAlt size={12} color="var(--primary-600)" />
                                        <span>{event.venue || 'Venue to be announced'}</span>
                                    </div>

                                    <p style={{ 
                                        fontSize: '0.9rem', 
                                        color: 'var(--slate-600)', 
                                        lineHeight: 1.5,
                                        margin: '0 0 1rem 0',
                                        display: '-webkit-box',
                                        WebkitLineClamp: 3,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden',
                                        flex: 1
                                    }}>
                                        {event.description}
                                    </p>

                                    <div style={{ 
                                        marginTop: 'auto', 
                                        paddingTop: '0.85rem', 
                                        borderTop: '1px solid var(--border-color)', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'space-between',
                                        gap: '10px',
                                        flexWrap: 'wrap'
                                    }}>
                                        <button
                                            onClick={() => handleInterested(event.id)}
                                            disabled={!!pendingRsvp[event.id]}
                                            className={`btn btn-sm ${isInterested ? 'btn-primary' : 'btn-secondary'}`}
                                            style={{ flex: '1 1 auto', minWidth: '130px' }}
                                            title={isInterested ? 'Click to cancel RSVP' : 'Mark yourself as interested'}
                                        >
                                            <FaThumbsUp size={12} /> {isInterested ? 'Attending' : 'RSVP Interested'}
                                        </button>

                                        {(event.interested_count > 0 || isInterested) && (
                                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--slate-500)', whiteSpace: 'nowrap' }}>
                                                {event.interested_count || 1} going
                                            </span>
                                        )}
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

export default EventsList;
