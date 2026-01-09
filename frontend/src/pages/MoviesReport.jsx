import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import Layout from '../components/Layout';
import './Reports.css';

const MoviesReport = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      const response = await reportService.getMovies();
      setMovies(response.data);
    } catch (err) {
      setError('Failed to fetch movies report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="reports">
      <h2>Movies Report</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="report-container">
          <div className="report-summary">
            <div className="summary-card">
              <h3>Total Movies</h3>
              <p>{movies.length}</p>
            </div>
            <div className="summary-card">
              <h3>Available Movies</h3>
              <p>{movies.filter(movie => movie.status === 'Available').length}</p>
            </div>
            <div className="summary-card">
              <h3>Issued Movies</h3>
              <p>{movies.filter(movie => movie.status === 'Issued').length}</p>
            </div>
          </div>
          
          <div className="report-table">
            <h3>Movies List</h3>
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
                  {movies.map((movie) => (
                    <tr key={movie._id}>
                      <td>{movie.serialNo}</td>
                      <td>{movie.name}</td>
                      <td>{movie.author}</td>
                      <td>{movie.category}</td>
                      <td className={`status ${movie.status.toLowerCase()}`}>
                        {movie.status}
                      </td>
                      <td>${movie.cost}</td>
                      <td>{new Date(movie.procurementDate).toLocaleDateString()}</td>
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

export default MoviesReport;
