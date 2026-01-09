import React, { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import Layout from '../components/Layout';
import './UserManagement.css';

const UserManagement = () => {
  const [userType, setUserType] = useState('new');
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    isAdmin: false,
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (userType === 'existing') {
      fetchUsers();
    } else {
      setUsers([]);
      setSelectedUser(null);
      resetForm();
    }
  }, [userType]);

  const fetchUsers = async () => {
    try {
      const response = await userService.getUsers();
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      username: '',
      password: '',
      isAdmin: false,
      isActive: true
    });
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      password: '',
      isAdmin: user.isAdmin,
      isActive: user.isActive
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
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

    if (!formData.username) {
      setError('Name is mandatory');
      setLoading(false);
      return;
    }

    if (userType === 'new' && !formData.password) {
      setError('Password is required for new users');
      setLoading(false);
      return;
    }

    try {
      if (userType === 'new') {
        await userService.addUser(formData);
        setSuccess('User added successfully!');
        resetForm();
      } else {
        if (!selectedUser) {
          setError('Please select a user to update');
          setLoading(false);
          return;
        }
        
        const updateData = { ...formData };
        if (!updateData.password) {
          delete updateData.password;
        }
        
        await userService.updateUser(selectedUser._id, updateData);
        setSuccess('User updated successfully!');
        fetchUsers();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-management">
      <h2>User Management</h2>
        
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>User Type</h3>
              <div className="user-type-selection">
                <label>
                  <input
                    type="radio"
                    name="userType"
                    value="new"
                    checked={userType === 'new'}
                    onChange={(e) => setUserType(e.target.value)}
                  />
                  New User
                </label>
                <label>
                  <input
                    type="radio"
                    name="userType"
                    value="existing"
                    checked={userType === 'existing'}
                    onChange={(e) => setUserType(e.target.value)}
                  />
                  Existing User
                </label>
              </div>
            </div>

            {userType === 'existing' && (
              <div className="form-section">
                <h3>Select User</h3>
                <div className="user-selection">
                  <div className="users-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Select</th>
                          <th>Username</th>
                          <th>Admin</th>
                          <th>Active</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr key={user._id}>
                            <td>
                              <input
                                type="radio"
                                name="user"
                                onChange={() => handleUserSelect(user)}
                                checked={selectedUser?._id === user._id}
                              />
                            </td>
                            <td>{user.username}</td>
                            <td className={`status ${user.isAdmin ? 'yes' : 'no'}`}>
                              {user.isAdmin ? 'Yes' : 'No'}
                            </td>
                            <td className={`status ${user.isActive ? 'yes' : 'no'}`}>
                              {user.isActive ? 'Yes' : 'No'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            <div className="form-section">
              <h3>User Details</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="username">Username:</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                {(userType === 'new' || (userType === 'existing' && selectedUser)) && (
                  <div className="form-group">
                    <label htmlFor="password">
                      {userType === 'new' ? 'Password:' : 'Password (leave blank to keep current):'}
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required={userType === 'new'}
                    />
                  </div>
                )}
                
                <div className="form-group">
                  <label>Permissions:</label>
                  <div className="checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        name="isAdmin"
                        checked={formData.isAdmin}
                        onChange={handleChange}
                      />
                      Admin Access
                    </label>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Status:</label>
                  <div className="checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        name="isActive"
                        checked={formData.isActive}
                        onChange={handleChange}
                      />
                      Active
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <button type="submit" disabled={loading || (userType === 'existing' && !selectedUser)}>
              {loading ? 'Processing...' : (userType === 'new' ? 'Add User' : 'Update User')}
            </button>
          </form>
        </div>
      </div>
  );
};

export default UserManagement;
