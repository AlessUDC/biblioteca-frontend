import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Book, Search, Edit2, Trash2, Library, Loader2, AlertCircle, Layers } from 'lucide-react';
import { bookService } from '../../services/bookService';
import type { Libro } from '../../services/bookService';
import { UpdateStockModal } from './UpdateStockModal';

interface ManageBooksModalProps {
    isOpen: boolean;
    onClose: () => void;
    onEdit: (book: Libro) => void;
}

export const ManageBooksModal: React.FC<ManageBooksModalProps> = ({ isOpen, onClose, onEdit }) => {
    const [books, setBooks] = useState<Libro[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [selectedBookForStock, setSelectedBookForStock] = useState<Libro | null>(null);

    useEffect(() => {
        if (isOpen) {
            fetchBooks();
        }
    }, [isOpen]);

    const fetchBooks = async () => {
        setLoading(true);
        try {
            const data = await bookService.getAll();
            setBooks(data);
        } catch (error) {
            console.error('Error fetching books:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('¿Estás seguro de que deseas eliminar este libro? Esta acción no se puede deshacer.')) return;

        setDeletingId(id);
        try {
            await bookService.delete(id);
            setBooks(prev => prev.filter(b => b.codigoLibro !== id));
        } catch (error) {
            console.error('Error deleting book:', error);
            alert('Error al eliminar el libro. Asegúrese de que no tenga ejemplares prestados.');
        } finally {
            setDeletingId(null);
        }
    };

    const filteredBooks = books.filter(book =>
        book.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.autores.some(a => a.autor.nombre.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
                    >
                        <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto">
                            {/* Header */}
                            <div className="bg-linear-to-br from-amber-600 to-amber-700 p-8 text-white relative overflow-hidden shrink-0">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
                                <div className="relative z-10 flex items-center gap-6">
                                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shrink-0 shadow-lg backdrop-blur-md border border-white/20">
                                        <Library size={28} />
                                    </div>
                                    <div className="flex-1">
                                        <h2 className="text-2xl font-black mb-1">Administrar Catálogo</h2>
                                        <p className="text-amber-100 text-sm font-medium opacity-90">Modifica o elimina libros del inventario</p>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                                    >
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>

                            {/* Filters */}
                            <div className="p-6 border-b border-slate-100 bg-slate-50">
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        type="text"
                                        placeholder="Buscar por título o autor..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-6 overflow-y-auto flex-1">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <Loader2 className="w-10 h-10 text-amber-600 animate-spin" />
                                        <p className="text-slate-500 font-medium">Cargando catálogo...</p>
                                    </div>
                                ) : filteredBooks.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {filteredBooks.map((book) => (
                                            <div
                                                key={book.codigoLibro}
                                                className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-amber-200 hover:shadow-lg transition-all flex items-start gap-4"
                                            >
                                                <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                                                    <Book size={24} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-bold text-slate-900 truncate" title={book.nombre}>{book.nombre}</h3>
                                                    <p className="text-xs text-slate-500 mb-2 truncate">
                                                        {book.autores.map(a => `${a.autor.nombre} ${a.autor.apellidoPaterno} ${a.autor.apellidoMaterno}`).join(', ')}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {book.categorias.map(cat => (
                                                            <span key={cat.categoriaId} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold uppercase">
                                                                {cat.nombre}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <div className="mt-2 text-xs font-bold text-slate-400">
                                                        {book.ejemplares?.length || 0} Ejemplares
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2 shrink-0">
                                                    <button
                                                        onClick={() => onEdit(book)}
                                                        className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                                                        title="Editar"
                                                    >
                                                        <Edit2 size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => setSelectedBookForStock(book)}
                                                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                                                        title="Gestionar Stock"
                                                    >
                                                        <Layers size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(book.codigoLibro)}
                                                        disabled={deletingId === book.codigoLibro}
                                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                        title="Eliminar"
                                                    >
                                                        {deletingId === book.codigoLibro ? (
                                                            <Loader2 size={18} className="animate-spin" />
                                                        ) : (
                                                            <Trash2 size={18} />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-20">
                                        <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                        <p className="text-slate-500 font-medium whitespace-pre-wrap">No se encontraron libros disponibles en el catálogo.</p>
                                    </div>
                                )}
                            </div>

                        </div>
                    </motion.div>
                </>
            )}

            {selectedBookForStock && (
                <UpdateStockModal
                    isOpen={!!selectedBookForStock}
                    onClose={() => setSelectedBookForStock(null)}
                    book={selectedBookForStock}
                    onSuccess={fetchBooks}
                />
            )}
        </AnimatePresence>
    );
};
