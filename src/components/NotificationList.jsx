import React from 'react';

const NotificationList = ({ notifications, onMarkRead, onClose, showAll = false }) => {
  const handleMarkRead = (id) => {
    onMarkRead(id);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  if (notifications.length === 0) {
    return (
      <div className="notification-empty">
        <p>No notifications yet</p>
        {onClose && <button onClick={onClose} className="close-btn">Close</button>}
      </div>
    );
  }

  return (
    <div className="notification-list">
      <div className="notification-header">
        <h4>Notifications</h4>
        {onClose && <button onClick={onClose} className="close-btn">×</button>}
      </div>
      <div className="notification-items">
        {notifications.slice(0, showAll ? undefined : 10).map(notif => (
          <div key={notif.id} className={`notification-item ${!notif.read ? 'unread' : ''}`}>
            <div className="notification-message">{notif.message}</div>
            <div className="notification-meta">
              <span className="notification-time">{formatTime(notif.timestamp)}</span>
              {!notif.read && (
                <button onClick={() => handleMarkRead(notif.id)} className="mark-read-btn">
                  Mark as read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationList;   // <--- ADD THIS LINE