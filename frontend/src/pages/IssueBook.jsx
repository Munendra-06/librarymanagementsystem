import React, { useState, useEffect } from 'react';
import { bookService } from '../services/bookService';
import { membershipService } from '../services/membershipService';
import { transactionService } from '../services/transactionService';
import Layout from '../components/Layout';
import './IssueBook.css';

const IssueBook = () => {
  const [formData, setFormData] = useState({
    serialNo: '',
    bookName: '',
    author: '',
    membershipId: '',
    issueDate: new Date().toISOString().split('T')[0],
    returnDate: '',
    remarks: ''
  });
  const [books, setBooks] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedMembership, setSelectedMembership] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAvailableBooks();
    fetchActiveMemberships();
    
    const defaultReturnDate = new Date();
    defaultReturnDate.setDate(defaultReturnDate.getDate() + 15);
    setFormData(prev => ({
      ...prev,
      returnDate: defaultReturnDate.toISOString().split('T')[0]
    }));
  }, []);

  const fetchAvailableBooks = async () => {
    try {
      const response = await bookService.getBooks({ status: 'Available' });
      setBooks(response.data);
    } catch (err) {
      console.error('Failed to fetch books:', err);
    }
  };

  const fetchActiveMemberships = async () => {
    try {
      const response = await membershipService.getMemberships();
      setMemberships(response.data.filter(m => m.status === 'Active'));
    } catch (err) {
      console.error('Failed to fetch memberships:', err);
    }
  };

  const handleBookSelect = (book) => {
    setSelectedBook(book);
    setFormData(prev => ({
      ...prev,
      serialNo: book.serialNo,
      bookName: book.name,
      author: book.author // Auto-populate author, non-editable
    }));
  };

  const handleMembershipSelect = (membership) => {
    setSelectedMembership(membership);
    setFormData(prev => ({
      ...prev,
      membershipId: membership.membershipId
    }));
  };

  const handleDateChange = (field, value) => {
    const issueDate = new Date(formData.issueDate);
    const returnDate = new Date(value);
    
    if (field === 'issueDate') {
      const newIssueDate = new Date(value);
      if (newIssueDate < new Date().setHours(0, 0, 0, 0)) {
        setError('Issue date cannot be earlier than today');
        return;
      }
      
      const maxReturnDate = new Date(newIssueDate);
      maxReturnDate.setDate(maxReturnDate.getDate() + 15);
      
      if (returnDate > maxReturnDate) {
        setFormData(prev => ({
          ...prev,
          [field]: value,
          returnDate: maxReturnDate.toISOString().split('T')[0]
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [field]: value
        }));
      }
    } else if (field === 'returnDate') {
      const maxReturnDate = new Date(issueDate);
      maxReturnDate.setDate(maxReturnDate.getDate() + 15);
      
      if (returnDate > maxReturnDate) {
        setError('Return date cannot be more than 15 days from issue date');
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.serialNo || !formData.membershipId || !formData.issueDate) {
      setError('Serial number, membership ID, and issue date are required');
      setLoading(false);
      return;
    }

    try {
      await transactionService.issueBook(formData);
      setSuccess('Book issued successfully!');
      setFormData({
        serialNo: '',
        membershipId: '',
        issueDate: new Date().toISOString().split('T')[0],
        returnDate: '',
        remarks: ''
      });
      setSelectedBook(null);
      setSelectedMembership(null);
      
      const defaultReturnDate = new Date();
      defaultReturnDate.setDate(defaultReturnDate.getDate() + 15);
      setFormData(prev => ({
        ...prev,
        returnDate: defaultReturnDate.toISOString().split('T')[0]
      }));
      
      fetchAvailableBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to issue book');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="issue-book">
      <h2>Issue Book</h2>
        
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Select Book</h3>
              <div className="book-selection">
                <div className="available-books">
                  <h4>Available Books</h4>
                  <div className="books-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Select</th>
                          <th>Serial No</th>
                          <th>Name</th>
                          <th>Author</th>
                          <th>Category</th>
                        </tr>
                      </thead>
                      <tbody>
                        {books.map((book) => (
                          <tr key={book._id}>
                            <td>
                              <input
                                type="radio"
                                name="book"
                                onChange={() => handleBookSelect(book)}
                                checked={selectedBook?._id === book._id}
                              />
                            </td>
                            <td>{book.serialNo}</td>
                            <td>{book.name}</td>
                            <td>{book.author}</td>
                            <td>{book.category}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                {selectedBook && (
                  <div className="selected-book-info">
                    <h4>Selected Book</h4>
                    <p><strong>Name:</strong> {selectedBook.name}</p>
                    <p><strong>Author:</strong> {selectedBook.author}</p>
                    <p><strong>Serial No:</strong> {selectedBook.serialNo}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="form-section">
              <h3>Select Membership</h3>
              <div className="membership-selection">
                <div className="memberships-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Select</th>
                        <th>Membership ID</th>
                        <th>Name</th>
                        <th>Contact</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {memberships.map((membership) => (
                        <tr key={membership._id}>
                          <td>
                            <input
                              type="radio"
                              name="membership"
                              onChange={() => handleMembershipSelect(membership)}
                              checked={selectedMembership?._id === membership._id}
                            />
                          </td>
                          <td>{membership.membershipId}</td>
                          <td>{membership.firstName} {membership.lastName}</td>
                          <td>{membership.contactName}</td>
                          <td className="status active">{membership.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {selectedMembership && (
                  <div className="selected-membership-info">
                    <h4>Selected Member</h4>
                    <p><strong>Membership ID:</strong> {selectedMembership.membershipId}</p>
                    <p><strong>Name:</strong> {selectedMembership.firstName} {selectedMembership.lastName}</p>
                    <p><strong>Contact:</strong> {selectedMembership.contactName}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="form-section">
              <h3>Issue Details</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Book Name:</label>
                  <input
                    type="text"
                    value={formData.bookName}
                    readOnly
                    className="readonly-field"
                  />
                </div>
                
                <div className="form-group">
                  <label>Author:</label>
                  <input
                    type="text"
                    value={formData.author}
                    readOnly
                    className="readonly-field"
                  />
                </div>
                
                <div className="form-group">
                  <label>Issue Date:</label>
                  <input
                    type="date"
                    value={formData.issueDate}
                    onChange={(e) => handleDateChange('issueDate', e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Return Date:</label>
                  <input
                    type="date"
                    value={formData.returnDate}
                    onChange={(e) => handleDateChange('returnDate', e.target.value)}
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

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <button type="submit" disabled={loading}>
              {loading ? 'Issuing...' : 'Issue Book'}
            </button>
          </form>
        </div>
      </div>
  );
};

export default IssueBook;
