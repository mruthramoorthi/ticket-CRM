import React, { useState } from 'react';
import { Megaphone, AlertTriangle, Wrench, Sparkles, X, ChevronDown, ChevronUp, Bell } from 'lucide-react';

export default function AnnouncementBanner({ announcements = [], onDismiss = null }) {
  const [dismissedIds, setDismissedIds] = useState([]);
  const [expanded, setExpanded] = useState(true);

  if (!announcements || announcements.length === 0) {
    return null;
  }

  const visibleAnnouncements = announcements.filter(
    (a) => a.is_active && !dismissedIds.includes(a.id)
  );

  if (visibleAnnouncements.length === 0) {
    return null;
  }

  const handleDismiss = (id) => {
    setDismissedIds((prev) => [...prev, id]);
    if (onDismiss) onDismiss(id);
  };

  const getTypeConfig = (type) => {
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
          label: 'SYSTEM MAINTENANCE',
        };
      case 'RELEASE':
        return {
          bg: '#f0fdf4',
          border: '#34d399',
          text: '#065f46',
          badgeBg: '#dcfce7',
          badgeText: '#047857',
          Icon: Sparkles,
          label: 'NEW UPDATE',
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
          label: 'ADMIN BROADCAST',
        };
    }
  };

  return (
    <div style={{ width: '100%', marginBottom: '1.25rem' }}>
      {visibleAnnouncements.map((item) => {
        const config = getTypeConfig(item.announcement_type);
        const { Icon } = config;
        const formattedDate = new Date(item.created_at).toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        return (
          <div
            key={item.id}
            style={{
              backgroundColor: config.bg,
              border: `1.5px solid ${config.border}`,
              borderRadius: '12px',
              padding: '0.85rem 1.25rem',
              marginBottom: '0.65rem',
              boxShadow: '0 4px 12px rgba(234, 179, 8, 0.08)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                backgroundColor: config.badgeBg,
                color: config.badgeText,
                padding: '0.5rem',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '0.15rem',
              }}
            >
              <Icon size={20} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  flexWrap: 'wrap',
                  marginBottom: '0.25rem',
                }}
              >
                <span
                  style={{
                    backgroundColor: config.badgeBg,
                    color: config.badgeText,
                    fontSize: '0.68rem',
                    fontWeight: '800',
                    letterSpacing: '0.06em',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '6px',
                    textTransform: 'uppercase',
                  }}
                >
                  {config.label}
                </span>

                <h4
                  style={{
                    margin: 0,
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    color: '#0f172a',
                  }}
                >
                  {item.title}
                </h4>

                <span
                  style={{
                    fontSize: '0.75rem',
                    color: '#64748b',
                    marginLeft: 'auto',
                  }}
                >
                  Posted by <strong>{item.created_by || 'Admin'}</strong> • {formattedDate}
                </span>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: '0.88rem',
                  color: '#334155',
                  lineHeight: '1.45',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {item.message}
              </p>
            </div>

            <button
              onClick={() => handleDismiss(item.id)}
              title="Dismiss notice"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                padding: '0.35rem',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#0f172a';
                e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#94a3b8';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
