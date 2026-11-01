import React, { useState } from 'react';
import { 
  Megaphone, 
  AlertTriangle, 
  Wrench, 
  Sparkles, 
  ChevronLeft, 
  CheckCheck, 
  Radio,
  Clock,
  MessageSquare,
  Send,
  Lock,
  CornerDownRight,
  ShieldCheck
} from 'lucide-react';
import { addAnnouncementComment } from '../api/ticketsApi';

export default function LeftFeed({ 
  announcements = [], 
  onHideFeed, 
  readAnnouncementIds = [], 
  onMarkAsRead,
  onMarkAllAsRead,
  loggedInCustomer,
  adminUser,
  onCommentSubmitted
}) {
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyText, setReplyText] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [commentError, setCommentError] = useState(null);

  const activeAnnouncements = announcements.filter(a => a.is_active);

  const getTypeStyle = (type) => {
    switch (type) {
      case 'URGENT':
        return {
          bg: '#fef2f2',
          border: '#f87171',
          text: '#991b1b',
          badgeBg: '#fee2e2',
          badgeText: '#b91c1c',
          Icon: AlertTriangle,
          label: 'URGENT ALERT',
        };
      case 'MAINTENANCE':
        return {
          bg: '#fffbeb',
          border: '#f59e0b',
          text: '#92400e',
          badgeBg: '#fef3c7',
          badgeText: '#b45309',
          Icon: Wrench,
          label: 'MAINTENANCE',
        };
      case 'RELEASE':
        return {
          bg: '#f0fdf4',
          border: '#34d399',
          text: '#065f46',
          badgeBg: '#dcfce7',
          badgeText: '#047857',
          Icon: Sparkles,
          label: 'UPDATE',
        };
      case 'GENERAL':
      default:
        return {
          bg: '#fffdf5',
          border: '#eab308',
          text: '#854d0e',
          badgeBg: '#fef9c3',
          badgeText: '#a16207',
          Icon: Megaphone,
          label: 'ANNOUNCEMENT',
        };
    }
  };

  const unreadCount = activeAnnouncements.filter(
    (item) => !readAnnouncementIds.includes(item.id)
  ).length;

  const handleSendComment = async (announcementId) => {
    const text = (replyText[announcementId] || '').trim();
    if (!text) return;

    setSubmitting(true);
    setCommentError(null);

    try {
      const isCustomer = !!loggedInCustomer;
      const payload = {
        comment: text,
        sender_role: isCustomer ? 'customer' : 'admin',
        sender_name: isCustomer 
          ? loggedInCustomer.customer_name 
          : (adminUser?.username || 'Web Admin'),
        company_name: isCustomer ? loggedInCustomer.company_name : 'OmniDesk Support',
        customer_account: isCustomer ? loggedInCustomer.id : null,
        sender_email: isCustomer ? loggedInCustomer.email : '',
      };

      await addAnnouncementComment(announcementId, payload);
      setReplyText(prev => ({ ...prev, [announcementId]: '' }));
      if (onCommentSubmitted) onCommentSubmitted();
    } catch (err) {
      console.error(err);
      setCommentError(err.message || 'Failed to submit response');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="left-feed-sidebar" id="omnidesk-left-feed">
      {/* Feed Header with Hide Feed Option */}
      <div className="left-feed-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="live-pulse-dot" title="Live Broadcast Stream" />
          <h3 className="left-feed-title">
            <span>Live Feed</span>
            {unreadCount > 0 && (
              <span
                style={{
                  background: '#ef4444',
                  color: '#ffffff',
                  fontSize: '0.65rem',
                  padding: '2px 6px',
                  borderRadius: '9999px',
                  fontWeight: '800'
                }}
              >
                {unreadCount} NEW
              </span>
            )}
          </h3>
        </div>

        {/* Hide Feed Button */}
        <button
          id="btn-hide-feed"
          className="btn-hide-feed"
          onClick={onHideFeed}
          title="Hide live feed from view"
        >
          <ChevronLeft size={14} />
          <span>Hide Feed</span>
        </button>
      </div>

      {/* Sub-toolbar with Mark All Read */}
      <div 
        style={{ 
          padding: '0.45rem 0.9rem', 
          background: '#ffffff', 
          borderBottom: '1px solid #fef08a',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.74rem',
          color: '#64748b'
        }}
      >
        <span>Global Broadcasts ({activeAnnouncements.length})</span>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllAsRead}
            style={{
              background: 'none',
              border: 'none',
              color: '#b45309',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.72rem',
              display: 'flex',
              alignItems: 'center',
              gap: '3px'
            }}
          >
            <CheckCheck size={13} />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {/* Scrollable Feed List */}
      <div className="left-feed-scroll">
        {activeAnnouncements.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>
            <Radio size={28} style={{ margin: '0 auto 0.5rem auto', opacity: 0.6 }} />
            <p style={{ margin: 0 }}>No active broadcasts.</p>
            <span style={{ fontSize: '0.75rem' }}>All systems operational.</span>
          </div>
        ) : (
          activeAnnouncements.map((item) => {
            const isUnread = !readAnnouncementIds.includes(item.id);
            const isExpanded = activeReplyId === item.id;
            const comments = item.comments || [];
            const style = getTypeStyle(item.announcement_type);
            const { Icon } = style;
            const timeAgo = new Date(item.created_at).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div
                key={item.id}
                // LIGHT SHAKE APPLIED TO UNREAD FEEDS:
                className={`feed-card ${isUnread ? 'feed-card-shake' : ''}`}
                style={{
                  backgroundColor: style.bg,
                  borderColor: isUnread ? style.border : '#e2e8f0',
                  boxShadow: isUnread ? `0 4px 16px ${style.border}33` : 'none',
                }}
                onClick={() => {
                  onMarkAsRead(item.id);
                }}
                title={isUnread ? 'New broadcast! Click to mark as read' : 'Broadcast announcement'}
              >
                {/* NEW Badge */}
                {isUnread && (
                  <span className="feed-new-badge">
                    NEW
                  </span>
                )}

                {/* Top Badge & Time */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <span
                    style={{
                      backgroundColor: style.badgeBg,
                      color: style.badgeText,
                      fontSize: '0.66rem',
                      fontWeight: '800',
                      letterSpacing: '0.04em',
                      padding: '2px 6px',
                      borderRadius: '5px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Icon size={11} />
                    {style.label}
                  </span>

                  <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <Clock size={11} />
                    {timeAgo}
                  </span>
                </div>

                {/* Headline */}
                <h4
                  style={{
                    margin: '0 0 0.35rem 0',
                    fontSize: '0.9rem',
                    fontWeight: '700',
                    color: '#0f172a',
                    lineHeight: '1.35'
                  }}
                >
                  {item.title}
                </h4>

                {/* Message preview */}
                <p
                  style={{
                    margin: '0 0 0.55rem 0',
                    fontSize: '0.8rem',
                    color: '#334155',
                    lineHeight: '1.45',
                  }}
                >
                  {item.message}
                </p>

                {/* Author & Status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: '#64748b', marginBottom: '0.5rem' }}>
                  <span>By <strong>{item.created_by || 'Admin'}</strong></span>
                  {isUnread ? (
                    <span style={{ color: '#dc2626', fontWeight: '700' }}>● Unread</span>
                  ) : (
                    <span style={{ color: '#059669' }}>✓ Read</span>
                  )}
                </div>

                {/* Privacy Guarantee Tag */}
                <div 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '4px', 
                    fontSize: '0.68rem', 
                    color: '#065f46',
                    backgroundColor: '#ecfdf5',
                    padding: '3px 6px',
                    borderRadius: '5px',
                    marginBottom: '0.5rem',
                    border: '1px solid #a7f3d0'
                  }}
                >
                  <Lock size={11} color="#059669" />
                  <span>Private Customer Reply (Only Web Admin can see)</span>
                </div>

                {/* Action button to toggle reply drawer */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.45rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveReplyId(isExpanded ? null : item.id);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#b45309',
                      fontSize: '0.74rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: 0
                    }}
                  >
                    <MessageSquare size={13} />
                    <span>{comments.length > 0 ? `Inquiries (${comments.length})` : 'Reply to Admin'}</span>
                  </button>
                </div>

                {/* Expandable Reply Drawer */}
                {isExpanded && (
                  <div 
                    onClick={(e) => e.stopPropagation()} 
                    style={{ 
                      marginTop: '0.65rem', 
                      paddingTop: '0.65rem', 
                      borderTop: '1px solid #e2e8f0',
                      animation: 'fadeIn 0.15s ease'
                    }}
                  >
                    {/* Existing Comments (strictly filtered to this customer or admin replies) */}
                    {comments.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '0.65rem' }}>
                        {comments.map((c) => (
                          <div
                            key={c.id}
                            style={{
                              backgroundColor: c.is_admin_reply ? '#fffdf5' : '#ffffff',
                              border: c.is_admin_reply ? '1px solid #fde047' : '1px solid #e2e8f0',
                              borderRadius: '7px',
                              padding: '0.45rem 0.6rem',
                              fontSize: '0.75rem'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', fontWeight: '700' }}>
                              <span style={{ color: c.is_admin_reply ? '#b45309' : '#0f172a' }}>
                                {c.is_admin_reply ? '🛡️ OmniDesk Web Admin' : `👤 ${c.sender_name} (${c.company_name})`}
                              </span>
                              <span style={{ fontSize: '0.65rem', color: '#94a3b8' }}>
                                {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p style={{ margin: 0, color: '#334155', lineHeight: '1.35' }}>
                              {c.comment}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Input box */}
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <input
                        type="text"
                        placeholder="Inquire or respond to admin..."
                        value={replyText[item.id] || ''}
                        onChange={(e) => setReplyText(prev => ({ ...prev, [item.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSendComment(item.id);
                        }}
                        style={{
                          flex: 1,
                          fontSize: '0.78rem',
                          padding: '0.4rem 0.6rem',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          backgroundColor: '#ffffff'
                        }}
                      />
                      <button
                        onClick={() => handleSendComment(item.id)}
                        disabled={submitting || !(replyText[item.id] || '').trim()}
                        style={{
                          backgroundColor: '#eab308',
                          border: 'none',
                          color: '#000000',
                          borderRadius: '6px',
                          padding: '0.4rem 0.65rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: (replyText[item.id] || '').trim() ? 1 : 0.5
                        }}
                        title="Send response"
                      >
                        <Send size={13} />
                      </button>
                    </div>

                    <span style={{ display: 'block', fontSize: '0.64rem', color: '#64748b', marginTop: '4px' }}>
                      🔒 Zero leakage: Only visible between your company & Web Admin.
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
