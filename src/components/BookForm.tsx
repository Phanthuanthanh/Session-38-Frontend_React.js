import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  MenuItem,
} from '@mui/material';
import React, { useEffect, useState, useRef } from 'react';

import type { Book, Category } from './types';

interface Props {
  open: boolean;
  initial?: Partial<Book>;
  onClose: () => void;
  onSubmit: (data: Omit<Book, 'id'>) => Promise<void>;
  books: Book[];
  categories: Category[];
}

const BookForm: React.FC<Props> = ({ 
  open, 
  initial = {}, 
  onClose, 
  onSubmit, 
  books, 
  categories 
}) => {
  const [title, setTitle] = useState(initial.title ?? '');
  const [author, setAuthor] = useState(initial.author ?? '');
  const [year, setYear] = useState<number>(initial.year ?? new Date().getFullYear());
  const [category, setCategory] = useState<number>(initial.category ?? 0);
  
  const [errors, setErrors] = useState<{
    title?: string;
    author?: string;
    year?: string;
    category?: string;
  }>({});

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTitle(initial.title ?? '');
    setAuthor(initial.author ?? '');
    setYear(initial.year ?? new Date().getFullYear());
    setCategory(initial.category ?? 0);
    setErrors({});
  }, [initial, open]);

  useEffect(() => {
    if (open && titleInputRef.current) {
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 100);
    }
  }, [open]);

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!title.trim()) {
      newErrors.title = 'Tên sách không được phép để trống';
    } else {
      const isDuplicate = books.some(book => 
        book.title.toLowerCase().trim() === title.toLowerCase().trim() && 
        book.id !== initial.id
      );
      if (isDuplicate) {
        newErrors.title = 'Tên sách không được phép trùng';
      }
    }

    if (!author.trim()) {
      newErrors.author = 'Tên tác giả không được phép để trống';
    }

    if (!year || year < 0) {
      newErrors.year = 'Năm xuất bản không được nhỏ hơn 0 và không được bỏ trống';
    }

    if (!category || category === 0) {
      newErrors.category = 'Tên thể loại không được để trống';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        author: author.trim(),
        year,
        category
      });

      setTitle('');
      setAuthor('');
      setYear(new Date().getFullYear());
      setCategory(0);
      setErrors({});

      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 100);
      
      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{initial.id ? 'Edit Book' : 'Add Book'}</DialogTitle>
        <DialogContent className="flex flex-col gap-[15px] space-y-4 !pt-2">
          <TextField
            inputRef={titleInputRef}
            label="Title"
            placeholder="Title Không được để trống *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={!!errors.title}
            helperText={errors.title}
            fullWidth
          />
          <TextField
            label="Author"
            placeholder="Author Không được để trống *"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            error={!!errors.author}
            helperText={errors.author}
            fullWidth
          />
          <TextField
            label="Year"
            placeholder="Year Không được để trống"
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || 0)}
            error={!!errors.year}
            helperText={errors.year}
            fullWidth
          />
          <TextField
            label="Category"
            placeholder="Category Không được để trống"
            select
            value={category}
            onChange={(e) => setCategory(Number(e.target.value))}
            error={!!errors.category}
            helperText={errors.category}
            fullWidth
          >
            <MenuItem value={0} disabled>
              Chọn thể loại
            </MenuItem>
            {categories.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>
                {cat.name}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {initial.id ? 'Save' : 'Add'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default BookForm;
