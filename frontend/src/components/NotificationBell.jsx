import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  Megaphone, 
  AlertTriangle, 
  Wrench, 
  Sparkles, 
  CheckCheck, 
  X, 
  Radio, 
  ChevronRight,
  Sidebar
} from 'lucide-react';

export default function NotificationBell({ 
  announcements = [], 
  readAnnouncementIds = [], 
  onMarkAsRead, 
  onMarkAllAsRead,
  onShowFeed,
  isFeedHidden
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const activeAnnouncements = announcements.filter(a => a.is_active);
  const unreadList = activeAnnouncements.filter(a => !readAnnouncementIds.includes(a.id));
  const unreadCount = unreadList.length;

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'URGENT':
        return <AlertTriangle size={15} color="#dc2626" />;
      case 'MAINTENANCE':
        return <Wrench size={15} color="#b45309" />;
      case 'RELEASE':
        return <Sparkles size={15} color="#059669" />;
      case 'GENERAL':
      default:
        return <Megaphone size={15} color="#b45309" />;
    }
  };

  return (
    <div className="notification-container" ref={dropdownRef}>
      {/* Bell Button with Badge & Light Shake when Unread */}
      <button
        id="btn-notification-bell"
        className={`btn-notification-bell ${unreadCount > 0 ? 'bell-shake' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title={unreadCount > 0 ? `${unreadCount} new broadcast notification(s)` : 'Broadcast Notifications'}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="notification-badge-count">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu Popover */}
      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-dropdown-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div className="live-pulse-dot" />
              <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>
                Notifications
              </strong>
              {unreadCount > 0 && (
                <span
                  style={{
                    backgroundColor: '#fee2e2',
                    color: '#dc2626',
                    fontSize: '0.7rem',
                    fontWeight: '800',
                    padding: '1px 6px',
                    borderRadius: '9999px'
                  }}
                >
                  {unreadCount} unread
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {unreadCount > 0 && (
                <button
                  onClick={onMarkAllAsRead}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#b45309',
                    fontSize: '0.74rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px'
                  }}
                  title="Mark all as read"
                >
                  <CheckCheck size={14} />
                  <span>Mark read</span>
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '2px',
                  borderRadius: '4px'
                }}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="notification-dropdown-list">
            {activeAnnouncements.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.75rem 1rem', color: '#94a3b8', fontSize: '0.82rem' }}>
                <Radio size={24} style={{ margin: '0 auto 0.4rem auto', opacity: 0.5 }} />
                <p style={{ margin: 0 }}>No announcements at this time.</p>
              </div>
            ) : (
              activeAnnouncements.map((item) => {
                const isUnread = !readAnnouncementIds.includes(item.id);
                const timeAgo = new Date(item.created_at).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div
                    key={item.id}
                    onClick={() => onMarkAsRead(item.id)}
                    style={{
                      padding: '0.65rem 0.8rem',
                      borderRadius: '8px',
                      backgroundColor: isUnread ? '#fffdf5' : '#ffffff',
                      border: isUnread ? '1.5px solid #fde047' : '1px solid #f1f5f9',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#fffbeb';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = isUnread ? '#fffdf5' : '#ffffff';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <div style={{ marginTop: '2px', flexShrink: 0 }}>
                        {getTypeIcon(item.announcement_type)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                          <strong style={{ fontSize: '0.84rem', color: '#0f172a' }}>
                            {item.title}
                          </strong>
                          {isUnread && (
                            <span
                              style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                backgroundColor: '#ef4444',
                                flexShrink: 0
                              }}
                            />
                          )}
                        </div>
                        <p
                          style={{
                            margin: '0 0 4px 0',
                            fontSize: '0.78rem',
                            color: '#475569',
                            lineHeight: '1.4',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}
                        >
                          {item.message}
                        </p>
                        <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                          By {item.created_by} • {timeAgo}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Action: Show Left Feed if hidden */}
          {isFeedHidden && (
            <div
              style={{
                padding: '0.55rem 0.85rem',
                backgroundColor: '#fffdf5',
                borderTop: '1px solid #fef08a',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <button
                onClick={() => {
                  onShowFeed();
                  setIsOpen(false);
                }}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  color: '#b45309',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '4px'
                }}
              >
                <Sidebar size={14} />
                <span>Show Broadcast Feed on Left</span>
                <ChevronRight size={13} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
