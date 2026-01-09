import api from './api';

export const authService = {
  login: (username, password) => {
    return api.post('/login', { username, password });
  }
};
