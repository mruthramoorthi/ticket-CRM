import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import StatsOverview from './components/StatsOverview';
import FilterBar from './components/FilterBar';
import TicketCard from './components/TicketCard';
import KanbanBoard from './components/KanbanBoard';
import CustomerDirectory from './components/CustomerDirectory';
import TicketFormModal from './components/TicketFormModal';
import TicketDetailModal from './components/TicketDetailModal';
import CustomerLoginModal from './components/CustomerLoginModal';
import CustomerRegisterModal from './components/CustomerRegisterModal';
import AdminLoginModal from './components/AdminLoginModal';
import AnnouncementBanner from './components/AnnouncementBanner';
import AnnouncementModal from './components/AnnouncementModal';
import LeftFeed from './components/LeftFeed';
import RightSidebar from './components/RightSidebar';
import { 
  fetchTickets, 
  fetchStats, 
  createTicket, 
  updateTicket, 
  addTicketMessage, 
  fetchTicketDetail,
  fetchCustomers,
  fetchAnnouncements
} from './api/ticketsApi';
import { 
  PlusCircle, 
  RefreshCw, 
  HelpCircle, 
  SearchX, 
  Sparkles,
  LayoutGrid,
  Columns3,
  Users,
  LogIn,
  ShieldCheck,
  Building2,
  Laptop,
  Lock,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  Code,
  Radio,
  ChevronLeft
} from 'lucide-react';

function getRoutePortal() {
  if (typeof window === 'undefined') return 'customer';
  const path = window.location.pathname.toLowerCase();
  const search = window.location.search.toLowerCase();
  if (
    path === '/dev' || 
    path.startsWith('/dev/') || 
    search.includes('portal=admin') || 
    search.includes('admin') || 
    search.includes('dev')
  ) {
    return 'admin';
  }
  return 'customer';
}

