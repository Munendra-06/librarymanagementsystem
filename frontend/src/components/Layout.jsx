import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const Layout = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <div className="layout">
      <header className="navbar">
        <div className="nav-brand">
          <h1>Library Management System</h1>
        </div>
        
        <button className="mobile-menu-toggle" onClick={toggleMobileMenu}>
          ☰
        </button>

        <nav className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <Link to="/dashboard" className={isActive('/dashboard') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
            Dashboard
          </Link>
          
          <div className="nav-section">
            <span>Transactions</span>
            <Link to="/books/search" className={isActive('/books/search') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
              Book Search
            </Link>
            <Link to="/transactions/issue" className={isActive('/transactions/issue') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
              Issue Book
            </Link>
            <Link to="/transactions/return" className={isActive('/transactions/return') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
              Return Book
            </Link>
            <Link to="/transactions/fine" className={isActive('/transactions/fine') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
              Pay Fine
            </Link>
          </div>

          <div className="nav-section">
            <span>Reports</span>
            <Link to="/reports/books" className={isActive('/reports/books') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
              Books Report
            </Link>
            <Link to="/reports/movies" className={isActive('/reports/movies') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
              Movies Report
            </Link>
            <Link to="/reports/memberships" className={isActive('/reports/memberships') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
              Memberships Report
            </Link>
            <Link to="/reports/active-issues" className={isActive('/reports/active-issues') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
              Active Issues
            </Link>
            <Link to="/reports/overdue" className={isActive('/reports/overdue') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
              Overdue Returns
            </Link>
          </div>

          {isAdmin && (
            <div className="nav-section">
              <span>Maintenance</span>
              <Link to="/maintenance/add-book" className={isActive('/maintenance/add-book') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
                Add Book
              </Link>
              <Link to="/maintenance/update-book" className={isActive('/maintenance/update-book') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
                Update Book
              </Link>
              <Link to="/maintenance/add-membership" className={isActive('/maintenance/add-membership') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
                Add Membership
              </Link>
              <Link to="/maintenance/update-membership" className={isActive('/maintenance/update-membership') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
                Update Membership
              </Link>
              <Link to="/maintenance/users" className={isActive('/maintenance/users') ? 'active' : ''} onClick={() => setMobileMenuOpen(false)}>
                User Management
              </Link>
            </div>
          )}
        </nav>

        <div className="nav-user">
          <span>Welcome, {user?.username}</span>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
            <button className="chart-link" onClick={() => window.open('', '_blank')}>
              📊 Chart
            </button>
        </div>
      </header>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
