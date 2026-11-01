import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  CheckCircle2, 
  Clock, 
  User, 
  Building2, 
  Mail, 
  Phone, 
  Lock, 
  MessageCircle, 
  Activity, 
  ShieldCheck,
  ChevronRight,
  Sparkles,
  MessageSquarePlus,
  Paperclip,
  FileText,
  FileArchive,
  Image as ImageIcon,
  Download,
  Trash2,
  ExternalLink,
  Laptop
} from 'lucide-react';

export default function TicketDetailModal({ 
  ticket, 
  isOpen, 
  onClose, 
  onUpdateTicket, 
  onAddMessage,
  isAdmin 
}) {
  const [activeTab, setActiveTab] = useState('discussion'); // 'discussion' | 'activity'
  const [replyMessage, setReplyMessage] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [isSolution, setIsSolution] = useState(false);
  const [senderName, setSenderName] = useState(isAdmin ? 'Alex Morgan (Support Lead)' : (ticket?.customer_name || 'Customer'));
  
  // File / Multimedia attachment states
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [attachmentPreview, setAttachmentPreview] = useState(null);
  const [previewEnlargedImage, setPreviewEnlargedImage] = useState(null);

  // Quick status / agent state
  const [currentStatus, setCurrentStatus] = useState(ticket?.status || 'OPEN');
  const [currentPriority, setCurrentPriority] = useState(ticket?.priority || 'MEDIUM');
  const [assignedAgent, setAssignedAgent] = useState(ticket?.assigned_agent || 'Unassigned');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [updatingMetadata, setUpdatingMetadata] = useState(false);

  const replyInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Sync state whenever selected ticket changes
  useEffect(() => {
    if (ticket) {
      setCurrentStatus(ticket.status || 'OPEN');
      setCurrentPriority(ticket.priority || 'MEDIUM');
      setAssignedAgent(ticket.assigned_agent || 'Unassigned');
      setSenderName(isAdmin ? 'Alex Morgan (Support Lead)' : (ticket.customer_name || 'Customer'));
      setReplyMessage('');
      setIsSolution(false);
      setIsInternal(false);
      setAttachmentFile(null);
      setAttachmentPreview(null);
    }
  }, [ticket, isAdmin]);

  if (!isOpen || !ticket) return null;

  const handleStatusChange = async (newStatus) => {
    setCurrentStatus(newStatus);
    setUpdatingMetadata(true);
    try {
      await onUpdateTicket(ticket.id, { 
        status: newStatus,
        updated_by: isAdmin ? 'Alex Morgan (Admin)' : ticket.customer_name 
      });
    } finally {
      setUpdatingMetadata(false);
    }
  };

  const handlePriorityChange = async (newPriority) => {
    setCurrentPriority(newPriority);
    setUpdatingMetadata(true);
    try {
      await onUpdateTicket(ticket.id, { 
        priority: newPriority,
        updated_by: 'Alex Morgan (Admin)' 
      });
    } finally {
      setUpdatingMetadata(false);
    }
  };

  const handleAgentChange = async (newAgent) => {
    setAssignedAgent(newAgent);
    setUpdatingMetadata(true);
    try {
      await onUpdateTicket(ticket.id, { 
        assigned_agent: newAgent,
        updated_by: 'Alex Morgan (Admin)' 
      });
    } finally {
      setUpdatingMetadata(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAttachmentFile(file);

    // If image, create local preview
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachmentPreview(event.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      setAttachmentPreview(null);
    }
  };

  const removeAttachment = () => {
    setAttachmentFile(null);
    setAttachmentPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim() && !attachmentFile) return;

    setSubmittingReply(true);
    try {
      let payload;

      if (attachmentFile) {
        // Send multipart/form-data for multimedia/files
        const formData = new FormData();
        formData.append('sender_name', senderName || (isAdmin ? 'Support Specialist' : 'Customer'));
        formData.append('sender_role', isAdmin ? 'agent' : 'customer');
        formData.append('message', replyMessage.trim());
        formData.append('is_internal', isAdmin ? isInternal : false);
        formData.append('is_solution', isAdmin ? isSolution : false);
        formData.append('attachment', attachmentFile);
        payload = formData;
      } else {
        payload = {
          sender_name: senderName || (isAdmin ? 'Support Specialist' : 'Customer'),
          sender_role: isAdmin ? 'agent' : 'customer',
          message: replyMessage.trim(),
          is_internal: isAdmin ? isInternal : false,
          is_solution: isAdmin ? isSolution : false,
        };
      }

      await onAddMessage(ticket.id, payload);
      setReplyMessage('');
      setIsSolution(false);
      setIsInternal(false);
      removeAttachment();
    } finally {
      setSubmittingReply(false);
    }
  };

  const focusReplyBox = () => {
    setActiveTab('discussion');
    setTimeout(() => {
      replyInputRef.current?.focus();
      replyInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const isImageFile = (filename, fileType) => {
    if (fileType && fileType.startsWith('image/')) return true;
    if (filename && filename.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) return true;
    return false;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-dialog" 
        style={{ maxWidth: '920px', maxHeight: '94vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="ticket-detail-title"
      >
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="ticket-num" style={{ fontSize: '0.95rem' }}>{ticket.ticket_number}</span>
            <span className={`badge badge-status-${currentStatus}`}>
              {ticket.status_display || currentStatus}
            </span>
            <span className="badge badge-general">
              {ticket.query_type_display}
            </span>
            {ticket.software_product && (
              <span className="badge badge-feature" style={{ background: 'rgba(139, 92, 246, 0.12)' }}>
                <Laptop size={12} /> {ticket.software_product}
              </span>
            )}
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: '0.74rem', padding: '0.2rem 0.6rem', display: 'flex', alignItems: 'center', gap: '4px' }}
              onClick={focusReplyBox}
            >
              <MessageSquarePlus size={13} color="#818cf8" />
              <span>Write Comment / Solution</span>
            </button>
          </div>

          <button 
            id="btn-close-detail-modal"
            className="close-btn" 
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body - Scrollable content */}
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.25rem 1.5rem' }}>
          {/* Title and details */}
          <div>
            <h2 id="ticket-detail-title" style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
              {ticket.title}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.5' }}>
              {ticket.description}
            </p>
          </div>

          {/* Quick Staff Controls in Admin Mode */}
          {isAdmin && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.85rem',
              alignItems: 'center',
              background: 'rgba(30, 41, 59, 0.45)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem 1rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Status:</span>
                <select
                  id="select-ticket-status"
                  className="filter-select"
                  style={{ padding: '0.4rem 1.8rem 0.4rem 0.6rem', fontSize: '0.8rem' }}
                  value={currentStatus}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={updatingMetadata}
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="WAITING_CUSTOMER">Waiting on Customer</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Priority:</span>
                <select
                  id="select-ticket-priority"
                  className="filter-select"
                  style={{ padding: '0.4rem 1.8rem 0.4rem 0.6rem', fontSize: '0.8rem' }}
                  value={currentPriority}
                  onChange={(e) => handlePriorityChange(e.target.value)}
                  disabled={updatingMetadata}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '180px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Assignee:</span>
                <input
                  id="input-ticket-assignee"
                  type="text"
                  className="form-input"
                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem', flex: 1 }}
                  placeholder="Assign agent name..."
                  value={assignedAgent}
                  onChange={(e) => setAssignedAgent(e.target.value)}
                  onBlur={() => handleAgentChange(assignedAgent)}
                />
              </div>
            </div>
          )}

          {/* Customer info card */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '0.75rem',
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1rem',
            fontSize: '0.82rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={15} color="#94a3b8" />
              <span>{ticket.customer_name}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Mail size={15} color="#94a3b8" />
              <a href={`mailto:${ticket.customer_email}`} style={{ color: '#818cf8', textDecoration: 'none' }}>
                {ticket.customer_email}
              </a>
            </div>
            {ticket.company_name && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Building2 size={15} color="#94a3b8" />
                <span>{ticket.company_name}</span>
              </div>
            )}
            {ticket.software_product && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Laptop size={15} color="#a78bfa" />
                <span>Product: <strong>{ticket.software_product}</strong></span>
              </div>
            )}
          </div>

          {/* Solution Banner if ticket has solution */}
          {ticket.resolution_solution && (
            <div className="solution-box">
              <div className="solution-box-title">
                <CheckCircle2 size={18} />
                <span>Official Solution / Resolution Provided</span>
              </div>
              <p className="solution-box-content">{ticket.resolution_solution}</p>
            </div>
          )}

          {/* Tabs for Conversation & Activity Trail */}
          <div style={{
            display: 'flex',
            borderBottom: '1px solid var(--border-subtle)',
            gap: '1rem',
            marginTop: '0.25rem'
          }}>
            <button
              id="tab-discussion"
              style={{
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === 'discussion' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                color: activeTab === 'discussion' ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: 600,
                fontSize: '0.88rem',
                padding: '0.5rem 0.25rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onClick={() => setActiveTab('discussion')}
            >
              <MessageCircle size={16} />
              <span>Conversation & Updates ({ticket.messages?.length || 0})</span>
            </button>

            {isAdmin && (
              <button
                id="tab-activity"
                style={{
                  background: 'transparent',
                  border: 'none',
                  borderBottom: activeTab === 'activity' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                  color: activeTab === 'activity' ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  padding: '0.5rem 0.25rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onClick={() => setActiveTab('activity')}
              >
                <Activity size={16} />
                <span>Audit Trail ({ticket.activities?.length || 0})</span>
              </button>
            )}
          </div>

          {/* Tab 1: Discussion Thread */}
          {activeTab === 'discussion' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Message Bubbles - Scrollable */}
              <div 
                className="conversation-list" 
                style={{ 
                  maxHeight: '260px', 
                  minHeight: '90px',
                  overflowY: 'auto', 
                  paddingRight: '6px',
                  marginBottom: 0
                }}
              >
                {ticket.messages && ticket.messages.map((msg) => {
                  if (!isAdmin && msg.is_internal) return null;

                  const hasAttachment = Boolean(msg.attachment_url || msg.attachment);
                  const isImg = hasAttachment && isImageFile(msg.attachment_name, msg.attachment_type);

                  return (
                    <div 
                      key={msg.id} 
                      className={`chat-bubble ${msg.sender_role} ${msg.is_internal ? 'internal' : ''}`}
                    >
                      <div className="bubble-meta">
                        <span className="bubble-sender">
                          {msg.is_internal && <Lock size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-1px' }} />}
                          {msg.sender_name} 
                          <span style={{ fontWeight: 400, opacity: 0.7, marginLeft: '6px', fontSize: '0.72rem' }}>
                            ({msg.is_internal ? 'Staff Internal Note' : (msg.sender_role === 'agent' ? 'Support Specialist' : 'Customer')})
                          </span>
                        </span>
                        <span>{formatDate(msg.created_at)}</span>
                      </div>
                      <p style={{ whiteSpace: 'pre-wrap' }}>{msg.message}</p>

                      {/* Multimedia / File Attachment Display */}
                      {hasAttachment && (
                        <div style={{ marginTop: '0.65rem' }}>
                          {isImg ? (
                            <div>
                              <img 
                                src={msg.attachment_url || msg.attachment} 
                                alt={msg.attachment_name || "Attachment"}
                                style={{
                                  maxWidth: '240px',
                                  maxHeight: '160px',
                                  borderRadius: '8px',
                                  border: '1px solid rgba(255, 255, 255, 0.15)',
                                  cursor: 'pointer',
                                  display: 'block',
                                  objectFit: 'cover'
                                }}
                                onClick={() => setPreviewEnlargedImage(msg.attachment_url || msg.attachment)}
                                title="Click to view full size"
                              />
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '3px' }}>
                                📷 {msg.attachment_name} ({formatFileSize(msg.attachment_size)})
                              </span>
                            </div>
                          ) : (
                            <a 
                              href={msg.attachment_url || msg.attachment} 
                              download={msg.attachment_name}
                              target="_blank" 
                              rel="noopener noreferrer"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.15)',
                                padding: '0.45rem 0.85rem',
                                borderRadius: '6px',
                                textDecoration: 'none',
                                color: '#e2e8f0',
                                fontSize: '0.8rem',
                                transition: 'all 0.15s ease'
                              }}
                              className="chat-file-download-link"
                            >
                              <FileText size={16} color="#38bdf8" />
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontWeight: 600 }}>{msg.attachment_name}</span>
                                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                                  {formatFileSize(msg.attachment_size)} • Click to Download
                                </span>
                              </div>
                              <Download size={14} style={{ marginLeft: '4px', opacity: 0.7 }} />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Prominent Always-Visible Comment & File Upload Box */}
              <div 
                style={{
                  background: '#fffdf5',
                  border: '1px solid #fde047',
                  boxShadow: '0 4px 16px rgba(245, 158, 11, 0.12)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1rem 1.25rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MessageSquarePlus size={16} color="#d97706" />

                    <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {isAdmin ? 'Add Comment, Solution or Internal Note' : 'Send a Reply / Question'}
                    </strong>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <span>Posting as:</span>
                    <input
                      type="text"
                      className="form-input"
                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.78rem', width: '170px' }}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                    />
                  </div>
                </div>

                {/* Quick Canned Solution Chips for Admins */}
                {isAdmin && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                      Canned Solution Templates:
                    </span>
                    <button
                      type="button"
                      className="badge badge-bug"
                      style={{ cursor: 'pointer', border: '1px solid rgba(244, 63, 94, 0.4)' }}
                      onClick={() => {
                        setReplyMessage("Identified root cause. Hotfix patch has been deployed and verified in production environment. Ticket marked resolved.");
                        setIsSolution(true);
                        setIsInternal(false);
                      }}
                    >
                      ⚡ Bug Hotfix Deployed
                    </button>
                    <button
                      type="button"
                      className="badge badge-feature"
                      style={{ cursor: 'pointer', border: '1px solid rgba(139, 92, 246, 0.4)' }}
                      onClick={() => {
                        setReplyMessage("Feature request reviewed and scheduled for upcoming development cycle. Specifications cataloged in product roadmap.");
                        setIsSolution(true);
                        setIsInternal(false);
                      }}
                    >
                      ⚡ Feature Roadmap Scheduled
                    </button>
                    <button
                      type="button"
                      className="badge badge-maintenance"
                      style={{ cursor: 'pointer', border: '1px solid rgba(16, 185, 129, 0.4)' }}
                      onClick={() => {
                        setReplyMessage("Maintenance tasks completed successfully during operational window. Database and service health verified nominal.");
                        setIsSolution(true);
                        setIsInternal(false);
                      }}
                    >
                      ⚡ Maintenance Completed
                    </button>
                  </div>
                )}

                <form onSubmit={handleSendReply}>
                  <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                    <textarea
                      ref={replyInputRef}
                      id="input-ticket-reply"
                      className="form-textarea"
                      style={{ 
                        minHeight: '75px',
                        background: '#0a0e17',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        fontSize: '0.88rem'
                      }}
                      placeholder={
                        isAdmin
                          ? (isSolution 
                              ? "Enter the confirmed resolution steps for the customer..." 
                              : (isInternal ? "Write an internal staff note (hidden from customer)..." : "Write a response to the customer..."))
                          : "Type your query, upload log files, screenshots, or question here..."
                      }
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                    />
                  </div>

                  {/* Attachment Preview Chip */}
                  {attachmentFile && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'rgba(99, 102, 241, 0.12)',
                      border: '1px solid rgba(99, 102, 241, 0.3)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.4rem 0.75rem',
                      marginBottom: '0.75rem',
                      fontSize: '0.82rem'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {attachmentPreview ? (
                          <img 
                            src={attachmentPreview} 
                            alt="preview" 
                            style={{ width: '32px', height: '32px', objectFit: 'cover', borderRadius: '4px' }}
                          />
                        ) : (
                          <FileText size={18} color="#818cf8" />
                        )}
                        <div>
                          <strong>{attachmentFile.name}</strong>
                          <span style={{ color: 'var(--text-muted)', marginLeft: '6px', fontSize: '0.75rem' }}>
                            ({formatFileSize(attachmentFile.size)})
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={removeAttachment}
                        style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', padding: '2px' }}
                        title="Remove attachment"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      {/* Multimedia File Upload Button */}
                      <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={handleFileSelect}
                      />
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload photos, documents, logs, zip files"
                      >
                        <Paperclip size={14} color="#818cf8" />
                        <span>{attachmentFile ? 'Change File' : 'Attach Photo / File'}</span>
                      </button>

                      {isAdmin && (
                        <>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer', color: '#34d399' }}>
                            <input
                              id="check-is-solution"
                              type="checkbox"
                              checked={isSolution}
                              onChange={(e) => {
                                setIsSolution(e.target.checked);
                                if (e.target.checked) setIsInternal(false);
                              }}
                            />
                            <ShieldCheck size={14} />
                            <strong>Mark as Solution</strong>
                          </label>

                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer', color: '#fbbf24' }}>
                            <input
                              id="check-is-internal"
                              type="checkbox"
                              checked={isInternal}
                              disabled={isSolution}
                              onChange={(e) => setIsInternal(e.target.checked)}
                            />
                            <Lock size={14} />
                            <span>Internal Staff Note</span>
                          </label>
                        </>
                      )}
                    </div>

                    <button
                      type="submit"
                      id="btn-send-ticket-reply"
                      className="btn-primary"
                      disabled={submittingReply || (!replyMessage.trim() && !attachmentFile)}
                      style={{ padding: '0.55rem 1.3rem' }}
                    >
                      <Send size={15} />
                      <span>
                        {submittingReply 
                          ? 'Sending...' 
                          : (isSolution ? 'Submit Solution & Resolve' : (isInternal ? 'Post Internal Note' : 'Post Comment / Upload'))}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Tab 2: Activity Audit Log */}
          {activeTab === 'activity' && isAdmin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {ticket.activities && ticket.activities.map((act) => (
                <div 
                  key={act.id} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.84rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Activity size={15} color="#818cf8" />
                    <span>{act.action}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>• by {act.user}</span>
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    {formatDate(act.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ padding: '0.85rem 1.5rem', background: '#0a0e17' }}>
          <button 
            id="btn-close-detail-footer"
            className="btn-secondary" 
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>

      {/* Fullscreen Image Preview Lightbox */}
      {previewEnlargedImage && (
        <div 
          className="modal-overlay" 
          style={{ zIndex: 99999, background: 'rgba(0, 0, 0, 0.88)' }}
          onClick={() => setPreviewEnlargedImage(null)}
        >
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}>
            <img 
              src={previewEnlargedImage} 
              alt="Enlarged Attachment" 
              style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: '8px', boxShadow: '0 0 30px rgba(0,0,0,0.8)' }}
            />
            <button
              onClick={() => setPreviewEnlargedImage(null)}
              className="close-btn"
              style={{ position: 'absolute', top: '-40px', right: 0, color: '#ffffff' }}
            >
              <X size={26} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
