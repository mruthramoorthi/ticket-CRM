import React from 'react';
import { 
  Bug, 
  Sparkles, 
  RefreshCw, 
  Wrench, 
  HelpCircle,
  Clock,
  ArrowRight,
  User,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function KanbanBoard({ tickets, onSelectTicket, onUpdateStatus }) {
  const columns = [
    { key: 'OPEN', label: 'Open Queue', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' },
    { key: 'IN_PROGRESS', label: 'In Progress / Assigned', color: '#fbbf24', border: 'rgba(251, 191, 36, 0.3)' },
    { key: 'WAITING_CUSTOMER', label: 'Waiting on Customer', color: '#c084fc', border: 'rgba(192, 132, 252, 0.3)' },
    { key: 'RESOLVED', label: 'Resolved Solutions', color: '#34d399', border: 'rgba(52, 211, 153, 0.3)' },
    { key: 'CLOSED', label: 'Closed / Archived', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)' },
  ];

  const getTypeIcon = (type) => {
    switch (type) {
      case 'BUG': return <Bug size={13} color="#f43f5e" />;
      case 'CHANGE_REQUEST': return <RefreshCw size={13} color="#38bdf8" />;
      case 'NEW_FEATURE': return <Sparkles size={13} color="#a78bfa" />;
      case 'MAINTENANCE': return <Wrench size={13} color="#34d399" />;
      default: return <HelpCircle size={13} color="#94a3b8" />;
    }
  };

  const getNextStatus = (current) => {
    switch (current) {
      case 'OPEN': return 'IN_PROGRESS';
      case 'IN_PROGRESS': return 'RESOLVED';
      case 'WAITING_CUSTOMER': return 'IN_PROGRESS';
      case 'RESOLVED': return 'CLOSED';
      default: return null;
    }
  };

  return (
    <div className="kanban-container">
      {columns.map((col) => {
        const colTickets = tickets.filter(t => t.status === col.key);
        return (
          <div key={col.key} className="kanban-column" style={{ borderColor: col.border }}>
            <div className="kanban-column-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="kanban-indicator" style={{ background: col.color }} />
                <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {col.label}
                </h4>
              </div>
              <span className="kanban-count-pill">{colTickets.length}</span>
            </div>

            <div className="kanban-cards-list">
              {colTickets.length === 0 ? (
                <div className="kanban-empty">No tickets</div>
              ) : (
                colTickets.map((ticket) => (
                  <div 
                    key={ticket.id} 
                    className="kanban-card"
                    onClick={() => onSelectTicket(ticket)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span className="ticket-num">{ticket.ticket_number}</span>
                      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                        {ticket.priority === 'URGENT' && (
                          <span className="badge badge-urgent" style={{ padding: '0.15rem 0.4rem', fontSize: '0.65rem' }}>
                            URGENT
                          </span>
                        )}
                        <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                          {getTypeIcon(ticket.query_type)}
                        </span>
                      </div>
                    </div>

                    <h5 className="kanban-card-title">{ticket.title}</h5>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      <User size={12} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ticket.customer_name} ({ticket.company_name || 'Client'})
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '6px', fontSize: '0.72rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>
                        Agent: <strong style={{ color: '#cbd5e1' }}>{ticket.assigned_agent.split(' ')[0]}</strong>
                      </span>

                      {getNextStatus(ticket.status) && (
                        <button
                          className="btn-quick-advance"
                          title={`Advance to ${getNextStatus(ticket.status)}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateStatus(ticket.id, getNextStatus(ticket.status));
                          }}
                        >
                          <span>Move</span>
                          <ArrowRight size={11} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
