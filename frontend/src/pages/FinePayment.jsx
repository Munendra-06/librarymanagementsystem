import React, { useState, useEffect } from 'react';
import { transactionService } from '../services/transactionService';
import { useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import './FinePayment.css';

const FinePayment = () => {
  const location = useLocation();
  const [formData, setFormData] = useState({
    serialNo: '',
    membershipId: '',
    finePaid: false,
    remarks: ''
  });
  const [pendingTransactions, setPendingTransactions] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (location.state?.transaction) {
      const transaction = location.state.transaction;
      setSelectedTransaction(transaction);
      setFormData(prev => ({
        ...prev,
        serialNo: transaction.serialNo,
        membershipId: transaction.membershipId,
        fineCalculated: transaction.fineCalculated || 0
      }));
    } else {
      fetchPendingFines();
    }
  }, [location.state]);

  const fetchPendingFines = async () => {
    try {
      const response = await transactionService.getOverdueReturns();
      setPendingTransactions(response.data);
    } catch (err) {
      console.error('Failed to fetch pending fines:', err);
    }
  };

  const handleTransactionSelect = (transaction) => {
    setSelectedTransaction(transaction);
    setFormData(prev => ({
      ...prev,
      serialNo: transaction.serialNo,
      membershipId: transaction.membershipId,
      fineCalculated: transaction.fineCalculated || 0
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.serialNo || !formData.membershipId) {
      setError('Serial number and membership ID are required');
      setLoading(false);
      return;
    }

    if (formData.fineCalculated > 0 && !formData.finePaid) {
      setError('Fine payment checkbox must be selected for pending fines');
      setLoading(false);
      return;
    }

    try {
      await transactionService.payFine({
        serialNo: formData.serialNo,
        membershipId: formData.membershipId,
        finePaid: formData.finePaid,
        remarks: formData.remarks
      });
      
      setSuccess('Fine payment processed successfully!');
      setFormData({
        serialNo: '',
        membershipId: '',
        finePaid: false,
        remarks: '',
        fineCalculated: 0
      });
      setSelectedTransaction(null);
      
      fetchPendingFines();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process fine payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fine-payment">
      <h2>Fine Payment</h2>
        
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            {!location.state?.transaction && (
              <div className="form-section">
                <h3>Select Transaction with Pending Fine</h3>
                <div className="transaction-selection">
                  <div className="pending-transactions">
                    <h4>Transactions with Pending Fine</h4>
                    <div className="transactions-table">
                      <table>
                        <thead>
                          <tr>
                            <th>Select</th>
                            <th>Serial No</th>
                            <th>Membership ID</th>
                            <th>Due Date</th>
                            <th>Days Late</th>
                            <th>Fine Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pendingTransactions.map((transaction) => (
                            <tr key={transaction._id}>
                              <td>
                                <input
                                  type="radio"
                                  name="transaction"
                                  onChange={() => handleTransactionSelect(transaction)}
                                  checked={selectedTransaction?._id === transaction._id}
                                />
                              </td>
                              <td>{transaction.serialNo}</td>
                              <td>{transaction.membershipId}</td>
                              <td>{new Date(transaction.returnDate).toLocaleDateString()}</td>
                              <td>{transaction.daysLate || 0}</td>
                              <td className="fine-amount">${transaction.fineCalculated || 0}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  
                  {selectedTransaction && (
                    <div className="selected-transaction-info">
                      <h4>Selected Transaction</h4>
                      <div className="transaction-details">
                        <p><strong>Serial No:</strong> {selectedTransaction.serialNo}</p>
                        <p><strong>Membership ID:</strong> {selectedTransaction.membershipId}</p>
                        <p><strong>Due Date:</strong> {new Date(selectedTransaction.returnDate).toLocaleDateString()}</p>
                        <p><strong>Days Late:</strong> {selectedTransaction.daysLate || 0}</p>
                        <p><strong>Fine Amount:</strong> ${selectedTransaction.fineCalculated || 0}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedTransaction && (
              <div className="form-section">
                <h3>Fine Payment Details</h3>
                <div className="fine-details">
                  <div className="fine-summary">
                    <div className="summary-item">
                      <label>Serial Number:</label>
                      <input
                        type="text"
                        value={formData.serialNo}
                        readOnly
                      />
                    </div>
                    
                    <div className="summary-item">
                      <label>Membership ID:</label>
                      <input
                        type="text"
                        value={formData.membershipId}
                        readOnly
                      />
                    </div>
                    
                    <div className="summary-item">
                      <label>Calculated Fine:</label>
                      <input
                        type="text"
                        value={`$${formData.fineCalculated || 0}`}
                        readOnly
                        className={formData.fineCalculated > 0 ? 'has-fine' : 'no-fine'}
                      />
                    </div>
                    
                    {formData.fineCalculated > 0 && (
                      <div className="summary-item checkbox-item">
                        <label>
                          <input
                            type="checkbox"
                            checked={formData.finePaid}
                            onChange={(e) => setFormData(prev => ({ ...prev, finePaid: e.target.checked }))}
                          />
                          Fine Paid
                        </label>
                      </div>
                    )}
                    
                    <div className="summary-item full-width">
                      <label>Remarks (Optional):</label>
                      <textarea
                        value={formData.remarks}
                        onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                        rows="3"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            {selectedTransaction && (
              <button type="submit" disabled={loading}>
                {loading ? 'Processing...' : 'Confirm Payment'}
              </button>
            )}
          </form>
        </div>
      </div>
  );
};

export default FinePayment;
