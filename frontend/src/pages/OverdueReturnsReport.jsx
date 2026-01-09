import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import Layout from '../components/Layout';
import './Reports.css';

const OverdueReturnsReport = () => {
  const [overdueReturns, setOverdueReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOverdueReturns();
  }, []);

  const fetchOverdueReturns = async () => {
    try {
      const response = await reportService.getOverdueReturns();
      setOverdueReturns(response.data);
    } catch (err) {
      setError('Failed to fetch overdue returns report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="reports">
      <h2>Overdue Returns Report</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="report-container">
          <div className="report-summary">
            <div className="summary-card">
              <h3>Total Overdue Returns</h3>
              <p>{overdueReturns.length}</p>
            </div>
            <div className="summary-card">
              <h3>Total Fine Amount</h3>
              <p>${overdueReturns.reduce((sum, item) => sum + (item.fineCalculated || 0), 0)}</p>
            </div>
            <div className="summary-card">
              <h3>Average Days Overdue</h3>
              <p>
                {overdueReturns.length > 0 
                  ? Math.round(overdueReturns.reduce((sum, item) => sum + (item.daysLate || 0), 0) / overdueReturns.length)
                  : 0} days
              </p>
            </div>
          </div>
          
          <div className="report-table">
            <h3>Overdue Items List</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Serial No</th>
                    <th>Membership ID</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Days Overdue</th>
                    <th>Fine Amount</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {overdueReturns.map((item) => (
                    <tr key={item._id}>
                      <td>{item.serialNo}</td>
                      <td>{item.membershipId}</td>
                      <td>{new Date(item.issueDate).toLocaleDateString()}</td>
                      <td>{new Date(item.returnDate).toLocaleDateString()}</td>
                      <td className="days overdue">{item.daysLate || 0}</td>
                      <td className="fine has-fine">${item.fineCalculated || 0}</td>
                      <td>{item.remarks || '-'}</td>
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

export default OverdueReturnsReport;
