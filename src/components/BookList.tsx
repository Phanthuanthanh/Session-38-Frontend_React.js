import type { Book, Category } from './types';
import BookItem from './BookItem';
import React from 'react';

interface Props {
  books: Book[];
  categories: Category[];
  onEdit: (b: Book) => void;
  onDelete: (id: number) => void;
}

const BookList: React.FC<Props> = ({ books, categories, onEdit, onDelete }) => {
  if (books.length === 0) {
    return <div className="text-center text-gray-500 py-8">Không tìm thấy sách nào</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {books.map((b) => (
        <BookItem 
          key={b.id} 
          book={b} 
          categories={categories}
          onEdit={onEdit} 
          onDelete={onDelete} 
        />
      ))}
    </div>
  );
};

export default BookList;
