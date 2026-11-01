const API_BASE = '/api/tickets';
const CUSTOMERS_BASE = '/api/customers';
const ANNOUNCEMENTS_BASE = '/api/announcements';

/**
 * Extract CSRF token from document cookies (if set by Django session)
 */
export function getCsrfToken() {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Build request headers with Content-Type and X-CSRFToken if available
 */
export function getJsonHeaders(extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  const csrf = getCsrfToken();
  if (csrf) {
    headers['X-CSRFToken'] = csrf;
  }
  return headers;
}

/**
 * Format Django REST error responses into clean, user-friendly strings
 */
export function formatApiError(errorData, fallbackMsg = 'Request failed') {
  if (!errorData) return fallbackMsg;
  if (typeof errorData === 'string') return errorData;
  if (errorData.detail) return errorData.detail;
  if (errorData.error) return errorData.error;

  const fieldErrors = [];
  for (const [key, val] of Object.entries(errorData)) {
    const valText = Array.isArray(val) ? val.join(' ') : String(val);
    const label = key.replace(/_/g, ' ');
    fieldErrors.push(`${label}: ${valText}`);
  }

  if (fieldErrors.length > 0) return fieldErrors.join(' | ');
  return fallbackMsg;
}

export async function fetchTickets(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.append('search', params.search);
  if (params.status && params.status !== 'ALL') query.append('status', params.status);
  if (params.query_type && params.query_type !== 'ALL') query.append('query_type', params.query_type);
  if (params.priority && params.priority !== 'ALL') query.append('priority', params.priority);
  if (params.portal_mode) query.append('portal_mode', params.portal_mode);
  if (params.customer_account_id) query.append('customer_account_id', params.customer_account_id);
  if (params.customer_email) query.append('customer_email', params.customer_email);

  const headers = {};
  if (params.customer_account_id) {
    headers['X-Customer-Account-Id'] = String(params.customer_account_id);
  }
  if (params.customer_email) {
    headers['X-Customer-Email'] = params.customer_email;
  }

  const url = `${API_BASE}/?${query.toString()}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`Failed to fetch tickets: ${res.statusText}`);
  return await res.json();
}

export async function fetchTicketDetail(id) {
  const res = await fetch(`${API_BASE}/${id}/`);
  if (!res.ok) throw new Error(`Failed to fetch ticket #${id}`);
  return await res.json();
}

export async function createTicket(data) {
  const res = await fetch(`${API_BASE}/`, {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(formatApiError(errorData, 'Failed to create ticket'));
  }
  return await res.json();
}

export async function updateTicket(id, data) {
  const res = await fetch(`${API_BASE}/${id}/`, {
    method: 'PATCH',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(formatApiError(errorData, `Failed to update ticket #${id}`));
  }
  return await res.json();
}

export async function addTicketMessage(id, messageData) {
  let options = { method: 'POST' };

  if (messageData instanceof FormData) {
    options.body = messageData;
    const csrf = getCsrfToken();
    if (csrf) {
      options.headers = { 'X-CSRFToken': csrf };
    }
  } else {
    options.headers = getJsonHeaders();
    options.body = JSON.stringify(messageData);
  }

  const res = await fetch(`${API_BASE}/${id}/add_message/`, options);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(formatApiError(errorData, `Failed to add message to ticket #${id}`));
  }
  return await res.json();
}

export async function fetchStats() {
  const res = await fetch(`${API_BASE}/stats/`);
  if (!res.ok) throw new Error('Failed to load dashboard stats');
  return await res.json();
}

// -------------------------------------------------------------
// Customer Management & Authentication APIs
// -------------------------------------------------------------

export async function customerLogin(loginId, password) {
  const res = await fetch(`${CUSTOMERS_BASE}/login/`, {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify({ login_id: loginId, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Login failed. Please check your credentials.');
  }
  return data;
}

export async function requestPasswordOTP(email) {
  const res = await fetch(`${CUSTOMERS_BASE}/request-otp/`, {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify({ email }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to send OTP to email.');
  }
  return data;
}

export async function verifyOTPReset(email, otpCode, newPassword) {
  const res = await fetch(`${CUSTOMERS_BASE}/verify-otp-reset/`, {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify({
      email,
      otp_code: otpCode,
      new_password: newPassword,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to verify OTP or reset password.');
  }
  return data;
}

export async function fetchCustomers() {
  const res = await fetch(`${CUSTOMERS_BASE}/`);
  if (!res.ok) throw new Error('Failed to fetch registered customers');
  return await res.json();
}

export async function registerCustomer(customerData) {
  const res = await fetch(`${CUSTOMERS_BASE}/`, {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(customerData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(formatApiError(data, 'Failed to register customer account'));
  }
  return data;
}

export async function fetchAnnouncements(all = false, customerParams = {}) {
  const query = new URLSearchParams();
  if (all) query.append('all', 'true');
  if (customerParams.portal_mode) query.append('portal_mode', customerParams.portal_mode);
  if (customerParams.customer_account_id) query.append('customer_account_id', customerParams.customer_account_id);
  if (customerParams.customer_email) query.append('customer_email', customerParams.customer_email);

  const headers = {};
  if (customerParams.customer_account_id) {
    headers['X-Customer-Account-Id'] = String(customerParams.customer_account_id);
  }
  if (customerParams.customer_email) {
    headers['X-Customer-Email'] = customerParams.customer_email;
  }

  const queryString = query.toString();
  const url = queryString ? `${ANNOUNCEMENTS_BASE}/?${queryString}` : `${ANNOUNCEMENTS_BASE}/`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('Failed to fetch announcements');
  return await res.json();
}

export async function createAnnouncement(announcementData) {
  const res = await fetch(`${ANNOUNCEMENTS_BASE}/`, {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(announcementData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(formatApiError(data, 'Failed to publish announcement'));
  }
  return data;
}

export async function updateAnnouncement(id, data) {
  const res = await fetch(`${ANNOUNCEMENTS_BASE}/${id}/?all=true`, {
    method: 'PATCH',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  });
  const resData = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(formatApiError(resData, 'Failed to update announcement'));
  }
  return resData;
}

export async function deleteAnnouncement(id) {
  const res = await fetch(`${ANNOUNCEMENTS_BASE}/${id}/?all=true`, {
    method: 'DELETE',
    headers: getJsonHeaders(),
  });
  if (!res.ok) {
    throw new Error('Failed to delete announcement');
  }
  return true;
}

export async function addAnnouncementComment(announcementId, commentData) {
  const res = await fetch(`${ANNOUNCEMENTS_BASE}/${announcementId}/add-comment/`, {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(commentData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(formatApiError(data, 'Failed to post reply to announcement'));
  }
  return data;
}
