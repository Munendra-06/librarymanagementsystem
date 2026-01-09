import React, { useState, useEffect } from 'react';
import { transactionService } from '../services/transactionService';
import { bookService } from '../services/bookService';
import { membershipService } from '../services/membershipService';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import './ReturnBook.css';

const ReturnBook = () => {
  const [formData, setFormData] = useState({
    serialNo: '',
    bookName: '',
    author: '',
    membershipId: '',
    issueDate: '',
    actualReturnDate: new Date().toISOString().split('T')[0],
    remarks: ''
  });
  const [activeTransactions, setActiveTransactions] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchActiveTransactions();
  }, []);

  const fetchActiveTransactions = async () => {
    try {
      const response = await transactionService.getActiveIssues();
      setActiveTransactions(response.data);
    } catch (err) {
      console.error('Failed to fetch active transactions:', err);
    }
  };

  const handleTransactionSelect = async (transaction) => {
    setSelectedTransaction(transaction);
    setFormData(prev => ({
      ...prev,
      serialNo: transaction.serialNo,
      membershipId: transaction.membershipId
    }));

    try {
      const bookResponse = await bookService.searchBooks({ name: transaction.serialNo });
      const membershipResponse = await membershipService.getMemberships();
      
      const book = bookResponse.data.find(b => b.serialNo === transaction.serialNo);
      const membership = membershipResponse.data.find(m => m.membershipId === transaction.membershipId);
      
      if (book) {
        setFormData(prev => ({
          ...prev,
          bookName: book.name,
          author: book.author
        }));
      }
      
      if (membership) {
        setFormData(prev => ({
          ...prev,
          memberName: `${membership.firstName} ${membership.lastName}`
        }));
      }
    } catch (err) {
      console.error('Failed to fetch additional details:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.serialNo || !formData.membershipId || !formData.actualReturnDate) {
      setError('Serial number, membership ID, and actual return date are required');
      setLoading(false);
      return;
    }

    try {
      const response = await transactionService.returnBook(formData);
      setSuccess('Book returned successfully!');
      
      setTimeout(() => {
        navigate('/transactions/fine', { 
          state: { 
            transaction: response.data,
            fineCalculated: response.data.fineCalculated 
          } 
        });
      }, 1500);
      
      fetchActiveTransactions();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to return book');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="return-book">
        <h2>Return Book</h2>
        
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Select Active Issue</h3>
              <div className="transaction-selection">
                <div className="active-transactions">
                  <h4>Active Issues</h4>
                  <div className="transactions-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Select</th>
                          <th>Serial No</th>
                          <th>Membership ID</th>
                          <th>Issue Date</th>
                          <th>Due Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeTransactions.map((transaction) => (
                          <tr key={transaction._id}>
                            <td>
                              <input
                                type="radio"
                                name="transaction"
                                onChange={() => handleTransactionSelect(transaction)}
                                checked={selectedTransaction?._id === transaction._id}
                              />
                            </td>
                            <td>{transaction.serialNo}</td>
                            <td>{transaction.membershipId}</td>
                            <td>{new Date(transaction.issueDate).toLocaleDateString()}</td>
                            <td>{new Date(transaction.returnDate).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                {selectedTransaction && (
                  <div className="selected-transaction-info">
                    <h4>Selected Issue Details</h4>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Book Name:</label>
                        <input
                          type="text"
                          value={formData.bookName || ''}
                          readOnly
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Author:</label>
                        <input
                          type="text"
                          value={formData.author || ''}
                          readOnly
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Serial No:</label>
                        <input
                          type="text"
                          value={formData.serialNo}
                          readOnly
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Membership ID:</label>
                        <input
                          type="text"
                          value={formData.membershipId}
                          readOnly
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Issue Date:</label>
                        <input
                          type="text"
                          value={selectedTransaction ? new Date(selectedTransaction.issueDate).toLocaleDateString() : ''}
                          readOnly
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Actual Return Date:</label>
                        <input
                          type="date"
                          value={formData.actualReturnDate}
                          onChange={(e) => setFormData(prev => ({ ...prev, actualReturnDate: e.target.value }))}
                          required
                        />
                      </div>
                      
                      <div className="form-group full-width">
                        <label>Remarks (Optional):</label>
                        <textarea
                          value={formData.remarks}
                          onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                          rows="3"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <button type="submit" disabled={loading || !selectedTransaction}>
              {loading ? 'Processing...' : 'Confirm Return'}
            </button>
          </form>
        </div>
      </div>
  );
};

export default ReturnBook;
