import React from 'react';
import { 
  Building2, 
  Mail, 
  Phone, 
  Ticket, 
  CheckCircle, 
  Clock, 
  Laptop, 
  UserPlus, 
  KeyRound,
  ShieldCheck
} from 'lucide-react';

export default function CustomerDirectory({ 
  customers, 
  onFilterByCustomer, 
  onOpenRegisterModal 
}) {
  return (
    <div>
      {/* Top action header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.25rem',
        background: 'var(--bg-card)',
        padding: '1rem 1.25rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-subtle)'
      }}>
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Registered Customer Accounts & Software Portfolios
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
            Manage client access, track software provided, and assign credentials for isolated customer query portals.
          </p>
        </div>

        <button
          id="btn-admin-register-customer"
          className="btn-primary"
          onClick={onOpenRegisterModal}
        >
          <UserPlus size={16} />
          <span>Register New Customer</span>
        </button>
      </div>

      {/* Grid of registered customers */}
      {(!customers || customers.length === 0) ? (
        <div style={{
          textAlign: 'center',
          padding: '3rem 1rem',
          color: 'var(--text-muted)',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--border-subtle)'
        }}>
          <p>No customer accounts registered yet.</p>
        </div>
      ) : (
        <div className="crm-customers-grid">
          {customers.map((cust) => (
            <div key={cust.id || cust.customer_id} className="customer-directory-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: 'rgba(56, 189, 248, 0.12)',
                      color: '#38bdf8',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid rgba(56, 189, 248, 0.25)'
                    }}>
                      {cust.customer_id}
                    </span>
                    <span style={{ fontSize: '0.74rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <ShieldCheck size={12} /> Active
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
                    {cust.customer_name}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#818cf8', fontSize: '0.84rem', marginTop: '2px' }}>
                    <Building2 size={13} />
                    <strong>{cust.company_name}</strong>
                  </div>
                </div>

                <button
                  className="btn-secondary"
                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
                  onClick={() => onFilterByCustomer(cust.email)}
                  title="View tickets for this client"
                >
                  View Tickets ({cust.ticket_count || 0})
                </button>
              </div>

              {/* Software Provided Card Banner */}
              <div style={{
                background: 'rgba(139, 92, 246, 0.08)',
                border: '1px solid rgba(139, 92, 246, 0.25)',
                borderRadius: 'var(--radius-md)',
                padding: '0.55rem 0.75rem',
                fontSize: '0.78rem',
                color: '#ddd6fe',
                marginBottom: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <Laptop size={14} color="#a78bfa" />
                <span>Software: <strong>{cust.software_provided || 'Enterprise Suite'}</strong></span>
              </div>

              {/* Contact Information */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Mail size={13} color="#94a3b8" />
                  <span style={{ color: '#cbd5e1' }}>{cust.email}</span>
                </div>
                {cust.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={13} color="#94a3b8" />
                    <span>{cust.phone}</span>
                  </div>
                )}
              </div>

              {/* Ticket Metrics */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '0.65rem 0.85rem',
                fontSize: '0.78rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#38bdf8' }}>
                  <Clock size={13} />
                  <span><strong>{cust.open_ticket_count || 0}</strong> Active Queries</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#34d399' }}>
                  <CheckCircle size={13} />
                  <span><strong>{(cust.ticket_count || 0) - (cust.open_ticket_count || 0)}</strong> Solved</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
