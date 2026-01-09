import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookService } from '../services/bookService';
import { membershipService } from '../services/membershipService';
import { reportService } from '../services/reportService';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import './Dashboard.css';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    issuedBooks: 0,
    totalMovies: 0,
    availableMovies: 0,
    issuedMovies: 0,
    totalMemberships: 0,
    activeMemberships: 0,
    overdueReturns: 0,
    totalFine: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const [booksResponse, moviesResponse, membershipsResponse, overdueResponse] = await Promise.all([
        reportService.getBooks(),
        reportService.getMovies(),
        reportService.getMemberships(),
        reportService.getOverdueReturns()
      ]);

      const books = booksResponse.data;
      const movies = moviesResponse.data;
      const memberships = membershipsResponse.data;
      const overdue = overdueResponse.data;

      setStats({
        totalBooks: books.length,
        availableBooks: books.filter(b => b.status === 'Available').length,
        issuedBooks: books.filter(b => b.status === 'Issued').length,
        totalMovies: movies.length,
        availableMovies: movies.filter(m => m.status === 'Available').length,
        issuedMovies: movies.filter(m => m.status === 'Issued').length,
        totalMemberships: memberships.length,
        activeMemberships: memberships.filter(m => m.status === 'Active').length,
        overdueReturns: overdue.length,
        totalFine: overdue.reduce((sum, item) => sum + (item.fineCalculated || 0), 0)
      });
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </Layout>
    );
  }
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <div className="user-info">
          <span className="welcome-text">Welcome back, {user?.username}!</span>
          <span className={`user-role ${isAdmin ? 'admin' : 'user'}`}>
            {isAdmin ? 'Administrator' : 'User'}
          </span>
        </div>
      </div>

        <div className="stats-grid">
          <div className="stat-card books">
            <div className="stat-icon">📚</div>
            <div className="stat-content">
              <h3>{stats.totalBooks}</h3>
              <p>Total Books</p>
              <div className="stat-breakdown">
                <span className="available">{stats.availableBooks} Available</span>
                <span className="issued">{stats.issuedBooks} Issued</span>
              </div>
            </div>
          </div>

          <div className="stat-card movies">
            <div className="stat-icon">🎬</div>
            <div className="stat-content">
              <h3>{stats.totalMovies}</h3>
              <p>Total Movies</p>
              <div className="stat-breakdown">
                <span className="available">{stats.availableMovies} Available</span>
                <span className="issued">{stats.issuedMovies} Issued</span>
              </div>
            </div>
          </div>

          <div className="stat-card memberships">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <h3>{stats.totalMemberships}</h3>
              <p>Total Memberships</p>
              <div className="stat-breakdown">
                <span className="active">{stats.activeMemberships} Active</span>
                <span className="inactive">{stats.totalMemberships - stats.activeMemberships} Inactive</span>
              </div>
            </div>
          </div>

          <div className="stat-card overdue">
            <div className="stat-icon">⚠️</div>
            <div className="stat-content">
              <h3>{stats.overdueReturns}</h3>
              <p>Overdue Returns</p>
              <div className="stat-breakdown">
                <span className="fine-amount">${stats.totalFine} Total Fine</span>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="action-grid">
              <Link to="/books/search" className="action-card">
                <div className="action-icon">🔍</div>
                <h4>Search Books</h4>
                <p>Find books and movies by name or author</p>
              </Link>
              
              <Link to="/transactions/issue" className="action-card">
                <div className="action-icon">📤</div>
                <h4>Issue Book</h4>
                <p>Issue books to active members</p>
              </Link>
              
              <Link to="/transactions/return" className="action-card">
                <div className="action-icon">📥</div>
                <h4>Return Book</h4>
                <p>Process returns and calculate fines</p>
              </Link>
              
              <Link to="/transactions/fine" className="action-card">
                <div className="action-icon">💰</div>
                <h4>Pay Fine</h4>
                <p>Manage and process fine payments</p>
              </Link>
              
              {isAdmin && (
                <>
                  <Link to="/membership/add" className="action-card admin">
                    <div className="action-icon">➕</div>
                    <h4>Add Membership</h4>
                    <p>Create new member accounts</p>
                  </Link>
                  
                  <Link to="/maintenance/add-book" className="action-card admin">
                    <div className="action-icon">📖</div>
                    <h4>Add Book</h4>
                    <p>Add new books and movies to library</p>
                  </Link>
                </>
              )}
              
              <Link to="/reports/books" className="action-card">
                <div className="action-icon">📊</div>
                <h4>View Reports</h4>
                <p>Access comprehensive system reports</p>
              </Link>
            </div>
          </div>

          <div className="recent-activity">
            <h3>System Overview</h3>
            <div className="activity-grid">
              <div className="activity-item">
                <div className="activity-icon books">📚</div>
                <div className="activity-content">
                  <h4>Library Collection</h4>
                  <p>{stats.totalBooks + stats.totalMovies} total items in collection</p>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill available" 
                      style={{ width: `${((stats.availableBooks + stats.availableMovies) / (stats.totalBooks + stats.totalMovies)) * 100}%` }}
                    ></div>
                  </div>
                  <small>{Math.round(((stats.availableBooks + stats.availableMovies) / (stats.totalBooks + stats.totalMovies)) * 100)}% Available</small>
                </div>
              </div>

              <div className="activity-item">
                <div className="activity-icon members">👥</div>
                <div className="activity-content">
                  <h4>Member Activity</h4>
                  <p>{stats.activeMemberships} active members out of {stats.totalMemberships}</p>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill active" 
                      style={{ width: `${(stats.activeMemberships / stats.totalMemberships) * 100}%` }}
                    ></div>
                  </div>
                  <small>{Math.round((stats.activeMemberships / stats.totalMemberships) * 100)}% Active</small>
                </div>
              </div>

              {stats.overdueReturns > 0 && (
                <div className="activity-item alert">
                  <div className="activity-icon overdue">⚠️</div>
                  <div className="activity-content">
                    <h4>Overdue Items</h4>
                    <p>{stats.overdueReturns} items overdue with ${stats.totalFine} in fines</p>
                    <Link to="/reports/overdue" className="alert-link">View Details →</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
  );
};

export default Dashboard;
