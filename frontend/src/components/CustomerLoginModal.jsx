import React, { useState } from 'react';
import { 
  X, 
  LogIn, 
  KeyRound, 
  Mail, 
  Building2, 
  AlertCircle, 
  Sparkles, 
  ArrowLeft,
  CheckCircle2,
  Lock,
  UserCheck
} from 'lucide-react';
import { customerLogin, requestPasswordOTP, verifyOTPReset } from '../api/ticketsApi';

export default function CustomerLoginModal({ 
  isOpen, 
  onClose, 
  onLoginSuccess 
}) {
  const [view, setView] = useState('login'); // 'login' | 'forgot-request' | 'forgot-verify'
  
  // Login Form
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  
  // Forgot Password / OTP Form
  const [resetEmail, setResetEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devOtp, setDevOtp] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginId.trim() || !password.trim()) {
      setError('Please provide your Customer ID / Email and password.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await customerLogin(loginId.trim(), password);
      onLoginSuccess(data.customer);
      onClose();
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = (cust) => {
    setLoginId(cust.id);
    setPassword('customer123');
    setError(null);
  };

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await requestPasswordOTP(resetEmail.trim());
      setSuccessMsg(data.message);
      if (data.dev_otp) setDevOtp(data.dev_otp);
      setView('forgot-verify');
    } catch (err) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otpCode.trim() || !newPassword.trim()) {
      setError('Please enter the 6-digit OTP and your new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await verifyOTPReset(resetEmail.trim(), otpCode.trim(), newPassword);
      setSuccessMsg(data.message);
      // Auto login customer
      if (data.customer) {
        onLoginSuccess(data.customer);
      }
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-dialog" 
        style={{ maxWidth: '480px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="customer-auth-title"
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <KeyRound size={20} color="#818cf8" />
            <h2 id="customer-auth-title" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
              {view === 'login' ? 'Customer Portal Login' : (view === 'forgot-request' ? 'Reset Password via OTP' : 'Verify OTP & Set Password')}
            </h2>
          </div>
          <button 
            id="btn-close-auth-modal"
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
              padding: '0.65rem 0.9rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.84rem'
            }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#34d399',
              borderRadius: '8px',
              padding: '0.65rem 0.9rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.84rem'
            }}>
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* VIEW 1: Standard Customer Login */}
          {view === 'login' && (
            <form onSubmit={handleLoginSubmit}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
                Sign in with your assigned <strong>Customer ID</strong> or email to access your company's queries and track solutions.
              </p>

              <div className="form-group">
                <label className="form-label">Customer ID or Email *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="input-customer-login-id"
                    type="text"
                    required
                    placeholder="e.g. CUST-10024 or s.jenkins@apexcorp.com"
                    className="form-input"
                    style={{ width: '100%' }}
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Password *</label>
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', color: '#818cf8', fontSize: '0.78rem', cursor: 'pointer', padding: 0 }}
                    onClick={() => {
                      setError(null);
                      setSuccessMsg(null);
                      setView('forgot-request');
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  id="input-customer-login-password"
                  type="password"
                  required
                  placeholder="Enter your password"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                id="btn-customer-login-submit"
                className="btn-primary"
                style={{ width: '100%', marginTop: '1.25rem', justifyContent: 'center', padding: '0.7rem' }}
                disabled={loading}
              >
                <LogIn size={16} />
                <span>{loading ? 'Authenticating...' : 'Sign In to Portal'}</span>
              </button>
            </form>
          )}


          {/* VIEW 2: Request Password Reset OTP */}
          {view === 'forgot-request' && (
            <form onSubmit={handleRequestOTP}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
                Enter your registered customer email address. We will generate and send a <strong>6-digit OTP code</strong> to your mail to verify and reset your password.
              </p>

              <div className="form-group">
                <label className="form-label">Registered Email Address *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="input-reset-email"
                    type="email"
                    required
                    placeholder="e.g. s.jenkins@apexcorp.com"
                    className="form-input"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => {
                    setError(null);
                    setSuccessMsg(null);
                    setView('login');
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>Back to Login</span>
                </button>
                <button
                  type="submit"
                  id="btn-send-otp"
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  disabled={loading}
                >
                  <Mail size={15} />
                  <span>{loading ? 'Sending OTP...' : 'Send OTP to Mail'}</span>
                </button>
              </div>
            </form>
          )}

          {/* VIEW 3: Verify OTP & Reset Password */}
          {view === 'forgot-verify' && (
            <form onSubmit={handleVerifyOTP}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: '1rem' }}>
                Enter the 6-digit verification code sent to <strong>{resetEmail}</strong> and specify your new password.
              </p>

              {devOtp && (
                <div style={{
                  background: 'rgba(99, 102, 241, 0.15)',
                  border: '1px solid rgba(99, 102, 241, 0.35)',
                  borderRadius: '6px',
                  padding: '0.5rem 0.75rem',
                  marginBottom: '1rem',
                  fontSize: '0.8rem',
                  color: '#a5b4fc',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <Sparkles size={14} />
                  <span>Dev Preview OTP Code: <strong>{devOtp}</strong></span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">6-Digit Verification OTP *</label>
                <input
                  id="input-otp-code"
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit OTP (e.g. 123456)"
                  className="form-input"
                  style={{ fontFamily: 'var(--font-mono)', letterSpacing: '4px', textAlign: 'center', fontSize: '1.1rem' }}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password *</label>
                <input
                  id="input-new-password"
                  type="password"
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  className="form-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password *</label>
                <input
                  id="input-confirm-password"
                  type="password"
                  required
                  placeholder="Re-enter new password"
                  className="form-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => {
                    setError(null);
                    setSuccessMsg(null);
                    setView('forgot-request');
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>Resend OTP</span>
                </button>
                <button
                  type="submit"
                  id="btn-verify-otp-submit"
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  disabled={loading}
                >
                  <Lock size={15} />
                  <span>{loading ? 'Verifying...' : 'Set New Password'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