export default function App() {
  // Customer Authentication state (for / customer portal)
  const [loggedInCustomer, setLoggedInCustomer] = useState(() => {
    try {
      const saved = localStorage.getItem('omnidesk_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Admin / Dev Authentication state (for /dev portal)
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem('omnidesk_admin_auth');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });


  // Route-based portal state: strictly segregated between / and /dev
  const [currentPortal, setCurrentPortal] = useState(getRoutePortal);
  const [adminTab, setAdminTab] = useState('queue'); // 'queue' | 'kanban' | 'customers'

  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [queryType, setQueryType] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [priority, setPriority] = useState('ALL');
  const [customerEmail, setCustomerEmail] = useState('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCustomerLoginOpen, setIsCustomerLoginOpen] = useState(false);
  const [isRegisterCustomerOpen, setIsRegisterCustomerOpen] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);

  // Left Feed Visibility & Unread Tracker State
  const [isFeedHidden, setIsFeedHidden] = useState(() => {
    try {
      return localStorage.getItem('omnidesk_feed_hidden') === 'true';
    } catch {
      return false;
    }
  });

  const [isRightSidebarHidden, setIsRightSidebarHidden] = useState(() => {
    try {
      return localStorage.getItem('omnidesk_right_sidebar_hidden') === 'true';
    } catch {
      return false;
    }
  });

  const [readAnnouncementIds, setReadAnnouncementIds] = useState(() => {
    try {
      const saved = localStorage.getItem('omnidesk_read_announcements');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleToggleFeed = (hidden) => {
    setIsFeedHidden(hidden);
    try {
      localStorage.setItem('omnidesk_feed_hidden', String(hidden));
    } catch (e) {}
  };

  const handleToggleRightSidebar = (hidden) => {
    setIsRightSidebarHidden(hidden);
    try {
      localStorage.setItem('omnidesk_right_sidebar_hidden', String(hidden));
    } catch (e) {}
  };

  const handleMarkAsRead = (id) => {
    setReadAnnouncementIds((prev) => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id];
      try {
        localStorage.setItem('omnidesk_read_announcements', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleMarkAllAsRead = () => {
    const allIds = announcements.map((a) => a.id);
    setReadAnnouncementIds(allIds);
    try {
      localStorage.setItem('omnidesk_read_announcements', JSON.stringify(allIds));
    } catch (e) {}
  };

  // Toast / notification message
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Synchronize route on browser back/forward or URL changes
  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPortal(getRoutePortal());
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const handleSwitchPortal = (portal) => {
    if (portal === 'admin') {
      window.history.pushState(null, '', '/dev');
      setCurrentPortal('admin');
    } else {
      window.history.pushState(null, '', '/');
      setCurrentPortal('customer');
    }
    setSearch('');
    setQueryType('ALL');
    setStatus('ALL');
    setPriority('ALL');
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch global announcements for all customers & staff
      const announcementsPromise = fetchAnnouncements(false).catch(() => []);

      // STRICT PRIVACY: ZERO DATA ACCESS WITHOUT LOGIN!
      if (currentPortal === 'admin' && !adminUser) {
        setTickets([]);
        setStats(null);
        setCustomers([]);
        const ann = await announcementsPromise;
        setAnnouncements(ann);
        setLoading(false);
        return;
      }

      if (currentPortal === 'customer' && !loggedInCustomer) {
        setTickets([]);
        setStats(null);
        setCustomers([]);
        const ann = await announcementsPromise;
        setAnnouncements(ann);
        setLoading(false);
        return;
      }

      // In customer portal mode (/): STRICT DATA ISOLATION!
      // In dev/admin portal mode (/dev): GLOBAL TRIAGE!
      const isCustMode = currentPortal === 'customer';

      const custParams = isCustMode ? {
        portal_mode: 'customer',
        customer_account_id: loggedInCustomer ? loggedInCustomer.id : undefined,
        customer_email: loggedInCustomer ? loggedInCustomer.email : (customerEmail || undefined),
      } : {
        portal_mode: 'admin',
        customer_email: customerEmail || undefined,
      };

      const [ticketsData, statsData, customersData, annData] = await Promise.all([
        fetchTickets({
          search,
          query_type: queryType,
          status,
          priority: currentPortal === 'admin' ? priority : 'ALL',
          ...custParams
        }),
        currentPortal === 'admin' ? fetchStats().catch(() => null) : Promise.resolve(null),
        currentPortal === 'admin' ? fetchCustomers().catch(() => []) : Promise.resolve([]),
        fetchAnnouncements(false, custParams).catch(() => [])
      ]);

      setTickets(ticketsData);
      if (statsData) setStats(statsData);
      if (customersData) setCustomers(customersData);
      setAnnouncements(annData);
    } catch (err) {
      console.error(err);
      setError('Unable to connect to the CRM Backend API. Please check that Django server is running on port 8001.');
    } finally {
      setLoading(false);
    }
  }, [search, queryType, status, priority, customerEmail, currentPortal, loggedInCustomer, adminUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Customer Auth Handlers
  const handleCustomerLoginSuccess = (customer) => {
    setLoggedInCustomer(customer);
    try {
      localStorage.setItem('omnidesk_customer', JSON.stringify(customer));
    } catch (e) {}
    showToast(`Welcome back, ${customer.customer_name}! Logged into ${customer.company_name}.`);
  };

  const handleCustomerLogout = () => {
    setLoggedInCustomer(null);
    try {
      localStorage.removeItem('omnidesk_customer');
    } catch (e) {}
    showToast('Logged out of Customer Portal.');
  };

  // Admin Auth Handlers
  const handleAdminLoginSuccess = (admin) => {
    setAdminUser(admin);
    try {
      localStorage.setItem('omnidesk_admin_auth', JSON.stringify(admin));
    } catch (e) {}
    handleSwitchPortal('admin');
    showToast('Authenticated as Support Administrator.');
  };

  const handleAdminLogout = () => {
    setAdminUser(null);
    try {
      localStorage.removeItem('omnidesk_admin_auth');
    } catch (e) {}
    setIsAdminLoginOpen(true);
    showToast('Logged out of Web Admin Panel.');
  };


  const handleOpenDetail = async (ticket) => {
    try {
      const fullTicket = await fetchTicketDetail(ticket.id);
      setSelectedTicket(fullTicket);
      setIsDetailModalOpen(true);
    } catch (err) {
      setSelectedTicket(ticket);
      setIsDetailModalOpen(true);
    }
  };

  const handleCreateTicketSubmit = async (formData) => {
    const newTicket = await createTicket(formData);
    showToast(`Ticket #${newTicket.ticket_number} created successfully!`);
    await loadData();
    handleOpenDetail(newTicket);
  };

  const handleUpdateTicket = async (ticketId, updateData) => {
    const updated = await updateTicket(ticketId, updateData);
    setSelectedTicket(updated);
    showToast(`Ticket #${updated.ticket_number} updated.`);
    await loadData();
  };

  const handleAddMessage = async (ticketId, messageData) => {
    const updated = await addTicketMessage(ticketId, messageData);
    setSelectedTicket(updated);
    showToast('Response successfully added to ticket.');
    await loadData();
  };

  const handleQuickAdvance = async (ticketId, newStatus) => {
    await handleUpdateTicket(ticketId, { status: newStatus, updated_by: 'Alex Morgan (Admin)' });
  };

  const handleFilterByCustomer = (email) => {
    setCustomerEmail(email);
    setSearch(email);
    setAdminTab('queue');
  };

  const handleCustomerRegistered = async (newCustomer) => {
    showToast(`Customer account ${newCustomer.customer_id} (${newCustomer.company_name}) registered!`);
    await loadData();
  };

  return (
    <div className="app-container">
      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 99999,
          background: toast.type === 'success' ? '#059669' : '#dc2626',
          color: '#ffffff',
          padding: '0.75rem 1.25rem',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)',
          fontSize: '0.88rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          animation: 'fadeIn 0.2s ease-in-out'
        }}>
          <Sparkles size={16} />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Navigation */}
      <Navbar
        currentPortal={currentPortal}
        onSwitchPortal={handleSwitchPortal}
        onOpenCreateTicket={() => setIsCreateModalOpen(true)}
        loggedInCustomer={loggedInCustomer}
        onOpenCustomerLogin={() => setIsCustomerLoginOpen(true)}
        onCustomerLogout={handleCustomerLogout}
        adminUser={adminUser}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onAdminLogout={handleAdminLogout}
        adminTab={adminTab}
        onSelectAdminTab={(tab) => setAdminTab(tab)}
        onOpenAnnouncements={() => setIsAnnouncementModalOpen(true)}
        announcements={announcements}
        readAnnouncementIds={readAnnouncementIds}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onShowFeed={() => handleToggleFeed(false)}
        isFeedHidden={isFeedHidden}
      />

      {/* Main Wrapper */}
      <main className="main-wrapper">
        <div className={`content-layout ${isFeedHidden ? 'feed-hidden' : ''}`}>
          {/* Live Feed Sidebar on the Left with light shake on new announcements */}
          {!isFeedHidden && (
            <LeftFeed
              announcements={announcements}
              onHideFeed={() => handleToggleFeed(true)}
              readAnnouncementIds={readAnnouncementIds}
              onMarkAsRead={handleMarkAsRead}
              onMarkAllAsRead={handleMarkAllAsRead}
              loggedInCustomer={loggedInCustomer}
              adminUser={adminUser}
              onCommentSubmitted={loadData}
            />
          )}

          {/* Main Content Pane */}
          <div className="main-content-pane">
            {/* Show top banner if left feed is hidden or for high urgency */}
            {isFeedHidden && <AnnouncementBanner announcements={announcements} />}

            {/* Banner Section */}
            <section className="hero-banner">
          <div className="hero-welcome">
            <div>
              <h1>
                {currentPortal === 'admin' 
                  ? (adminUser ? 'Dev & Web Admin Management Desk' : 'Web Admin Console Restricted') 
                  : (loggedInCustomer 
                      ? `${loggedInCustomer.company_name} — Support Portal`
                      : 'Customer Query & Solution Portal')}
              </h1>
              <p>
                {currentPortal === 'admin'
                  ? (adminUser 
                      ? 'Full developer and admin console (/dev): Register client software, triage bugs, track Kanban stages, and publish verified solutions.'
                      : 'Please sign in with administrator credentials to access the developer desk, ticket queue, and customer accounts.')
                  : (loggedInCustomer 
                      ? `Access verified solutions and log queries for your software: ${loggedInCustomer.software_provided || 'Enterprise Suite'}. Only your company queries are displayed.`
                      : 'Sign in to access your company queries, report bugs, request changes, or reset your password via OTP.')}
              </p>
            </div>

            {((currentPortal === 'admin' && adminUser) || (currentPortal === 'customer' && loggedInCustomer)) && (
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <button 
                  id="btn-refresh-tickets"
                  className="btn-secondary" 
                  onClick={loadData}
                  title="Refresh Tickets"
                >
                  <RefreshCw size={15} className={loading ? 'spin' : ''} />
                  <span>Refresh</span>
                </button>

                {currentPortal === 'customer' && loggedInCustomer ? (
                  <button
                    id="btn-customer-new-ticket-hero"
                    className="btn-primary"
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    <PlusCircle size={16} />
                    <span>Submit New Query</span>
                  </button>
                ) : (currentPortal === 'admin' && adminUser) ? (
                  <button
                    id="btn-admin-new-ticket-hero"
                    className="btn-primary"
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    <PlusCircle size={16} />
                    <span>+ Create Ticket</span>
                  </button>
                ) : null}
              </div>
            )}
          </div>


          {/* Stats Overview (Admin Mode /dev) */}
          {currentPortal === 'admin' && adminUser && <StatsOverview stats={stats} />}

        </section>

        {/* DEV / ADMIN MODE (/dev): If Logged out, show Admin Login Card */}
        {currentPortal === 'admin' && !adminUser && (
          <div style={{
            background: '#ffffff',
            border: '2px solid #fde047',
            boxShadow: '0 8px 30px rgba(245, 158, 11, 0.12)',
            borderRadius: 'var(--radius-lg)',
            padding: '2.75rem 2rem',
            textAlign: 'center',
            maxWidth: '520px',
            margin: '3rem auto'
          }}>
            <div style={{
              width: '58px',
              height: '58px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #eab308 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem auto',
              boxShadow: '0 4px 16px rgba(245, 158, 11, 0.35)'
            }}>
              <ShieldCheck size={28} color="#000000" />
            </div>

            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.65rem', color: '#0f172a' }}>
              Dev & Web Admin Authentication
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              Please enter your administrator username and password to access the triage queue, Kanban pipeline, and customer portfolios.
            </p>

            <button
              className="btn-primary"
              style={{ padding: '0.75rem 1.75rem', fontSize: '0.95rem' }}
              onClick={() => setIsAdminLoginOpen(true)}
            >
              <LogIn size={18} />
              <span>Sign In as Admin</span>
            </button>
          </div>
        )}

        {/* CUSTOMER MODE (/): If Not Logged In, show Login Banner */}
        {currentPortal === 'customer' && !loggedInCustomer && (

          <div style={{
            background: '#ffffff',
            border: '2px solid #fde047',
            boxShadow: '0 8px 30px rgba(245, 158, 11, 0.12)',
            borderRadius: 'var(--radius-lg)',
            padding: '2.75rem 2rem',
            textAlign: 'center',
            maxWidth: '680px',
            margin: '2rem auto'
          }}>
            <div style={{
              width: '58px',
              height: '58px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #eab308 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem auto',
              boxShadow: '0 4px 16px rgba(245, 158, 11, 0.35)'
            }}>
              <KeyRound size={28} color="#000000" />
            </div>

            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.65rem', color: '#0f172a' }}>
              Sign In to Your Company Support Portal
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              Your company queries and maintenance tasks are strictly private. Log in with your assigned <strong>Customer ID</strong> and password to submit queries and access solutions.
            </p>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                id="btn-customer-portal-signin"
                className="btn-primary"
                style={{ padding: '0.75rem 1.75rem', fontSize: '0.95rem' }}
                onClick={() => setIsCustomerLoginOpen(true)}
              >
                <LogIn size={18} />
                <span>Customer Sign In</span>
              </button>

              <button
                id="btn-customer-portal-reset"
                className="btn-secondary"
                style={{ padding: '0.75rem 1.25rem', fontSize: '0.9rem' }}
                onClick={() => setIsCustomerLoginOpen(true)}
              >
                <Lock size={16} />
                <span>Forgot Password? (Reset via OTP)</span>
              </button>
            </div>
          </div>
        )}

        {/* Filter Toolbar (Shown in Queue view or logged-in Customer Mode) */}
        {((currentPortal === 'admin' && adminUser && adminTab === 'queue') || (currentPortal === 'customer' && loggedInCustomer)) && (

          <FilterBar
            search={search}
            setSearch={setSearch}
            queryType={queryType}
            setQueryType={setQueryType}
            status={status}
            setStatus={setStatus}
            priority={priority}
            setPriority={setPriority}
            customerEmail={currentPortal === 'admin' ? customerEmail : ''}
            setCustomerEmail={setCustomerEmail}
            isCustomerMode={currentPortal === 'customer'}
          />
        )}

        {/* Error Alert */}
        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <HelpCircle size={24} />
            <div>
              <strong style={{ display: 'block', marginBottom: '2px' }}>Connection Error</strong>
              <span style={{ fontSize: '0.88rem' }}>{error}</span>
            </div>
          </div>
        )}

        {/* Dynamic Main Views */}
        {((currentPortal === 'customer' && !loggedInCustomer) || (currentPortal === 'admin' && !adminUser)) ? null : (
          <>

            {loading && tickets.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
                <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem auto' }} />
                <p>Loading queries from CRM backend...</p>
              </div>
            ) : currentPortal === 'admin' && adminTab === 'kanban' ? (
              <KanbanBoard
                tickets={tickets}
                onSelectTicket={handleOpenDetail}
                onUpdateStatus={handleQuickAdvance}
              />
            ) : currentPortal === 'admin' && adminTab === 'customers' ? (
              <CustomerDirectory
                customers={customers}
                onFilterByCustomer={handleFilterByCustomer}
                onOpenRegisterModal={() => setIsRegisterCustomerOpen(true)}
              />
            ) : tickets.length === 0 ? (
              <div style={{
                background: '#ffffff',
                border: '2px dashed #fde047',
                borderRadius: 'var(--radius-lg)',
                padding: '3.5rem 2rem',
                textAlign: 'center',
                maxWidth: '560px',
                margin: '2rem auto',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <SearchX size={44} color="#d97706" style={{ margin: '0 auto 1rem auto' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem', color: '#0f172a' }}>
                  {currentPortal === 'customer' ? 'No Queries Logged Yet' : 'No tickets found'}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                  {currentPortal === 'customer'
                    ? `Welcome, ${loggedInCustomer.company_name}! You have no active queries. Submit a new query whenever you need technical support, maintenance, or feature requests.`
                    : (search || queryType !== 'ALL' || status !== 'ALL'
                        ? 'Try adjusting your search query or reset your filters.'
                        : 'There are currently no tickets logged. Get started by creating your first ticket.')}
                </p>
                <button 
                  id="btn-empty-create-ticket"
                  className="btn-primary" 
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  <PlusCircle size={16} />
                  <span>Submit First Query</span>
                </button>
              </div>
            ) : (
              <div className="tickets-grid">
                {tickets.map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    ticket={ticket}
                    onClick={handleOpenDetail}
                  />
                ))}
              </div>
            )}
          </>
        )}
          </div>

          {/* Right Sidebar: Company Support Hub (Customer) / Admin Intelligence (Dev) */}
          {!isRightSidebarHidden && (
            <RightSidebar
              currentPortal={currentPortal}
              loggedInCustomer={loggedInCustomer}
              adminUser={adminUser}
              stats={stats}
              tickets={tickets}
              customers={customers}
              onOpenCreateTicket={() => setIsCreateModalOpen(true)}
              onOpenAnnouncements={() => setIsAnnouncementModalOpen(true)}
              onOpenRegisterCustomer={() => setIsRegisterCustomerOpen(true)}
              onOpenCustomerLogin={() => setIsCustomerLoginOpen(true)}
              onHideRightSidebar={() => handleToggleRightSidebar(true)}
            />
          )}
        </div>

        {/* Floating / Docked Show Feed Button when hidden */}
        {isFeedHidden && (
          <button
            id="btn-show-feed-dock"
            className="btn-show-feed-dock"
            onClick={() => handleToggleFeed(false)}
            title="Expand Broadcast Feed on Left"
          >
            <Radio size={16} />
            <span>Show Live Feed</span>
            {announcements.filter(a => a.is_active && !readAnnouncementIds.includes(a.id)).length > 0 && (
              <span
                style={{
                  background: '#ef4444',
                  color: '#ffffff',
                  borderRadius: '9999px',
                  fontSize: '0.68rem',
                  padding: '2px 7px',
                  fontWeight: '900',
                  boxShadow: '0 2px 6px rgba(239, 68, 68, 0.4)'
                }}
              >
                {announcements.filter(a => a.is_active && !readAnnouncementIds.includes(a.id)).length} NEW
              </span>
            )}
          </button>
        )}

        {/* Floating / Docked Show Right Panel Button when hidden */}
        {isRightSidebarHidden && (
          <button
            id="btn-show-panel-dock"
            className="btn-show-panel-dock"
            onClick={() => handleToggleRightSidebar(false)}
            title="Expand Support Hub on Right"
          >
            <ChevronLeft size={16} />
            <span>{currentPortal === 'admin' ? 'Admin Hub' : 'Support Hub'}</span>
          </button>
        )}
      </main>

      {/* Footer with direct Web Admin access */}
      <footer style={{
        marginTop: 'auto',
        borderTop: '2px solid #fef08a',
        padding: '1.25rem 2rem',
        background: '#ffffff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
        fontSize: '0.82rem',
        color: 'var(--text-muted)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 600, color: '#0f172a' }}>OmniDesk CRM</span>
          <span>•</span>
          <span>Enterprise Ticket, Query & Customer Portal</span>
        </div>
        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          {currentPortal === 'admin' ? (
            <>
              <button
                onClick={() => handleSwitchPortal('customer')}
                className="btn-text-subtle"
                style={{ fontSize: '0.8rem', color: '#b45309', fontWeight: 700 }}
              >
                <span>Switch to Customer Portal (/)</span>
              </button>
              <span>•</span>
              <a
                href="/admin/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}
              >
                <span>Django DB Admin ↗</span>
              </a>
            </>
          ) : (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Enterprise Query & Solution System • All Rights Reserved
            </span>
          )}
        </div>
      </footer>


      {/* Ticket Create Modal */}
      <TicketFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmitSuccess={handleCreateTicketSubmit}
        loggedInCustomer={currentPortal === 'customer' ? loggedInCustomer : null}
      />

      {/* Ticket Detail & Management Modal with Multimedia Support */}
      <TicketDetailModal
        ticket={selectedTicket}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedTicket(null);
        }}
        onUpdateTicket={handleUpdateTicket}
        onAddMessage={handleAddMessage}
        isAdmin={currentPortal === 'admin'}
      />

      {/* Customer Portal Login & OTP Reset Modal */}
      <CustomerLoginModal
        isOpen={isCustomerLoginOpen}
        onClose={() => setIsCustomerLoginOpen(false)}
        onLoginSuccess={handleCustomerLoginSuccess}
      />

      {/* Admin Customer Registration Modal */}
      <CustomerRegisterModal
        isOpen={isRegisterCustomerOpen}
        onClose={() => setIsRegisterCustomerOpen(false)}
        onCustomerRegistered={handleCustomerRegistered}
      />

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Admin Broadcast Announcements Modal */}
      <AnnouncementModal
        isOpen={isAnnouncementModalOpen}
        onClose={() => setIsAnnouncementModalOpen(false)}
        onAnnouncementChanged={loadData}
        adminUser={adminUser}
      />
    </div>
  );
}
