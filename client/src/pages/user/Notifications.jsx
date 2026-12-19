import { useState, useEffect, useCallback } from 'react';
import { FaBell, FaCheck, FaCheckDouble, FaCircle, FaInfoCircle } from 'react-icons/fa';
import { fetchNotifications as getNotifications, markNotificationRead, markAllNotificationsRead } from '../../services/notificationService';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // 'all' | 'unread'

    const fetchNotifications = useCallback(async () => {
        try {
            setLoading(true);
            const res = await getNotifications();
            if (res.data) {
                setNotifications(res.data.notifications || []);
                setUnreadCount(res.data.unreadCount || 0);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const handleMarkAsRead = async (id) => {
        try {
            await markNotificationRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
            window.dispatchEvent(new Event('notifications-updated'));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await markAllNotificationsRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
            window.dispatchEvent(new Event('notifications-updated'));
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    const filteredNotifications = filter === 'unread'
        ? notifications.filter(n => !n.read)
        : notifications;

    return (
        <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Header */}
            <div className="page-header" style={{ marginBottom: 0 }}>
                <div className="page-header-content">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: 'var(--radius-md)',
                            background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            boxShadow: '0 4px 10px rgba(79, 70, 229, 0.25)',
                            flexShrink: 0
                        }}>
                            <FaBell size={18} />
                        </div>
                        <div>
                            <h1 className="page-title" style={{ fontSize: '1.6rem' }}>Civic Notifications</h1>
                            <p className="page-description">
                                Official updates on your reported issues, city notices, and community gatherings.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="page-actions">
                    {unreadCount > 0 && (
                        <button
                            onClick={handleMarkAllAsRead}
                            className="btn btn-secondary btn-sm"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                            <FaCheckDouble size={12} /> Mark all read
                        </button>
                    )}
                </div>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '8px' }}>
                <button
                    onClick={() => setFilter('all')}
                    style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-full)',
                        border: '1px solid',
                        borderColor: filter === 'all' ? 'var(--primary-600)' : 'var(--border-color)',
                        fontSize: '0.825rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: filter === 'all' ? 'var(--primary-600)' : 'white',
                        color: filter === 'all' ? 'white' : 'var(--slate-600)',
                        transition: 'all 0.15s ease'
                    }}
                >
                    All Updates ({notifications.length})
                </button>
                <button
                    onClick={() => setFilter('unread')}
                    style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-full)',
                        border: '1px solid',
                        borderColor: filter === 'unread' ? 'var(--primary-600)' : 'var(--border-color)',
                        fontSize: '0.825rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: filter === 'unread' ? 'var(--primary-600)' : 'white',
                        color: filter === 'unread' ? 'white' : 'var(--slate-600)',
                        transition: 'all 0.15s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}
                >
                    Unread ({unreadCount})
                </button>
            </div>

            {/* List */}
            {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {[1, 2, 3].map(n => (
                        <div key={n} className="card" style={{ height: '75px', background: 'var(--slate-100)', opacity: 0.6 }} />
                    ))}
                </div>
            ) : filteredNotifications.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">
                        <FaInfoCircle size={24} />
                    </div>
                    <div className="empty-state-title">
                        {filter === 'unread' ? 'All caught up!' : 'No notifications yet'}
                    </div>
                    <div className="empty-state-text">
                        {filter === 'unread'
                            ? 'You have reviewed all your civic dispatches.'
                            : 'When city officials update your reported issues or community events are scheduled, notifications will be displayed here.'}
                    </div>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {filteredNotifications.map(notif => {
                        const isUnread = !notif.read;
                        return (
                            <div
                                key={notif.id}
                                className="card"
                                style={{
                                    padding: '14px 18px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '12px',
                                    flexWrap: 'wrap',
                                    background: isUnread ? '#f8faff' : '#ffffff',
                                    borderColor: isUnread ? 'var(--primary-300)' : 'var(--border-color)',
                                    borderLeft: isUnread ? '4px solid var(--primary-600)' : '1px solid var(--border-color)',
                                    transition: 'all 0.15s ease'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}>
                                    <div style={{ marginTop: '5px' }}>
                                        {isUnread ? (
                                            <FaCircle size={9} color="var(--primary-600)" title="Unread notification" />
                                        ) : (
                                            <FaCheck size={11} color="var(--slate-400)" title="Read" />
                                        )}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                                            <span style={{
                                                fontSize: '0.72rem',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.04em',
                                                padding: '2px 8px',
                                                borderRadius: 'var(--radius-sm)',
                                                background: isUnread ? 'var(--primary-50)' : 'var(--slate-100)',
                                                color: isUnread ? 'var(--primary-700)' : 'var(--slate-600)',
                                                fontWeight: 800
                                            }}>
                                                {notif.type || 'DISPATCH'}
                                            </span>
                                            <span style={{ fontSize: '0.78rem', color: 'var(--slate-400)' }}>
                                                {new Date(notif.createdAt).toLocaleString(undefined, {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </span>
                                        </div>
                                        <p style={{
                                            margin: 0,
                                            fontSize: '0.92rem',
                                            color: isUnread ? 'var(--slate-900)' : 'var(--slate-600)',
                                            fontWeight: isUnread ? 600 : 400,
                                            lineHeight: 1.5
                                        }}>
                                            {notif.message}
                                        </p>
                                    </div>
                                </div>

                                {isUnread && (
                                    <button
                                        onClick={() => handleMarkAsRead(notif.id)}
                                        className="btn btn-secondary btn-sm"
                                        style={{ fontSize: '0.78rem', padding: '4px 8px', whiteSpace: 'nowrap' }}
                                        title="Mark this notification as read"
                                    >
                                        Mark read
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Notifications;
