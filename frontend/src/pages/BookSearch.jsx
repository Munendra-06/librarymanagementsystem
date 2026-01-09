import React, { useState, useEffect } from 'react';
import { bookService } from '../services/bookService';
import Layout from '../components/Layout';
import './BookSearch.css';

const BookSearch = () => {
  const [searchType, setSearchType] = useState('serialNo');
  const [searchValue, setSearchValue] = useState('');
  const [bookType, setBookType] = useState('all');
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load all books on component mount
  useEffect(() => {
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

  const handleSearch = async (e) => {
    e.preventDefault();
    
    // Form validation - at least one field must be filled
    if (!searchValue.trim() && bookType === 'all') {
      setError('Please enter a search term or select a book type');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const searchParams = {};
      if (searchType === 'name') {
        searchParams.name = searchValue;
      } else if (searchType === 'serialNo') {
        searchParams.serialNo = searchValue;
      }
      
      if (bookType !== 'all') {
        searchParams.isBook = bookType === 'book';
      }

      console.log('Searching with params:', searchParams); // Debug log
      const response = await bookService.searchBooks(searchParams);
      console.log('Search results:', response.data); // Debug log
      setBooks(response.data);
      setSelectedBook(null);
    } catch (err) {
      setError('Failed to search books');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookSelect = (book) => {
    setSelectedBook(book);
  };

  return (
    <div className="book-search">
        <h2>Book Search</h2>
        
        <div className="search-form">
          <form onSubmit={handleSearch}>
            <div className="form-row">
              <div className="form-group">
                <label>Search by:</label>
                <select value={searchType} onChange={(e) => setSearchType(e.target.value)}>
                  <option value="serialNo">Serial Number</option>
                  <option value="name">Book Name</option>
                </select>
              </div>

              <div className="form-group">
                <label>Search Value:</label>
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder={`Enter ${searchType === 'serialNo' ? 'serial number' : 'book name'}`}
                />
              </div>

              <div className="form-group">
                <label>Type:</label>
                <select value={bookType} onChange={(e) => setBookType(e.target.value)}>
                  <option value="all">All</option>
                  <option value="book">Books Only</option>
                  <option value="movie">Movies Only</option>
                </select>
              </div>

              <button type="submit" disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>
        </div>

        {error && <div className="error-message">{error}</div>}

        {books.length > 0 && (
          <div className="search-results">
            <h3>Search Results</h3>
            <div className="results-table">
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
                          name="selectedBook"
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

        {selectedBook && (
          <div className="selected-book">
            <h3>Selected Book Details</h3>
            <div className="book-details">
              <p><strong>Serial No:</strong> {selectedBook.serialNo}</p>
              <p><strong>Name:</strong> {selectedBook.name}</p>
              <p><strong>Author:</strong> {selectedBook.author}</p>
              <p><strong>Category:</strong> {selectedBook.category}</p>
              <p><strong>Status:</strong> {selectedBook.status}</p>
              <p><strong>Type:</strong> {selectedBook.isBook ? 'Book' : 'Movie'}</p>
              <p><strong>Cost:</strong> ${selectedBook.cost}</p>
            </div>
          </div>
        )}
      </div>
  );
};

export default BookSearch;
