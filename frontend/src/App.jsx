import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Layout from './components/Layout';
import BookSearch from './pages/BookSearch';
import IssueBook from './pages/IssueBook';
import ReturnBook from './pages/ReturnBook';
import FinePayment from './pages/FinePayment';
import AddMembership from './pages/AddMembership';
import UpdateMembership from './pages/UpdateMembership';
import AddBook from './pages/AddBook';
import UpdateBook from './pages/UpdateBook';
import UserManagement from './pages/UserManagement';
import BooksReport from './pages/BooksReport';
import MoviesReport from './pages/MoviesReport';
import MembershipsReport from './pages/MembershipsReport';
import ActiveIssuesReport from './pages/ActiveIssuesReport';
import OverdueReturnsReport from './pages/OverdueReturnsReport';
import './App.css';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" />;
  }

  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/books/search" element={
            <ProtectedRoute>
              <BookSearch />
            </ProtectedRoute>
          } />
          
          <Route path="/transactions/issue" element={
            <ProtectedRoute>
              <IssueBook />
            </ProtectedRoute>
          } />
          
          <Route path="/transactions/return" element={
            <ProtectedRoute>
              <ReturnBook />
            </ProtectedRoute>
          } />
          
          <Route path="/transactions/fine" element={
            <ProtectedRoute>
              <FinePayment />
            </ProtectedRoute>
          } />
          
          <Route path="/membership/add" element={
            <ProtectedRoute adminOnly>
              <AddMembership />
            </ProtectedRoute>
          } />
          
          <Route path="/membership/update" element={
            <ProtectedRoute adminOnly>
              <UpdateMembership />
            </ProtectedRoute>
          } />
          
          <Route path="/maintenance/add-book" element={
            <ProtectedRoute adminOnly>
              <AddBook />
            </ProtectedRoute>
          } />
          
          <Route path="/maintenance/update-book" element={
            <ProtectedRoute adminOnly>
              <UpdateBook />
            </ProtectedRoute>
          } />
          
          <Route path="/maintenance/users" element={
            <ProtectedRoute adminOnly>
              <UserManagement />
            </ProtectedRoute>
          } />
          
          <Route path="/reports/books" element={
            <ProtectedRoute>
              <BooksReport />
            </ProtectedRoute>
          } />
          
          <Route path="/reports/movies" element={
            <ProtectedRoute>
              <MoviesReport />
            </ProtectedRoute>
          } />
          
          <Route path="/reports/memberships" element={
            <ProtectedRoute>
              <MembershipsReport />
            </ProtectedRoute>
          } />
          
          <Route path="/reports/active-issues" element={
            <ProtectedRoute>
              <ActiveIssuesReport />
            </ProtectedRoute>
          } />
          
          <Route path="/reports/overdue" element={
            <ProtectedRoute>
              <OverdueReturnsReport />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
