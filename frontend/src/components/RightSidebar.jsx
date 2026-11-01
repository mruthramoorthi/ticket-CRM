import React, { useState } from 'react';
import { 
  Building2, 
  Laptop, 
  ShieldCheck, 
  Headphones, 
  PlusCircle, 
  ExternalLink, 
  Sparkles, 
  Activity, 
  CheckCircle2, 
  Clock, 
  ChevronRight, 
  ChevronLeft,
  X,
  FileText,
  HelpCircle,
  KeyRound,
  Users,
  Megaphone,
  Database,
  PhoneCall,
  Server
} from 'lucide-react';

export default function RightSidebar({
  currentPortal,
  loggedInCustomer,
  adminUser,
  stats,
  tickets = [],
  customers = [],
  onOpenCreateTicket,
  onOpenAnnouncements,
  onOpenRegisterCustomer,
  onOpenCustomerLogin,
  onHideRightSidebar
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'help'

  const openTicketsCount = tickets.filter(
    t => t.status === 'OPEN' || t.status === 'IN_PROGRESS' || t.status === 'WAITING_CUSTOMER'
  ).length;

  const resolvedTicketsCount = tickets.filter(
    t => t.status === 'RESOLVED' || t.status === 'CLOSED'
  ).length;

  return (
    <aside className="right-sidebar" id="omnidesk-right-sidebar">
      {/* Header */}
      <div className="right-sidebar-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {currentPortal === 'admin' ? (
            <Activity size={17} color="#b45309" />
          ) : (
            <Building2 size={17} color="#b45309" />
          )}
          <h3 className="right-sidebar-title">
            {currentPortal === 'admin' ? 'Admin Intelligence' : 'Company Support Hub'}
          </h3>
        </div>

        {onHideRightSidebar && (
          <button
            onClick={onHideRightSidebar}
            className="btn-hide-feed"
            title="Hide right panel"
            style={{ padding: '0.25rem 0.5rem' }}
          >
            <span>Hide</span>
            <ChevronRight size={14} />
          </button>
        )}
      </div>

      {/* Content Scroll */}
      <div className="right-sidebar-scroll">
        {currentPortal === 'admin' ? (
          /* =========================================================
             ADMIN PORTAL RIGHT PANEL (/dev)
             ========================================================= */
          <>
            {/* System Health Card */}
            <div className="right-panel-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <span className="right-card-label">SYSTEM HEALTH</span>
                <span className="status-indicator-live">
                  <span className="live-dot-green" /> 100% OPERATIONAL
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.65rem' }}>
                <div className="health-stat-box">
                  <span className="health-stat-num">
                    {stats?.total || tickets.length}
                  </span>
                  <span className="health-stat-lbl">Total Queries</span>
                </div>
                <div className="health-stat-box">
                  <span className="health-stat-num" style={{ color: '#b45309' }}>
                    {stats?.open || openTicketsCount}
                  </span>
                  <span className="health-stat-lbl">Active Triage</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div className="health-stat-box">
                  <span className="health-stat-num" style={{ color: '#059669' }}>
                    {stats?.resolved || resolvedTicketsCount}
                  </span>
                  <span className="health-stat-lbl">Resolved</span>
                </div>
                <div className="health-stat-box">
                  <span className="health-stat-num" style={{ color: '#7c3aed' }}>
                    {customers.length || 7}
                  </span>
                  <span className="health-stat-lbl">Clients</span>
                </div>
              </div>
            </div>

            {/* Quick Admin Actions */}
            <div className="right-panel-card">
              <span className="right-card-label" style={{ marginBottom: '0.65rem', display: 'block' }}>
                FAST ACTIONS
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <button
                  className="quick-action-btn"
                  onClick={onOpenAnnouncements}
                  style={{ backgroundColor: '#fffbeb', borderColor: '#fde047', color: '#92400e' }}
                >
                  <Megaphone size={15} color="#b45309" />
                  <span>Post Global Announcement</span>
                </button>

                <button
                  className="quick-action-btn"
                  onClick={onOpenRegisterCustomer}
                  style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a' }}
                >
                  <Users size={15} color="#d97706" />
                  <span>Register Client Company</span>
                </button>

                <button
                  className="quick-action-btn"
                  onClick={onOpenCreateTicket}
                  style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a' }}
                >
                  <PlusCircle size={15} color="#d97706" />
                  <span>Log Support Ticket</span>
                </button>

                <a
                  href="/admin/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="quick-action-btn"
                  style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#475569', textDecoration: 'none' }}
                >
                  <Database size={15} color="#64748b" />
                  <span>Django Database Admin</span>
                  <ExternalLink size={12} style={{ marginLeft: 'auto' }} />
                </a>
              </div>
            </div>

            {/* Admin Guidance / Shortcuts */}
            <div className="right-panel-card" style={{ background: '#fffdf5', border: '1px dashed #fde047' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '0.4rem' }}>
                <Sparkles size={15} color="#b45309" />
                <strong style={{ fontSize: '0.82rem', color: '#78350f' }}>Admin Best Practices</strong>
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.76rem', color: '#475569', lineHeight: '1.5' }}>
                <li>Broadcast system maintenance before applying server updates.</li>
                <li>Assign dedicated software titles to clients for automated routing.</li>
                <li>Customer portal isolation is enforced at the database level.</li>
              </ul>
            </div>
          </>
        ) : (
          /* =========================================================
             CUSTOMER PORTAL RIGHT PANEL (/)
             ========================================================= */
          <>
            {loggedInCustomer ? (
              <>
                {/* Company Support Profile Card */}
                <div className="right-panel-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.85rem' }}>
                    <div 
                      style={{ 
                        width: '38px', 
                        height: '38px', 
                        borderRadius: '10px', 
                        background: 'linear-gradient(135deg, #f59e0b 0%, #eab308 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(245, 158, 11, 0.25)',
                        flexShrink: 0
                      }}
                    >
                      <Building2 size={20} color="#000000" />
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '800', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {loggedInCustomer.company_name}
                      </h4>
                      <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                        ID: <strong>{loggedInCustomer.customer_id}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Software Product Tag */}
                  <div 
                    style={{ 
                      backgroundColor: '#fffdf5', 
                      border: '1px solid #fde047', 
                      borderRadius: '8px', 
                      padding: '0.6rem 0.75rem',
                      marginBottom: '0.75rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '2px' }}>
                      <Laptop size={13} color="#b45309" />
                      <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#854d0e', textTransform: 'uppercase' }}>
                        Active Software License
                      </span>
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0f172a' }}>
                      {loggedInCustomer.software_provided || 'OmniDesk Enterprise Suite'}
                    </div>
                  </div>

                  {/* SLA & Status Pill */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: '#475569', marginBottom: '0.35rem' }}>
                    <span>SLA Response Level:</span>
                    <strong style={{ color: '#059669', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <CheckCircle2 size={13} /> 2-Hour Guarantee
                    </strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: '#475569' }}>
                    <span>Assigned Contact:</span>
                    <strong style={{ color: '#0f172a' }}>{loggedInCustomer.customer_name}</strong>
                  </div>
                </div>

                {/* Query Quick Summary */}
                <div className="right-panel-card">
                  <span className="right-card-label" style={{ marginBottom: '0.65rem', display: 'block' }}>
                    MY SUPPORT SUMMARY
                  </span>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <div className="health-stat-box" style={{ background: '#fffbeb', borderColor: '#fde047' }}>
                      <span className="health-stat-num" style={{ color: '#b45309' }}>
                        {openTicketsCount}
                      </span>
                      <span className="health-stat-lbl">Pending Queries</span>
                    </div>

                    <div className="health-stat-box" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
                      <span className="health-stat-num" style={{ color: '#059669' }}>
                        {resolvedTicketsCount}
                      </span>
                      <span className="health-stat-lbl">Resolved Solutions</span>
                    </div>
                  </div>
                </div>

                {/* Quick Customer Actions */}
                <div className="right-panel-card">
                  <span className="right-card-label" style={{ marginBottom: '0.65rem', display: 'block' }}>
                    SELF-SERVICE ACTIONS
                  </span>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <button
                      className="quick-action-btn"
                      onClick={onOpenCreateTicket}
                      style={{ backgroundColor: '#eab308', color: '#000000', fontWeight: '800' }}
                    >
                      <PlusCircle size={15} />
                      <span>Submit Technical Query</span>
                    </button>

                    <button
                      className="quick-action-btn"
                      onClick={onOpenCustomerLogin}
                      style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#334155' }}
                    >
                      <KeyRound size={15} color="#d97706" />
                      <span>Reset Password (via OTP)</span>
                    </button>
                  </div>
                </div>

                {/* Direct Support Assistance */}
                <div className="right-panel-card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '0.35rem' }}>
                    <Headphones size={15} color="#0284c7" />
                    <strong style={{ fontSize: '0.82rem', color: '#0f172a' }}>Technical Support Line</strong>
                  </div>
                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.75rem', color: '#64748b' }}>
                    Need urgent emergency assistance for production issues?
                  </p>
                  <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#0369a1' }}>
                    📞 +1 (800) 555-OMNI • support@omnidesk.io
                  </div>
                </div>
              </>
            ) : (
              /* Customer Logged Out Card */
              <div className="right-panel-card" style={{ textAlign: 'center', padding: '1.75rem 1rem' }}>
                <div 
                  style={{ 
                    width: '46px', 
                    height: '46px', 
                    borderRadius: '12px', 
                    background: '#fef3c7', 
                    color: '#b45309',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 0.75rem auto'
                  }}
                >
                  <Headphones size={22} />
                </div>
                <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.95rem', fontWeight: '800', color: '#0f172a' }}>
                  Enterprise Client Portal
                </h4>
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.78rem', color: '#64748b', lineHeight: '1.4' }}>
                  Log in with your company credentials to access guaranteed SLA ticket resolution and technical maintenance.
                </p>
                <button
                  className="quick-action-btn"
                  onClick={onOpenCustomerLogin}
                  style={{ backgroundColor: '#eab308', color: '#000000', fontWeight: '800', justifyContent: 'center' }}
                >
                  <span>Sign In to Company Portal</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
