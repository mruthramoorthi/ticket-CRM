import React from 'react';
import { Search, Filter, Mail } from 'lucide-react';

export default function FilterBar({
  search,
  setSearch,
  queryType,
  setQueryType,
  status,
  setStatus,
  priority,
  setPriority,
  customerEmail,
  setCustomerEmail,
  isCustomerMode
}) {
  return (
    <div className="toolbar">
      {/* Search Bar */}
      <div className="search-box">
        <Search size={16} />
        <input
          id="input-ticket-search"
          type="text"
          placeholder={
            isCustomerMode 
              ? "Search your tickets by title, ticket #..." 
              : "Search CRM tickets by number, customer, keyword, company..."
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Customer Mode: Quick Email Filter to see their exact submitted tickets */}
      {isCustomerMode && (
        <div className="search-box" style={{ maxWidth: '300px' }}>
          <Mail size={16} />
          <input
            id="input-customer-email-filter"
            type="email"
            placeholder="Filter by customer email..."
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
        </div>
      )}

      {/* Dropdown Filters */}
      <div className="filters-group">
        {/* Query Type Filter */}
        <select
          id="select-filter-type"
          className="filter-select"
          value={queryType}
          onChange={(e) => setQueryType(e.target.value)}
        >
          <option value="ALL">All Query Types</option>
          <option value="BUG">🐛 Bug / Defect</option>
          <option value="CHANGE_REQUEST">🔄 Change Request</option>
          <option value="NEW_FEATURE">✨ New Feature</option>
          <option value="MAINTENANCE">🛠️ Support & Maintenance</option>
          <option value="GENERAL_QUERY">💬 General Inquiry</option>
        </select>

        {/* Status Filter */}
        <select
          id="select-filter-status"
          className="filter-select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="WAITING_CUSTOMER">Waiting on Customer</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>

        {/* Priority Filter */}
        {!isCustomerMode && (
          <select
            id="select-filter-priority"
            className="filter-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="ALL">All Priorities</option>
            <option value="URGENT">🔴 Urgent</option>
            <option value="HIGH">🟠 High</option>
            <option value="MEDIUM">🔵 Medium</option>
            <option value="LOW">⚪ Low</option>
          </select>
        )}
      </div>
    </div>
  );
}
