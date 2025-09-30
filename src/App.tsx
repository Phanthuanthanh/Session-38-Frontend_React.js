import React, { useMemo, useState, useEffect } from 'react';
import { Button, CircularProgress, Alert } from '@mui/material';

import type { Book, Category } from './components/types';
import BookForm from './components/BookForm';
import BookList from './components/BookList';
import BookSearchSortFilter from './components/BookSearchSortFilter';
import { bookAPI, categoryAPI } from './services/api';

const App: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Partial<Book> | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'title' | 'year'>('title');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [booksData, categoriesData] = await Promise.all([
          bookAPI.getBooks(),
          categoryAPI.getCategories()
        ]);
        setBooks(booksData);
        setCategories(categoriesData);
        setError(null);
      } catch (err) {
        setError('Không thể tải dữ liệu. Vui lòng kiểm tra kết nối server.');
        console.error('Error loading data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSubmit = async (data: Omit<Book, 'id'>) => {
    try {
      if (editing?.id) {
        const updatedBook = await bookAPI.updateBook(editing.id, data);
        setBooks((prev) =>
          prev.map((b) => (b.id === editing.id ? updatedBook : b))
        );
      } else {
        const newBook = await bookAPI.createBook(data);
        setBooks((prev) => [newBook, ...prev]);
      }
      setOpenForm(false);
      setEditing(undefined);
    } catch (err) {
      console.error('Error submitting form:', err);
      setError('Không thể lưu sách. Vui lòng thử lại.');
    }
  };

  const handleDelete = async (id: number) => {
    const book = books.find(b => b.id === id);
    if (book) {
      const isConfirmed = window.confirm(`Bạn có chắc chắn muốn xóa sách "${book.title}" không?`);
      
      if (isConfirmed) {
        try {
          await bookAPI.deleteBook(id);
          setBooks((prev) => prev.filter((b) => b.id !== id));
          setError(null);
        } catch (err) {
          console.error('Error deleting book:', err);
          setError('Không thể xóa sách. Vui lòng thử lại.');
        }
      }
    }
  };

  const filteredSorted = useMemo(() => {
    let out = books.slice();
    if (search.trim()) {
      const q = search.toLowerCase();
      out = out.filter(
        (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q),
      );
    }
    if (categoryFilter !== 'all') {
      const categoryId = Number(categoryFilter);
      out = out.filter((b) => b.category === categoryId);
    }

    out.sort((a, b) => {
      if (sortBy === 'title') {
        const r = a.title.localeCompare(b.title);
        return sortDir === 'asc' ? r : -r;
      } else {
        const r = a.year - b.year;
        return sortDir === 'asc' ? r : -r;
      }
    });
    return out;
  }, [books, search, categoryFilter, sortBy, sortDir]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <CircularProgress />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Alert severity="error" className="mb-4">
          {error}
        </Alert>
        <Button 
          variant="contained" 
          onClick={() => window.location.reload()}
        >
          Tải lại trang
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">📚 Book Library Manager</h1>

      <Button
        variant="contained"
        onClick={() => {
          setEditing(undefined);
          setOpenForm(true);
        }}
      >
        Add Book
      </Button>

      <div className="mt-4">
        <BookSearchSortFilter
          search={search}
          category={categoryFilter}
          sortBy={sortBy}
          sortDir={sortDir}
          categories={categories.map(cat => cat.name)}
          onSearchChange={setSearch}
          onCategoryChange={setCategoryFilter}
          onSortChange={(by, dir) => {
            setSortBy(by);
            setSortDir(dir);
          }}
          onClear={() => {
            setSearch('');
            setCategoryFilter('all');
            setSortBy('title');
            setSortDir('asc');
          }}
        />
      </div>

      <div className="mt-6">
        <BookList
          books={filteredSorted}
          categories={categories}
          onEdit={(b) => {
            setEditing(b);
            setOpenForm(true);
          }}
          onDelete={handleDelete}
        />
      </div>

      <BookForm
        open={openForm}
        initial={editing}
        onClose={() => {
          setOpenForm(false);
          setEditing(undefined);
        }}
        onSubmit={handleSubmit}
        books={books}
        categories={categories}
      />
    </div>
  );
};

export default App;
