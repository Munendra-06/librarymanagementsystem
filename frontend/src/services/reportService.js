import api from './api';

export const reportService = {
  getBooks: () => {
    return api.get('/reports/books');
  },
  
  getMovies: () => {
    return api.get('/reports/movies');
  },
  
  getMemberships: () => {
    return api.get('/reports/memberships');
  },
  
  getActiveIssues: () => {
    return api.get('/reports/active-issues');
  },
  
  getOverdueReturns: () => {
    return api.get('/reports/overdue-returns');
  }
};
