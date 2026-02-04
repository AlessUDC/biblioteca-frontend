import { useEffect, useState } from 'react';
import { bookService } from '../services/bookService';
import type { Libro } from '../services/bookService';

export const useBooks = () => {
    const [books, setBooks] = useState<Libro[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                const data = await bookService.getAll();
                setBooks(data);
            } catch (error) {
                console.error("Error fetching books", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBooks();
    }, []);

    return { books, loading };
};
