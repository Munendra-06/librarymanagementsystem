import React, { useState } from 'react';
import { membershipService } from '../services/membershipService';
import Layout from '../components/Layout';
import './AddMembership.css';

const AddMembership = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    contactName: '',
    contactNumber: '',
    contactAddress: '',
    aadharCardNo: '',
    startDate: new Date().toISOString().split('T')[0],
    membershipDuration: 'sixMonths'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const requiredFields = ['firstName', 'lastName', 'contactName', 'contactNumber', 'contactAddress', 'aadharCardNo', 'startDate', 'membershipDuration'];
    const missingFields = requiredFields.filter(field => !formData[field]);

    if (missingFields.length > 0) {
      setError('All fields are mandatory');
      setLoading(false);
      return;
    }

    try {
      await membershipService.addMembership(formData);
      setSuccess('Membership added successfully!');
      setFormData({
        firstName: '',
        lastName: '',
        contactName: '',
        contactNumber: '',
        contactAddress: '',
        aadharCardNo: '',
        startDate: new Date().toISOString().split('T')[0],
        membershipDuration: 'sixMonths'
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add membership');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-membership">
      <h2>Add Membership</h2>
        
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Personal Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="firstName">First Name:</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="lastName">Last Name:</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="aadharCardNo">Aadhar Card Number:</label>
                  <input
                    type="text"
                    id="aadharCardNo"
                    name="aadharCardNo"
                    value={formData.aadharCardNo}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Contact Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="contactName">Contact Name:</label>
                  <input
                    type="text"
                    id="contactName"
                    name="contactName"
                    value={formData.contactName}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="contactNumber">Contact Number:</label>
                  <input
                    type="text"
                    id="contactNumber"
                    name="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="form-group full-width">
                  <label htmlFor="contactAddress">Contact Address:</label>
                  <textarea
                    id="contactAddress"
                    name="contactAddress"
                    value={formData.contactAddress}
                    onChange={handleChange}
                    rows="3"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Membership Details</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="startDate">Start Date:</label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Membership Duration:</label>
                  <div className="radio-group">
                    <label>
                      <input
                        type="radio"
                        name="membershipDuration"
                        value="sixMonths"
                        checked={formData.membershipDuration === 'sixMonths'}
                        onChange={handleChange}
                      />
                      6 Months
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="membershipDuration"
                        value="oneYear"
                        checked={formData.membershipDuration === 'oneYear'}
                        onChange={handleChange}
                      />
                      1 Year
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="membershipDuration"
                        value="twoYears"
                        checked={formData.membershipDuration === 'twoYears'}
                        onChange={handleChange}
                      />
                      2 Years
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Membership'}
            </button>
          </form>
        </div>
      </div>
  );
};

export default AddMembership;
