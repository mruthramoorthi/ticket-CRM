import React, { useState, useEffect } from 'react';
import { X, Send, AlertCircle, Sparkles, Laptop } from 'lucide-react';

export default function TicketFormModal({ 
  isOpen, 
  onClose, 
  onSubmitSuccess,
  loggedInCustomer 
}) {
  const [formData, setFormData] = useState({
    title: '',
    query_type: 'GENERAL_QUERY',
    priority: 'MEDIUM',
    customer_name: '',
    customer_email: '',
    company_name: '',
    customer_phone: '',
    software_product: '',
    customer_account: null,
    description: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (loggedInCustomer) {
      setFormData(prev => ({
        ...prev,
        customer_name: loggedInCustomer.customer_name || '',
        customer_email: loggedInCustomer.email || '',
        company_name: loggedInCustomer.company_name || '',
        customer_phone: loggedInCustomer.phone || '',
        software_product: loggedInCustomer.software_provided || '',
        customer_account: loggedInCustomer.id,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        customer_account: null,
      }));
    }
  }, [loggedInCustomer, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim() || !formData.customer_email.trim() || !formData.customer_name.trim()) {
      setError('Please fill in all required fields (Name, Email, Title, and Description).');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSubmitSuccess(formData);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-dialog" 
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="modal-ticket-title"
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} color="#818cf8" />
            <h2 id="modal-ticket-title">Create New Support Query / Ticket</h2>
          </div>
          <button 
            id="btn-close-create-modal"
            className="close-btn" 
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body">
            {error && (
              <div style={{
                background: 'rgba(244, 63, 94, 0.15)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                color: '#f43f5e',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.85rem'
              }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-grid">
              {/* Customer Name */}
              <div className="form-group">
                <label className="form-label">Customer Name *</label>
                <input
                  id="form-customer-name"
                  type="text"
                  name="customer_name"
                  required
                  placeholder="e.g. Alex Johnson"
                  className="form-input"
                  value={formData.customer_name}
                  onChange={handleChange}
                  disabled={Boolean(loggedInCustomer)}
                />
              </div>

              {/* Customer Email */}
              <div className="form-group">
                <label className="form-label">Customer Email *</label>
                <input
                  id="form-customer-email"
                  type="email"
                  name="customer_email"
                  required
                  placeholder="e.g. alex@company.com"
                  className="form-input"
                  value={formData.customer_email}
                  onChange={handleChange}
                  disabled={Boolean(loggedInCustomer)}
                />
              </div>

              {/* Company Name */}
              <div className="form-group">
                <label className="form-label">Company / Organization *</label>
                <input
                  id="form-company-name"
                  type="text"
                  name="company_name"
                  required
                  placeholder="e.g. Acorn Industries"
                  className="form-input"
                  value={formData.company_name}
                  onChange={handleChange}
                  disabled={Boolean(loggedInCustomer)}
                />
              </div>

              {/* Software Product */}
              <div className="form-group">
                <label className="form-label">Software / Product Provided</label>
                <input
                  id="form-customer-software"
                  type="text"
                  name="software_product"
                  placeholder="e.g. OmniERP Suite"
                  className="form-input"
                  value={formData.software_product}
                  onChange={handleChange}
                  disabled={Boolean(loggedInCustomer && loggedInCustomer.software_provided)}
                />
              </div>

              {/* Contact Phone */}
              <div className="form-group">
                <label className="form-label">Contact Phone</label>
                <input
                  id="form-customer-phone"
                  type="text"
                  name="customer_phone"
                  placeholder="+1 (555) 000-0000"
                  className="form-input"
                  value={formData.customer_phone}
                  onChange={handleChange}
                />
              </div>

              {/* Query Type */}
              <div className="form-group">
                <label className="form-label">Query Category *</label>
                <select
                  id="form-query-type"
                  name="query_type"
                  className="form-select"
                  value={formData.query_type}
                  onChange={handleChange}
                >
                  <option value="BUG">🐛 Bug / Defect Report</option>
                  <option value="CHANGE_REQUEST">🔄 Change Request</option>
                  <option value="NEW_FEATURE">✨ New Feature Request</option>
                  <option value="MAINTENANCE">🛠️ Support & Maintenance Work</option>
                  <option value="GENERAL_QUERY">💬 General Inquiry / Solution Request</option>
                </select>
              </div>

              {/* Priority */}
              <div className="form-group full-width">
                <label className="form-label">Urgency / Priority *</label>
                <select
                  id="form-priority"
                  name="priority"
                  className="form-select"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="LOW">Low - General query, no rush</option>
                  <option value="MEDIUM">Medium - Normal support priority</option>
                  <option value="HIGH">High - Significant business impact</option>
                  <option value="URGENT">Urgent - Critical blocker / downtime</option>
                </select>
              </div>

              {/* Ticket Subject */}
              <div className="form-group full-width">
                <label className="form-label">Ticket Subject / Title *</label>
                <input
                  id="form-ticket-title"
                  type="text"
                  name="title"
                  required
                  placeholder="Summary of your query, issue, or request..."
                  className="form-input"
                  value={formData.title}
                  onChange={handleChange}
                />
              </div>

              {/* Description */}
              <div className="form-group full-width">
                <label className="form-label">Detailed Description & Requirements *</label>
                <textarea
                  id="form-ticket-description"
                  name="description"
                  required
                  rows={4}
                  placeholder="Describe your issue or change request in detail. Include steps to reproduce or expected solution..."
                  className="form-textarea"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              id="btn-cancel-create-modal"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-submit-ticket"
              className="btn-primary"
              disabled={loading}
            >
              <Send size={16} />
              <span>{loading ? 'Submitting...' : 'Submit Ticket'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
