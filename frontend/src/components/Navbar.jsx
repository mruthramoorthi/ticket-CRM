import React from 'react';
import { 
  Headphones, 
  UserCircle, 
  ShieldCheck, 
  PlusCircle, 
  ExternalLink,
  Layers,
  Database,
  LogIn,
  LogOut,
  Building2,
  Laptop,
  ArrowRight,
  Code,
  Megaphone
} from 'lucide-react';
import NotificationBell from './NotificationBell';

export default function Navbar({ 
  currentPortal, 
  onSwitchPortal, 
  onOpenCreateTicket,
  loggedInCustomer,
  onOpenCustomerLogin,
  onCustomerLogout,
  adminUser,
  onOpenAdminLogin,
  onAdminLogout,
  adminTab,
  onSelectAdminTab,
  onOpenAnnouncements,
  announcements = [],
  readAnnouncementIds = [],
  onMarkAsRead,
  onMarkAllAsRead,
  onShowFeed,
  isFeedHidden
}) {
  return (
    <header className="header-nav">
      {/* Brand logo & title */}
      <div className="brand">
        <div className="brand-icon-wrap">
          {currentPortal === 'admin' ? (
            <ShieldCheck size={22} color="#000000" />
          ) : (
            <Layers size={22} color="#000000" />
          )}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="brand-title">
              {currentPortal === 'admin' ? 'OmniDesk Dev & Admin Desk' : 'OmniDesk Customer Portal'}
            </span>
            {currentPortal === 'admin' && (
              <span style={{
                background: '#fef08a',
                color: '#854d0e',
                border: '1px solid #fde047',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 800
              }}>
                /dev
              </span>
            )}
          </div>
          <span className="brand-subtitle">
            {currentPortal === 'admin' 
              ? '🛠️ Developer & Support Management Console' 
              : (loggedInCustomer 
                  ? `🏢 ${loggedInCustomer.company_name} — Verified Support Desk` 
                  : 'Customer Query, Solution & Ticket Tracking')}
          </span>
        </div>
      </div>

      {/* ADMIN-ONLY NAVIGATION TABS (Only visible when Admin is LOGGED IN) */}
      {currentPortal === 'admin' && adminUser && (
        <div className="admin-nav-tabs">
          <button 
            className={`admin-nav-tab ${adminTab === 'queue' ? 'active' : ''}`}
            onClick={() => onSelectAdminTab('queue')}
          >
            Ticket Queue
          </button>
          <button 
            className={`admin-nav-tab ${adminTab === 'kanban' ? 'active' : ''}`}
            onClick={() => onSelectAdminTab('kanban')}
          >
            Kanban Pipeline
          </button>
          <button 
            className={`admin-nav-tab ${adminTab === 'customers' ? 'active' : ''}`}
            onClick={() => onSelectAdminTab('customers')}
          >
            Customer Accounts
          </button>
        </div>
      )}

      {/* ACTIONS */}
      <div className="header-actions">
        {currentPortal === 'admin' ? (
          <>
            {adminUser ? (
              <>
                <div className="admin-user-badge">
                  <ShieldCheck size={14} color="#b45309" />
                  <span>Admin: <strong>{adminUser.username}</strong></span>
                </div>

                <button 
                  id="btn-open-create-ticket"
                  className="btn-primary"
                  onClick={onOpenCreateTicket}
                >
                  <PlusCircle size={16} />
                  <span>New Ticket</span>
                </button>

                <button
                  id="btn-admin-broadcasts"
                  className="btn-secondary"
                  onClick={onOpenAnnouncements}
                  title="Broadcast Announcements to All Customers"
                  style={{
                    backgroundColor: '#fffbeb',
                    borderColor: '#fde047',
                    color: '#92400e',
                    fontWeight: '700'
                  }}
                >
                  <Megaphone size={15} color="#b45309" />
                  <span>Broadcasts</span>
                </button>

                <a 
                  id="link-django-admin"
                  href="/admin/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  title="Open Django Backend Database Admin"
                >
                  <Database size={15} />
                  <span>DB Admin</span>
                  <ExternalLink size={12} />
                </a>

                {/* Switch to Customer Portal button for staff */}
                <button
                  className="btn-secondary"
                  style={{ fontSize: '0.82rem' }}
                  onClick={() => onSwitchPortal('customer')}
                  title="Visit Customer Facing Portal (/)"
                >
                  <UserCircle size={15} />
                  <span>Customer Portal (/)</span>
                </button>

                {/* Admin Logout button */}
                <button
                  id="btn-admin-logout"
                  className="btn-secondary"
                  style={{ fontSize: '0.82rem', color: '#b91c1c', borderColor: '#fca5a5' }}
                  onClick={onAdminLogout}
                  title="Logout from Dev & Admin Desk"
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <button 
                  className="btn-primary"
                  onClick={onOpenAdminLogin}
                >
                  <ShieldCheck size={16} />
                  <span>Sign In as Admin</span>
                </button>

                <button
                  className="btn-secondary"
                  style={{ fontSize: '0.82rem' }}
                  onClick={() => onSwitchPortal('customer')}
                  title="Visit Customer Facing Portal (/)"
                >
                  <UserCircle size={15} />
                  <span>Customer Portal (/)</span>
                </button>
              </>
            )}
          </>
        ) : (

          /* CUSTOMER PORTAL HEADER: Strict separation - no admin toggle! */
          <>
            {loggedInCustomer ? (
              <>
                <div className="customer-portal-badge">
                  <Building2 size={15} color="#b45309" />
                  <span className="customer-badge-company">{loggedInCustomer.company_name}</span>
                  <span className="customer-badge-sep">•</span>
                  <span className="customer-badge-name">{loggedInCustomer.customer_name}</span>
                  {loggedInCustomer.software_provided && (
                    <span className="customer-badge-software">
                      <Laptop size={12} />
                      {loggedInCustomer.software_provided}
                    </span>
                  )}
                </div>

                <button 
                  id="btn-customer-new-ticket"
                  className="btn-primary"
                  onClick={onOpenCreateTicket}
                >
                  <PlusCircle size={16} />
                  <span>Submit New Query</span>
                </button>

                <button 
                  id="btn-customer-logout"
                  className="btn-secondary"
                  onClick={onCustomerLogout}
                  title="Log out of your company support desk"
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button 
                  id="btn-customer-login-launch"
                  className="btn-primary"
                  onClick={onOpenCustomerLogin}
                >
                  <LogIn size={16} />
                  <span>Customer Sign In</span>
                </button>
              </div>

            )}
          </>
        )}

        {/* Global Notification Bell */}
        <NotificationBell
          announcements={announcements}
          readAnnouncementIds={readAnnouncementIds}
          onMarkAsRead={onMarkAsRead}
          onMarkAllAsRead={onMarkAllAsRead}
          onShowFeed={onShowFeed}
          isFeedHidden={isFeedHidden}
        />
      </div>
    </header>
  );
}
