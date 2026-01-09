import React, { useState, useEffect } from 'react';
import { membershipService } from '../services/membershipService';
import Layout from '../components/Layout';
import './UpdateMembership.css';

const UpdateMembership = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [memberships, setMemberships] = useState([]);
  const [selectedMembership, setSelectedMembership] = useState(null);
  const [formData, setFormData] = useState({
    membershipExtension: 'sixMonths',
    membershipRemove: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (searchTerm) {
      searchMemberships();
    } else {
      setMemberships([]);
      setSelectedMembership(null);
    }
  }, [searchTerm]);

  const searchMemberships = async () => {
    try {
      const response = await membershipService.getMemberships();
      const filtered = response.data.filter(m => 
        m.membershipId.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setMemberships(filtered);
    } catch (err) {
      console.error('Failed to search memberships:', err);
    }
  };

  const handleMembershipSelect = (membership) => {
    setSelectedMembership(membership);
    setFormData({
      membershipExtension: 'sixMonths',
      membershipRemove: false
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!selectedMembership) {
      setError('Please select a membership to update');
      setLoading(false);
      return;
    }

    try {
      await membershipService.updateMembership(selectedMembership._id, formData);
      setSuccess('Membership updated successfully!');
      
      if (formData.membershipRemove) {
        setSelectedMembership(null);
        setSearchTerm('');
        setMemberships([]);
      } else {
        const response = await membershipService.getMemberships();
        const updated = response.data.find(m => m._id === selectedMembership._id);
        setSelectedMembership(updated);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update membership');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="update-membership">
      <h2>Update Membership</h2>
        
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Search Membership</h3>
              <div className="search-section">
                <div className="form-group">
                  <label htmlFor="membershipSearch">Membership Number:</label>
                  <input
                    type="text"
                    id="membershipSearch"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Enter membership ID"
                  />
                </div>
                
                {memberships.length > 0 && (
                  <div className="search-results">
                    <h4>Search Results</h4>
                    <div className="memberships-table">
                      <table>
                        <thead>
                          <tr>
                            <th>Select</th>
                            <th>Membership ID</th>
                            <th>Name</th>
                            <th>Contact</th>
                            <th>Start Date</th>
                            <th>End Date</th>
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
                              <td>{new Date(membership.startDate).toLocaleDateString()}</td>
                              <td>{new Date(membership.endDate).toLocaleDateString()}</td>
                              <td className={`status ${membership.status.toLowerCase()}`}>
                                {membership.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {selectedMembership && (
              <>
                <div className="form-section">
                  <h3>Current Membership Details</h3>
                  <div className="membership-details">
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Membership ID:</label>
                        <input
                          type="text"
                          value={selectedMembership.membershipId}
                          readOnly
                        />
                      </div>
                      
                      <div className="detail-item">
                        <label>Name:</label>
                        <input
                          type="text"
                          value={`${selectedMembership.firstName} ${selectedMembership.lastName}`}
                          readOnly
                        />
                      </div>
                      
                      <div className="detail-item">
                        <label>Contact Name:</label>
                        <input
                          type="text"
                          value={selectedMembership.contactName}
                          readOnly
                        />
                      </div>
                      
                      <div className="detail-item">
                        <label>Contact Number:</label>
                        <input
                          type="text"
                          value={selectedMembership.contactNumber}
                          readOnly
                        />
                      </div>
                      
                      <div className="detail-item">
                        <label>Start Date:</label>
                        <input
                          type="text"
                          value={new Date(selectedMembership.startDate).toLocaleDateString()}
                          readOnly
                        />
                      </div>
                      
                      <div className="detail-item">
                        <label>End Date:</label>
                        <input
                          type="text"
                          value={new Date(selectedMembership.endDate).toLocaleDateString()}
                          readOnly
                        />
                      </div>
                      
                      <div className="detail-item">
                        <label>Status:</label>
                        <input
                          type="text"
                          value={selectedMembership.status}
                          readOnly
                          className={`status-input ${selectedMembership.status.toLowerCase()}`}
                        />
                      </div>
                      
                      <div className="detail-item">
                        <label>Fine Pending:</label>
                        <input
                          type="text"
                          value={`$${selectedMembership.finePending || 0}`}
                          readOnly
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>Update Options</h3>
                  <div className="update-options">
                    <div className="option-group">
                      <label>Membership Extension:</label>
                      <div className="radio-group">
                        <label>
                          <input
                            type="radio"
                            name="membershipExtension"
                            value="sixMonths"
                            checked={formData.membershipExtension === 'sixMonths'}
                            onChange={(e) => setFormData(prev => ({ ...prev, membershipExtension: e.target.value, membershipRemove: false }))}
                          />
                          6 Months Extension
                        </label>
                        <label>
                          <input
                            type="radio"
                            name="membershipExtension"
                            value="oneYear"
                            checked={formData.membershipExtension === 'oneYear'}
                            onChange={(e) => setFormData(prev => ({ ...prev, membershipExtension: e.target.value, membershipRemove: false }))}
                          />
                          1 Year Extension
                        </label>
                        <label>
                          <input
                            type="radio"
                            name="membershipExtension"
                            value="twoYears"
                            checked={formData.membershipExtension === 'twoYears'}
                            onChange={(e) => setFormData(prev => ({ ...prev, membershipExtension: e.target.value, membershipRemove: false }))}
                          />
                          2 Years Extension
                        </label>
                      </div>
                    </div>
                    
                    <div className="option-group">
                      <label>
                        <input
                          type="checkbox"
                          checked={formData.membershipRemove}
                          onChange={(e) => setFormData(prev => ({ ...prev, membershipRemove: e.target.checked }))}
                        />
                        Cancel Membership
                      </label>
                    </div>
                  </div>
                </div>
              </>
            )}

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            {selectedMembership && (
              <button type="submit" disabled={loading}>
                {loading ? 'Updating...' : 'Update Membership'}
              </button>
            )}
          </form>
        </div>
      </div>
  );
};

export default UpdateMembership;
