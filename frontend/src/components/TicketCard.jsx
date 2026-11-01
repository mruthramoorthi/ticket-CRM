import React from 'react';
import { 
  MessageSquare, 
  User, 
  Building2, 
  Calendar, 
  CheckCircle,
  AlertCircle,
  Bug,
  Sparkles,
  RefreshCw,
  Wrench,
  HelpCircle
} from 'lucide-react';

export default function TicketCard({ ticket, onClick }) {
  const getTypeBadge = (type) => {
    switch (type) {
      case 'BUG':
        return <span className="badge badge-bug"><Bug size={12} /> Bug</span>;
      case 'CHANGE_REQUEST':
        return <span className="badge badge-change"><RefreshCw size={12} /> Change</span>;
      case 'NEW_FEATURE':
        return <span className="badge badge-feature"><Sparkles size={12} /> Feature</span>;
      case 'MAINTENANCE':
        return <span className="badge badge-maintenance"><Wrench size={12} /> Maintenance</span>;
      default:
        return <span className="badge badge-general"><HelpCircle size={12} /> Inquiry</span>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'URGENT':
        return <span className="badge badge-urgent">Urgent</span>;
      case 'HIGH':
        return <span className="badge badge-high">High</span>;
      case 'MEDIUM':
        return <span className="badge badge-medium">Medium</span>;
      default:
        return <span className="badge badge-low">Low</span>;
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div 
      id={`ticket-card-${ticket.id}`}
      className={`ticket-card status-${ticket.status}`}
      onClick={() => onClick(ticket)}
    >
      <div className="ticket-card-header">
        <span className="ticket-num">{ticket.ticket_number}</span>
        <div className="badges-row">
          {getTypeBadge(ticket.query_type)}
          {getPriorityBadge(ticket.priority)}
          <span className={`badge badge-status-${ticket.status}`}>
            {ticket.status_display}
          </span>
        </div>
      </div>

      <h3 className="ticket-title">{ticket.title}</h3>
      <p className="ticket-desc">{ticket.description}</p>

      {/* If ticket has an official solution resolved */}
      {ticket.resolution_solution && (
        <div className="ticket-solution-preview">
          <CheckCircle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            <strong>Solution:</strong> {ticket.resolution_solution.substring(0, 110)}
            {ticket.resolution_solution.length > 110 ? '...' : ''}
          </span>
        </div>
      )}

      <div className="ticket-card-footer">
        <div className="customer-info">
          <User size={13} />
          <span>{ticket.customer_name}</span>
          {ticket.company_name && (
            <>
              <span style={{ opacity: 0.4 }}>•</span>
              <Building2 size={12} style={{ opacity: 0.7 }} />
              <span style={{ opacity: 0.85 }}>{ticket.company_name}</span>
            </>
          )}
        </div>

        <div className="meta-info">
          <span title={`Created at ${ticket.created_at}`}>
            {formatDate(ticket.created_at)}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <MessageSquare size={13} />
            <span>{ticket.message_count || (ticket.messages ? ticket.messages.length : 0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
