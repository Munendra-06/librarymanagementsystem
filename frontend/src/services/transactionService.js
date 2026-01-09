import api from './api';

export const transactionService = {
  issueBook: (transactionData) => {
    return api.post('/transactions/issue', transactionData);
  },
  
  returnBook: (transactionData) => {
    return api.post('/transactions/return', transactionData);
  },
  
  payFine: (fineData) => {
    return api.post('/transactions/pay-fine', fineData);
  },
  
  getActiveIssues: () => {
    return api.get('/reports/active-issues');
  },
  
  getOverdueReturns: () => {
    return api.get('/reports/overdue-returns');
  }
};
