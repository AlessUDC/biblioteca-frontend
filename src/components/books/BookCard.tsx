import { useState } from 'react';
import { Book, Users, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Libro } from '../../services/bookService';
import { BookDetailsModal } from '../modals/BookDetailsModal';

interface BookCardProps {
    book: Libro;
}

export const BookCard = ({ book }: BookCardProps) => {
    const [showDetails, setShowDetails] = useState(false);

    return (
        <>
            <motion.div
                whileHover={{ y: -5 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300"
            >
                <div className="h-48 bg-linear-to-br from-primary-500 to-primary-700 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20" />
                    <Book size={64} className="text-white/80 relative z-10" />
                </div>

                <div className="p-6 flex flex-col flex-1">
                    <div className="flex-1">
                        <h3 className="text-lg font-black text-slate-900 mb-2 line-clamp-2 leading-tight">
                            {book.nombre}
                        </h3>

                        <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                            <Users size={14} className="shrink-0" />
                            <p className="line-clamp-1">
                                {book.autores.map(a => `${a.autor.nombre} ${a.autor.apellidoPaterno} ${a.autor.apellidoMaterno}`).join(', ')}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-1 mb-4">
                            {book.categorias.slice(0, 2).map(cat => (
                                <span key={cat.categoriaId} className="px-2 py-0.5 bg-primary-50 text-primary-600 rounded-md text-xs font-bold">
                                    {cat.nombre}
                                </span>
                            ))}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                            <MapPin size={12} />
                            <span>{book.ejemplares?.[0]?.ubicacion || 'Sin ubicación'}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-2">

                        </div>
                        <button
                            onClick={() => setShowDetails(true)}
                            className="text-primary-600 text-sm font-bold hover:text-primary-700 transition-colors"
                        >
                            Ver Detalles
                        </button>
                    </div>
                </div>
            </motion.div>

            <BookDetailsModal
                book={book}
                isOpen={showDetails}
                onClose={() => setShowDetails(false)}
            />
        </>
    );
};
