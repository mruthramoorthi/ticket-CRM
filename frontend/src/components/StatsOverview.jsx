import React from 'react';
import { 
  Inbox, 
  Clock, 
  Bug, 
  Wrench, 
  CheckCircle2, 
  Sparkles,
  AlertTriangle
} from 'lucide-react';

export default function StatsOverview({ stats }) {
  if (!stats) return null;

  const cards = [
    {
      label: 'Total Queries',
      value: stats.total,
      icon: <Inbox size={22} color="#b45309" />,
      bg: '#fef3c7',
      border: '#fde047',
    },
    {
      label: 'Open & In-Progress',
      value: (stats.open || 0) + (stats.in_progress || 0),
      icon: <Clock size={22} color="#d97706" />,
      bg: '#fef08a',
      border: '#facc15',
    },
    {
      label: 'Bugs / Defects',
      value: stats.by_type?.BUG || 0,
      icon: <Bug size={22} color="#dc2626" />,
      bg: '#fee2e2',
      border: '#fca5a5',
    },
    {
      label: 'Feature Requests',
      value: (stats.by_type?.NEW_FEATURE || 0) + (stats.by_type?.CHANGE_REQUEST || 0),
      icon: <Sparkles size={22} color="#b45309" />,
      bg: '#fefce8',
      border: '#fde047',
    },
    {
      label: 'Maintenance Tasks',
      value: stats.by_type?.MAINTENANCE || 0,
      icon: <Wrench size={22} color="#16a34a" />,
      bg: '#dcfce7',
      border: '#86efac',
    },
    {
      label: 'Resolved Solutions',
      value: `${stats.resolution_rate || 0}%`,
      icon: <CheckCircle2 size={22} color="#059669" />,
      bg: '#ecfdf5',
      border: '#6ee7b7',
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card, idx) => (
        <div key={idx} className="stat-card" style={{ borderColor: card.border }}>
          <div className="stat-icon" style={{ background: card.bg }}>
            {card.icon}
          </div>
          <div className="stat-info">
            <span className="stat-number">{card.value}</span>
            <span className="stat-label">{card.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
