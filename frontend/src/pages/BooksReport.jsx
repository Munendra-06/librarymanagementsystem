import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import Layout from '../components/Layout';
import './Reports.css';

const BooksReport = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await reportService.getBooks();
      setBooks(response.data);
    } catch (err) {
      setError('Failed to fetch books report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="reports">
      <h2>Books Report</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="report-container">
          <div className="report-summary">
            <div className="summary-card">
              <h3>Total Books</h3>
              <p>{books.length}</p>
            </div>
            <div className="summary-card">
              <h3>Available Books</h3>
              <p>{books.filter(book => book.status === 'Available').length}</p>
            </div>
            <div className="summary-card">
              <h3>Issued Books</h3>
              <p>{books.filter(book => book.status === 'Issued').length}</p>
            </div>
          </div>
          
          <div className="report-table">
            <h3>Books List</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Serial No</th>
                    <th>Name</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Cost</th>
                    <th>Procurement Date</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => (
                    <tr key={book._id}>
                      <td>{book.serialNo}</td>
                      <td>{book.name}</td>
                      <td>{book.author}</td>
                      <td>{book.category}</td>
                      <td className={`status ${book.status.toLowerCase()}`}>
                        {book.status}
                      </td>
                      <td>${book.cost}</td>
                      <td>{new Date(book.procurementDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
  );
};

export default BooksReport;
