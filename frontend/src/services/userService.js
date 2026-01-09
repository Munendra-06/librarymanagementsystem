import api from './api';

export const userService = {
  getUsers: () => {
    return api.get('/users');
  },
  
  addUser: (userData) => {
    return api.post('/users', userData);
  },
  
  updateUser: (id, userData) => {
    return api.put(`/users/${id}`, userData);
  }
};
