import api from './api';

export const membershipService = {
  getMemberships: () => {
    return api.get('/memberships');
  },
  
  addMembership: (membershipData) => {
    return api.post('/memberships', membershipData);
  },
  
  updateMembership: (id, membershipData) => {
    return api.put(`/memberships/${id}`, membershipData);
  }
};
