import React, { useState } from 'react';
import { 
  X, 
  UserPlus, 
  Building2, 
  Laptop, 
  Mail, 
  Lock, 
  Phone, 
  AlertCircle, 
  CheckCircle2,
  Copy,
  Sparkles
} from 'lucide-react';
import { registerCustomer } from '../api/ticketsApi';

export default function CustomerRegisterModal({ 
  isOpen, 
  onClose, 
  onCustomerRegistered 
}) {
  const [formData, setFormData] = useState({
    customer_name: '',
    company_name: '',
    software_provided: 'OmniERP Cloud Suite',
    custom_software: '',
    email: '',
    customer_id: `CUST-${Math.floor(10000 + Math.random() * 90000)}`,
    password: 'password123',
    phone: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [registeredAccount, setRegisteredAccount] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customer_name.trim() || !formData.company_name.trim() || !formData.email.trim()) {
      setError('Please fill in Customer Name, Company Name, and Email.');
      return;
    }

    setLoading(true);
    setError(null);

    const softwareName = formData.software_provided === 'OTHER'
      ? (formData.custom_software.trim() || 'Custom Enterprise Software')
      : formData.software_provided;

    try {
      const data = await registerCustomer({
        customer_id: formData.customer_id.trim(),
        customer_name: formData.customer_name.trim(),
        company_name: formData.company_name.trim(),
        software_provided: softwareName,
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone.trim(),
        is_active: true,
      });

      setRegisteredAccount({
        ...data,
        raw_password: formData.password
      });

      if (onCustomerRegistered) {
        onCustomerRegistered(data);
      }
    } catch (err) {
      setError(err.message || 'Failed to register customer account');
    } finally {
      setLoading(false);
    }
  };

  const copyCredentials = () => {
    if (!registeredAccount) return;
    const text = `OmniDesk CRM Portal Credentials:\nCompany: ${registeredAccount.company_name}\nCustomer ID: ${registeredAccount.customer_id}\nEmail: ${registeredAccount.email}\nPassword: ${registeredAccount.raw_password}\nPortal URL: http://localhost:5175`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-dialog" 
        style={{ maxWidth: '640px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="register-customer-title"
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={20} color="#818cf8" />
            <h2 id="register-customer-title" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              Register Customer Account (Admin)
            </h2>
          </div>
          <button 
            id="btn-close-register-modal"
            className="close-btn" 
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: '1.5rem' }}>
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

          {/* Success Card with Credentials to share */}
          {registeredAccount ? (
            <div style={{
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem',
              textAlign: 'center'
            }}>
              <CheckCircle2 size={40} color="#10b981" style={{ margin: '0 auto 0.75rem auto' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#34d399', marginBottom: '0.4rem' }}>
                Customer Account Created Successfully!
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
                Provide these credentials to the customer. When they log in, they will only see queries related to their account and software.
              </p>

              <div style={{
                background: '#0a0e17',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                textAlign: 'left',
                fontSize: '0.86rem',
                marginBottom: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}>
                <div><strong>Company:</strong> <span style={{ color: '#cbd5e1' }}>{registeredAccount.company_name}</span></div>
                <div><strong>Customer ID:</strong> <span style={{ color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>{registeredAccount.customer_id}</span></div>
                <div><strong>Email:</strong> <span style={{ color: '#cbd5e1' }}>{registeredAccount.email}</span></div>
                <div><strong>Assigned Software:</strong> <span style={{ color: '#a78bfa' }}>{registeredAccount.software_provided}</span></div>
                <div><strong>Initial Password:</strong> <span style={{ color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>{registeredAccount.raw_password}</span></div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={copyCredentials}
                >
                  <Copy size={15} />
                  <span>{copied ? 'Copied to Clipboard!' : 'Copy Credentials'}</span>
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onClose}
                >
                  <span>Done</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
                Register a client company and associate the software product provided to them. Customer can use their generated ID/email and password to log in.
              </p>

              <div className="form-grid">
                {/* Company Name */}
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <input
                    id="form-register-company"
                    type="text"
                    name="company_name"
                    required
                    placeholder="e.g. Nexus Logistics Corp"
                    className="form-input"
                    value={formData.company_name}
                    onChange={handleChange}
                  />
                </div>

                {/* Customer Contact Name */}
                <div className="form-group">
                  <label className="form-label">Contact Person / Name *</label>
                  <input
                    id="form-register-name"
                    type="text"
                    name="customer_name"
                    required
                    placeholder="e.g. Robert Vance"
                    className="form-input"
                    value={formData.customer_name}
                    onChange={handleChange}
                  />
                </div>

                {/* Software Provided */}
                <div className="form-group full-width">
                  <label className="form-label">Software / Product Provided *</label>
                  <select
                    id="form-register-software"
                    name="software_provided"
                    className="form-select"
                    value={formData.software_provided}
                    onChange={handleChange}
                  >
                    <option value="OmniERP Cloud Suite">OmniERP Cloud Suite (Enterprise)</option>
                    <option value="Multi-Currency Billing & POS">Multi-Currency Billing & POS System</option>
                    <option value="Inventory & Warehouse Pro">Inventory & Warehouse Pro Platform</option>
                    <option value="Logistics Dispatch Manager">Logistics & Fleet Dispatch Manager</option>
                    <option value="Custom Web CRM & Database">Custom Web CRM & Database System</option>
                    <option value="OTHER">Other Custom Software...</option>
                  </select>

                  {formData.software_provided === 'OTHER' && (
                    <input
                      type="text"
                      name="custom_software"
                      placeholder="Specify the custom software name..."
                      className="form-input"
                      style={{ marginTop: '0.5rem' }}
                      value={formData.custom_software}
                      onChange={handleChange}
                    />
                  )}
                </div>

                {/* Customer Email */}
                <div className="form-group">
                  <label className="form-label">Assigned Mail ID *</label>
                  <input
                    id="form-register-email"
                    type="email"
                    name="email"
                    required
                    placeholder="e.g. robert@nexuslogistics.com"
                    className="form-input"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                {/* Contact Phone */}
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input
                    id="form-register-phone"
                    type="text"
                    name="phone"
                    placeholder="+1 (555) 000-0000"
                    className="form-input"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                {/* Customer Login ID */}
                <div className="form-group">
                  <label className="form-label">Customer Login ID *</label>
                  <input
                    id="form-register-id"
                    type="text"
                    name="customer_id"
                    required
                    placeholder="e.g. CUST-58190"
                    className="form-input"
                    style={{ fontFamily: 'var(--font-mono)' }}
                    value={formData.customer_id}
                    onChange={handleChange}
                  />
                </div>

                {/* Initial Password */}
                <div className="form-group">
                  <label className="form-label">Initial Password *</label>
                  <input
                    id="form-register-password"
                    type="text"
                    name="password"
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    className="form-input"
                    style={{ fontFamily: 'var(--font-mono)' }}
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="modal-footer" style={{ padding: '1rem 0 0 0', background: 'transparent' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-register-customer-submit"
                  className="btn-primary"
                  disabled={loading}
                >
                  <UserPlus size={16} />
                  <span>{loading ? 'Registering...' : 'Register Customer'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
