import axios from 'axios';
import type { Book, Category } from '../components/types';

const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const bookAPI = {
  getBooks: async (): Promise<Book[]> => {
    const response = await api.get('/books');
    return response.data;
  },

  createBook: async (book: Omit<Book, 'id'>): Promise<Book> => {
    const response = await api.post('/books', book);
    return response.data;
  },

  updateBook: async (id: number, book: Omit<Book, 'id'>): Promise<Book> => {
    const response = await api.put(`/books/${id}`, book);
    return response.data;
  },

  deleteBook: async (id: number): Promise<void> => {
    await api.delete(`/books/${id}`);
  },
};

export const categoryAPI = {

  getCategories: async (): Promise<Category[]> => {
    const response = await api.get('/categories');
    return response.data;
  },
};