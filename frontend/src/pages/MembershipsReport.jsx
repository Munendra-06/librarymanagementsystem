import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import Layout from '../components/Layout';
import './Reports.css';

const MembershipsReport = () => {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMemberships();
  }, []);

  const fetchMemberships = async () => {
    try {
      const response = await reportService.getMemberships();
      setMemberships(response.data);
    } catch (err) {
      setError('Failed to fetch memberships report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="reports">
      <h2>Memberships Report</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="report-container">
          <div className="report-summary">
            <div className="summary-card">
              <h3>Total Memberships</h3>
              <p>{memberships.length}</p>
            </div>
            <div className="summary-card">
              <h3>Active Memberships</h3>
              <p>{memberships.filter(m => m.status === 'Active').length}</p>
            </div>
            <div className="summary-card">
              <h3>Inactive Memberships</h3>
              <p>{memberships.filter(m => m.status === 'Inactive').length}</p>
            </div>
            <div className="summary-card">
              <h3>Total Fine Pending</h3>
              <p>${memberships.reduce((sum, m) => sum + (m.finePending || 0), 0)}</p>
            </div>
          </div>
          
          <div className="report-table">
            <h3>Memberships List</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Membership ID</th>
                    <th>Name</th>
                    <th>Contact Name</th>
                    <th>Contact Number</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Status</th>
                    <th>Fine Pending</th>
                  </tr>
                </thead>
                <tbody>
                  {memberships.map((membership) => (
                    <tr key={membership._id}>
                      <td>{membership.membershipId}</td>
                      <td>{membership.firstName} {membership.lastName}</td>
                      <td>{membership.contactName}</td>
                      <td>{membership.contactNumber}</td>
                      <td>{new Date(membership.startDate).toLocaleDateString()}</td>
                      <td>{new Date(membership.endDate).toLocaleDateString()}</td>
                      <td className={`status ${membership.status.toLowerCase()}`}>
                        {membership.status}
                      </td>
                      <td className={`fine ${membership.finePending > 0 ? 'has-fine' : 'no-fine'}`}>
                        ${membership.finePending || 0}
                      </td>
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

export default MembershipsReport;
