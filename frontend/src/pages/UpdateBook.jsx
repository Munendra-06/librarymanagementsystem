import React, { useState, useEffect } from 'react';
import { bookService } from '../services/bookService';
import Layout from '../components/Layout';
import './UpdateBook.css';

const UpdateBook = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    author: '',
    category: '',
    status: 'Available',
    cost: '',
    procurementDate: '',
    isBook: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Load all books on component mount
    loadAllBooks();
  }, []);

  const loadAllBooks = async () => {
    try {
      const response = await bookService.getBooks();
      setBooks(response.data);
    } catch (err) {
      console.error('Failed to load books:', err);
      setError('Failed to load books');
    }
  };

  useEffect(() => {
    if (searchTerm.length > 2) {
      const timer = setTimeout(() => {
        searchBooks();
      }, 500);
      return () => clearTimeout(timer);
    } else if (searchTerm.length === 0) {
      // Load all books when search is cleared
      loadAllBooks();
    } else {
      setBooks([]);
    }
  }, [searchTerm]);

  const searchBooks = async () => {
    try {
      // Try to search by serial number first, if it looks like a serial number
      let searchParams = {};
      if (searchTerm.match(/^[A-Z0-9]+$/i)) {
        // Looks like a serial number, search by serialNo
        searchParams.serialNo = searchTerm;
      } else {
        // Search by name
        searchParams.name = searchTerm;
      }
      
      const response = await bookService.searchBooks(searchParams);
      setBooks(response.data);
    } catch (err) {
      console.error('Failed to search books:', err);
      setError('Failed to search books');
    }
  };

  const handleBookSelect = (book) => {
    setSelectedBook(book);
    setFormData({
      name: book.name,
      author: book.author,
      category: book.category,
      status: book.status,
      cost: book.cost.toString(),
      procurementDate: new Date(book.procurementDate).toISOString().split('T')[0],
      isBook: book.isBook
    });
    setError('');
    setSuccess('');
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    
    if (type === 'radio') {
      setFormData(prev => ({
        ...prev,
        isBook: value === 'book'
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!selectedBook) {
      setError('Please select a book/movie to update');
      setLoading(false);
      return;
    }

    const requiredFields = ['name', 'author', 'category', 'cost', 'procurementDate'];
    const missingFields = requiredFields.filter(field => !formData[field]);

    if (missingFields.length > 0) {
      setError('All fields are mandatory');
      setLoading(false);
      return;
    }

    try {
      const bookData = {
        ...formData,
        cost: parseFloat(formData.cost)
      };
      
      await bookService.updateBook(selectedBook._id, bookData);
      setSuccess('Book/Movie updated successfully!');
      
      // Refresh the search results to show updated data
      if (searchTerm.length > 2) {
        const response = await bookService.searchBooks({ name: searchTerm });
        const updated = response.data.find(b => b._id === selectedBook._id);
        setSelectedBook(updated);
        setBooks(response.data);
      } else {
        // Refresh all books if no search term
        const response = await bookService.getBooks();
        const updated = response.data.find(b => b._id === selectedBook._id);
        setSelectedBook(updated);
        setBooks(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update book/movie');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="update-book">
      <h2>Update Book/Movie</h2>
        
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Search Book/Movie</h3>
              <div className="search-section">
                <div className="form-group">
                  <label htmlFor="bookSearch">Book/Movie Name or Serial Number:</label>
                  <input
                    type="text"
                    id="bookSearch"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Enter book name or serial number to search (leave empty to see all books)"
                  />
                </div>
                
                {books.length > 0 && (
                  <div className="search-results">
                    <h4>{searchTerm.length > 0 ? 'Search Results' : 'All Books/Movies'}</h4>
                    <div className="books-table">
                      <table>
                        <thead>
                          <tr>
                            <th>Select</th>
                            <th>Serial No</th>
                            <th>Name</th>
                            <th>Author</th>
                            <th>Category</th>
                            <th>Status</th>
                            <th>Type</th>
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
                              <td className={`status ${book.status.toLowerCase()}`}>
                                {book.status}
                              </td>
                              <td>{book.isBook ? 'Book' : 'Movie'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {selectedBook && (
              <>
                <div className="form-section">
                  <h3>Type Selection</h3>
                  <div className="type-selection">
                    <label>
                      <input
                        type="radio"
                        name="type"
                        value="book"
                        checked={formData.isBook}
                        onChange={handleChange}
                      />
                      Book
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="type"
                        value="movie"
                        checked={!formData.isBook}
                        onChange={handleChange}
                      />
                      Movie
                    </label>
                  </div>
                </div>

                <div className="form-section">
                  <h3>Update Information</h3>
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="name">Name:</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="author">Author/Director:</label>
                      <input
                        type="text"
                        id="author"
                        name="author"
                        value={formData.author}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="category">Category:</label>
                      <input
                        type="text"
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="status">Status:</label>
                      <select
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        <option value="Available">Available</option>
                        <option value="Issued">Issued</option>
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="cost">Cost:</label>
                      <input
                        type="number"
                        id="cost"
                        name="cost"
                        value={formData.cost}
                        onChange={handleChange}
                        step="0.01"
                        min="0"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="procurementDate">Procurement Date:</label>
                      <input
                        type="date"
                        id="procurementDate"
                        name="procurementDate"
                        value={formData.procurementDate}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            {selectedBook && (
              <button type="submit" disabled={loading}>
                {loading ? 'Updating...' : `Update ${formData.isBook ? 'Book' : 'Movie'}`}
              </button>
            )}
          </form>
        </div>
      </div>
  );
};

export default UpdateBook;
