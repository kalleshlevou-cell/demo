import React from 'react';
import './Header.css';

function Header({ totalCount, publishedCount, connected, filter, onFilterChange }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-top">
          <div className="brand">
            <span className="brand-icon">🍴</span>
            <div>
              <h1 className="brand-title">Dish Dashboard</h1>
              <p className="brand-subtitle">Manage your menu in real-time</p>
            </div>
          </div>

          <div className="header-meta">
            <div className="stats">
              <div className="stat">
                <span className="stat-value">{totalCount}</span>
                <span className="stat-label">Total</span>
              </div>
              <div className="stat-divider" />
              <div className="stat">
                <span className="stat-value published">{publishedCount}</span>
                <span className="stat-label">Published</span>
              </div>
              <div className="stat-divider" />
              <div className="stat">
                <span className="stat-value unpublished">{totalCount - publishedCount}</span>
                <span className="stat-label">Hidden</span>
              </div>
            </div>

            <div className={`connection-badge ${connected ? 'online' : 'offline'}`}>
              <span className="connection-dot" />
              {connected ? 'Live' : 'Disconnected'}
            </div>
          </div>
        </div>

        <div className="filter-bar">
          {['all', 'published', 'unpublished'].map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => onFilterChange(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

export default Header;
