import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import Layout from '../components/Layout';
import './Reports.css';

const ActiveIssuesReport = () => {
  const [activeIssues, setActiveIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchActiveIssues();
  }, []);

  const fetchActiveIssues = async () => {
    try {
      const response = await reportService.getActiveIssues();
      setActiveIssues(response.data);
    } catch (err) {
      setError('Failed to fetch active issues report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="reports">
      <h2>Active Issues Report</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="report-container">
          <div className="report-summary">
            <div className="summary-card">
              <h3>Total Active Issues</h3>
              <p>{activeIssues.length}</p>
            </div>
            <div className="summary-card">
              <h3>Overdue Issues</h3>
              <p>{activeIssues.filter(issue => new Date(issue.returnDate) < new Date()).length}</p>
            </div>
            <div className="summary-card">
              <h3>Issues Due Today</h3>
              <p>{activeIssues.filter(issue => {
                const today = new Date();
                const dueDate = new Date(issue.returnDate);
                return dueDate.toDateString() === today.toDateString();
              }).length}</p>
            </div>
          </div>
          
          <div className="report-table">
            <h3>Active Issues List</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Serial No</th>
                    <th>Membership ID</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Days Until Due</th>
                    <th>Status</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {activeIssues.map((issue) => {
                    const today = new Date();
                    const dueDate = new Date(issue.returnDate);
                    const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                    const isOverdue = daysUntilDue < 0;
                    
                    return (
                      <tr key={issue._id}>
                        <td>{issue.serialNo}</td>
                        <td>{issue.membershipId}</td>
                        <td>{new Date(issue.issueDate).toLocaleDateString()}</td>
                        <td>{new Date(issue.returnDate).toLocaleDateString()}</td>
                        <td className={`days ${isOverdue ? 'overdue' : daysUntilDue <= 3 ? 'due-soon' : 'normal'}`}>
                          {isOverdue ? `${Math.abs(daysUntilDue)} days overdue` : `${daysUntilDue} days`}
                        </td>
                        <td className={`status ${isOverdue ? 'overdue' : 'active'}`}>
                          {isOverdue ? 'Overdue' : 'Active'}
                        </td>
                        <td>{issue.remarks || '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
  );
};

export default ActiveIssuesReport;
