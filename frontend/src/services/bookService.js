import api from './api';

export const bookService = {
  getBooks: (filters = {}) => {
    return api.get('/books', { params: filters });
  },
  
  searchBooks: (searchParams) => {
    return api.get('/books/search', { params: searchParams });
  },
  
  addBook: (bookData) => {
    return api.post('/books', bookData);
  },
  
  updateBook: (id, bookData) => {
    return api.put(`/books/${id}`, bookData);
  }
};
