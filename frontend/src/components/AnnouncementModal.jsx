import React, { useState, useEffect } from 'react';
import { 
  Megaphone, 
  X, 
  Plus, 
  AlertTriangle, 
  Wrench, 
  Sparkles, 
  Trash2, 
  CheckCircle, 
  Power,
  RotateCcw,
  MessageSquare,
  Send,
  Building2,
  Lock
} from 'lucide-react';
import { 
  fetchAnnouncements, 
  createAnnouncement, 
  updateAnnouncement, 
  deleteAnnouncement,
  addAnnouncementComment
} from '../api/ticketsApi';

export default function AnnouncementModal({ isOpen, onClose, onAnnouncementChanged, adminUser }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [replyInput, setReplyInput] = useState({});
  const [activeCommentsAnnId, setActiveCommentsAnnId] = useState(null);
  const [success, setSuccess] = useState(null);

  // Form State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [announcementType, setAnnouncementType] = useState('GENERAL');
  const [createdBy, setCreatedBy] = useState(adminUser?.username || 'Web Admin');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadAllAnnouncements();
      setError(null);
      setSuccess(null);
      if (adminUser?.username) {
        setCreatedBy(adminUser.username);
      }
    }
  }, [isOpen, adminUser]);

  const loadAllAnnouncements = async () => {
    setLoading(true);
    try {
      const data = await fetchAnnouncements(true); // fetch all (active & inactive)
      setAnnouncements(data);
    } catch (err) {
      console.error('Failed to load announcements:', err);
      setError('Failed to load announcements list');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setError('Please provide both title and message.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await createAnnouncement({
        title: title.trim(),
        message: message.trim(),
        announcement_type: announcementType,
        created_by: createdBy.trim() || 'Web Admin',
        is_active: isActive,
      });

      setSuccess('Announcement published! It is now visible to all customers.');
      setTitle('');
      setMessage('');
      setAnnouncementType('GENERAL');
      await loadAllAnnouncements();
      if (onAnnouncementChanged) onAnnouncementChanged();
    } catch (err) {
      setError(err.message || 'Failed to publish announcement');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    try {
      setError(null);
      await updateAnnouncement(item.id, { is_active: !item.is_active });
      await loadAllAnnouncements();
      if (onAnnouncementChanged) onAnnouncementChanged();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to toggle announcement status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await deleteAnnouncement(id);
      await loadAllAnnouncements();
      if (onAnnouncementChanged) onAnnouncementChanged();
    } catch (err) {
      setError('Failed to delete announcement');
    }
  };

  const handleAdminSendReply = async (announcementId, targetCustomerAccountId, companyName) => {
    const text = (replyInput[`${announcementId}_${targetCustomerAccountId}`] || '').trim();
    if (!text) return;

    try {
      await addAnnouncementComment(announcementId, {
        comment: text,
        sender_role: 'admin',
        sender_name: adminUser?.username || 'Web Admin',
        company_name: 'OmniDesk Support',
        reply_to_customer_account: targetCustomerAccountId,
      });

      setReplyInput(prev => ({ ...prev, [`${announcementId}_${targetCustomerAccountId}`]: '' }));
      await loadAllAnnouncements();
      if (onAnnouncementChanged) onAnnouncementChanged();
    } catch (err) {
      setError(err.message || 'Failed to send admin reply');
    }
  };

  return (
    <div className="modal-overlay">
      <div 
        className="modal-content" 
        style={{ 
          maxWidth: '780px', 
          width: '92%', 
          maxHeight: '90vh', 
          display: 'flex', 
          flexDirection: 'column' 
        }}
      >
        {/* Header */}
        <div 
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            borderBottom: '1px solid #e2e8f0', 
            paddingBottom: '1rem',
            marginBottom: '1.25rem' 
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div 
              style={{ 
                backgroundColor: '#fef3c7', 
                color: '#b45309', 
                padding: '0.6rem', 
                borderRadius: '10px' 
              }}
            >
              <Megaphone size={22} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>
                Customer Broadcast Announcements
              </h2>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                Post global announcements visible to <strong>ALL customer portals</strong> while keeping ticket data 100% private.
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="btn-close"
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: '#64748b', 
              cursor: 'pointer',
              padding: '0.5rem',
              borderRadius: '8px'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div 
            style={{ 
              backgroundColor: '#fef2f2', 
              color: '#991b1b', 
              padding: '0.75rem 1rem', 
              borderRadius: '8px', 
              marginBottom: '1rem', 
              fontSize: '0.85rem',
              border: '1px solid #fecaca' 
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div 
            style={{ 
              backgroundColor: '#f0fdf4', 
              color: '#166534', 
              padding: '0.75rem 1rem', 
              borderRadius: '8px', 
              marginBottom: '1rem', 
              fontSize: '0.85rem',
              border: '1px solid #bbf7d0',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <CheckCircle size={16} />
            {success}
          </div>
        )}

        {/* Body Container */}
        <div style={{ overflowY: 'auto', flex: 1, paddingRight: '0.5rem' }}>
          
          {/* New Announcement Form */}
          <div 
            style={{ 
              backgroundColor: '#fffdf5', 
              border: '1.5px solid #fde047', 
              borderRadius: '12px', 
              padding: '1.25rem',
              marginBottom: '1.5rem'
            }}
          >
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: '700', color: '#854d0e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={18} />
              Post New Announcement for All Customers
            </h3>

            <form onSubmit={handleCreate}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem' }}>
                    Announcement Category
                  </label>
                  <select
                    value={announcementType}
                    onChange={(e) => setAnnouncementType(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      fontSize: '0.88rem',
                      fontWeight: '600'
                    }}
                  >
                    <option value="GENERAL">📢 General Notice</option>
                    <option value="MAINTENANCE">🔧 System Maintenance</option>
                    <option value="RELEASE">✨ New Feature / Release</option>
                    <option value="URGENT">🚨 Urgent Alert</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem' }}>
                    Author Name
                  </label>
                  <input
                    type="text"
                    value={createdBy}
                    onChange={(e) => setCreatedBy(e.target.value)}
                    placeholder="OmniDesk Web Admin"
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      fontSize: '0.88rem'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem' }}>
                  Headline / Title <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Scheduled Infrastructure Upgrade This Saturday at 2:00 AM"
                  required
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    fontSize: '0.9rem',
                    fontWeight: '600'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem' }}>
                  Announcement Message <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Provide all details that customers need to know. This will be prominently shown on every customer's portal dashboard."
                  rows={3}
                  required
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    fontSize: '0.88rem',
                    fontFamily: 'inherit',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', color: '#334155' }}>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    style={{ accentColor: '#eab308', width: '16px', height: '16px' }}
                  />
                  Publish as Active immediately
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: '#eab308',
                    color: '#0f172a',
                    fontWeight: '700',
                    fontSize: '0.88rem',
                    padding: '0.65rem 1.4rem',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 2px 6px rgba(234, 179, 8, 0.3)'
                  }}
                >
                  <Megaphone size={16} />
                  {saving ? 'Publishing...' : 'Publish to All Customers'}
                </button>
              </div>
            </form>
          </div>

          {/* Active & Past Announcements Feed */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>
                Published Announcements ({announcements.length})
              </h3>
              <button
                onClick={loadAllAnnouncements}
                disabled={loading}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#b45309',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <RotateCcw size={14} /> Refresh
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b' }}>
                Loading announcements...
              </div>
            ) : announcements.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                No announcements posted yet. Use the form above to broadcast your first message.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {announcements.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      border: item.is_active ? '1px solid #fde047' : '1px solid #e2e8f0',
                      backgroundColor: item.is_active ? '#ffffff' : '#f8fafc',
                      borderRadius: '10px',
                      padding: '0.85rem 1rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '1rem',
                      opacity: item.is_active ? 1 : 0.65
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: '700',
                            padding: '0.15rem 0.45rem',
                            borderRadius: '4px',
                            backgroundColor: item.is_active ? '#fef3c7' : '#e2e8f0',
                            color: item.is_active ? '#b45309' : '#64748b'
                          }}
                        >
                          {item.announcement_type_display || item.announcement_type}
                        </span>
                        
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: '700',
                            padding: '0.15rem 0.45rem',
                            borderRadius: '4px',
                            backgroundColor: item.is_active ? '#dcfce7' : '#f1f5f9',
                            color: item.is_active ? '#15803d' : '#94a3b8'
                          }}
                        >
                          {item.is_active ? '● LIVE / VISIBLE' : '○ INACTIVE'}
                        </span>

                        <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>
                          {item.title}
                        </strong>
                      </div>

                      <p style={{ margin: '0 0 0.4rem 0', fontSize: '0.84rem', color: '#334155', lineHeight: '1.4' }}>
                        {item.message}
                      </p>

                      <div style={{ fontSize: '0.74rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.35rem' }}>
                        <span>By <strong>{item.created_by}</strong> • {new Date(item.created_at).toLocaleString()}</span>
                        <button
                          onClick={() => setActiveCommentsAnnId(activeCommentsAnnId === item.id ? null : item.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#b45309',
                            fontWeight: '700',
                            fontSize: '0.74rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: 0
                          }}
                        >
                          <MessageSquare size={13} />
                          <span>Customer Inquiries ({(item.comments || []).length})</span>
                        </button>
                      </div>

                      {/* Customer Inquiries Drawer for Admin */}
                      {activeCommentsAnnId === item.id && (
                        <div 
                          style={{ 
                            marginTop: '0.75rem', 
                            paddingTop: '0.75rem', 
                            borderTop: '1px dashed #cbd5e1',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.65rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.74rem', color: '#64748b' }}>
                            <Lock size={12} color="#059669" />
                            <span>Customer inquiries are strictly isolated — other customers cannot see these comments.</span>
                          </div>

                          {(item.comments || []).length === 0 ? (
                            <div style={{ fontSize: '0.78rem', color: '#94a3b8', padding: '0.4rem 0' }}>
                              No inquiries received from customers on this announcement yet.
                            </div>
                          ) : (
                            (item.comments || []).map((comm) => (
                              <div
                                key={comm.id}
                                style={{
                                  backgroundColor: comm.is_admin_reply ? '#fffdf5' : '#ffffff',
                                  border: comm.is_admin_reply ? '1px solid #fde047' : '1px solid #e2e8f0',
                                  borderRadius: '8px',
                                  padding: '0.6rem 0.75rem',
                                  fontSize: '0.8rem'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    {comm.is_admin_reply ? (
                                      <strong style={{ color: '#b45309' }}>🛡️ Admin Reply (to {comm.reply_to_customer_account ? `Customer #${comm.reply_to_customer_account}` : 'Client'})</strong>
                                    ) : (
                                      <>
                                        <Building2 size={13} color="#d97706" />
                                        <strong style={{ color: '#0f172a' }}>{comm.company_name || 'Customer'}</strong>
                                        <span style={{ color: '#64748b', fontSize: '0.72rem' }}>({comm.sender_name})</span>
                                      </>
                                    )}
                                  </div>
                                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                                    {new Date(comm.created_at).toLocaleString()}
                                  </span>
                                </div>
                                <p style={{ margin: 0, color: '#334155', lineHeight: '1.4' }}>
                                  {comm.comment}
                                </p>

                                {/* Admin reply directly to this customer inquiry */}
                                {!comm.is_admin_reply && comm.customer_account && (
                                  <div style={{ marginTop: '0.5rem', display: 'flex', gap: '4px' }}>
                                    <input
                                      type="text"
                                      placeholder={`Reply directly to ${comm.company_name}...`}
                                      value={replyInput[`${item.id}_${comm.customer_account}`] || ''}
                                      onChange={(e) => setReplyInput(prev => ({
                                        ...prev,
                                        [`${item.id}_${comm.customer_account}`]: e.target.value
                                      }))}
                                      style={{
                                        flex: 1,
                                        padding: '0.35rem 0.6rem',
                                        fontSize: '0.76rem',
                                        borderRadius: '6px',
                                        border: '1px solid #cbd5e1'
                                      }}
                                    />
                                    <button
                                      onClick={() => handleAdminSendReply(item.id, comm.customer_account, comm.company_name)}
                                      style={{
                                        backgroundColor: '#eab308',
                                        border: 'none',
                                        padding: '0.35rem 0.65rem',
                                        borderRadius: '6px',
                                        fontSize: '0.74rem',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '3px'
                                      }}
                                    >
                                      <Send size={12} />
                                      <span>Reply</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                      <button
                        onClick={() => handleToggleActive(item)}
                        title={item.is_active ? 'Deactivate announcement' : 'Activate announcement'}
                        style={{
                          backgroundColor: item.is_active ? '#fef3c7' : '#f1f5f9',
                          border: 'none',
                          color: item.is_active ? '#b45309' : '#64748b',
                          padding: '0.45rem 0.75rem',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem'
                        }}
                      >
                        <Power size={14} />
                        {item.is_active ? 'Active' : 'Paused'}
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        title="Delete announcement"
                        style={{
                          backgroundColor: '#fee2e2',
                          border: 'none',
                          color: '#dc2626',
                          padding: '0.45rem 0.6rem',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              backgroundColor: '#f1f5f9',
              color: '#334155',
              border: 'none',
              padding: '0.6rem 1.25rem',
              borderRadius: '8px',
              fontWeight: '700',
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
