import React, { useState } from 'react';
import { bookService } from '../services/bookService';
import Layout from '../components/Layout';
import './AddBook.css';

const AddBook = () => {
  const [formData, setFormData] = useState({
    serialNo: '',
    name: '',
    author: '',
    category: '',
    cost: '',
    procurementDate: new Date().toISOString().split('T')[0],
    isBook: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const requiredFields = ['serialNo', 'name', 'author', 'category', 'cost'];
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
      
      await bookService.addBook(bookData);
      setSuccess('Book/Movie added successfully!');
      setFormData({
        serialNo: '',
        name: '',
        author: '',
        category: '',
        cost: '',
        procurementDate: new Date().toISOString().split('T')[0],
        isBook: true
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add book/movie');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-book">
      <h2>Add Book/Movie</h2>
        
        <div className="form-container">
          <form onSubmit={handleSubmit}>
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
              <h3>Basic Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="serialNo">Serial Number:</label>
                  <input
                    type="text"
                    id="serialNo"
                    name="serialNo"
                    value={formData.serialNo}
                    onChange={handleChange}
                    required
                  />
                </div>
                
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

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <button type="submit" disabled={loading}>
              {loading ? 'Adding...' : `Add ${formData.isBook ? 'Book' : 'Movie'}`}
            </button>
          </form>
        </div>
      </div>
  );
};

export default AddBook;
