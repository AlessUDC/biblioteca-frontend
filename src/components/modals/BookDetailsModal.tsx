import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Book, Users, Building2, Tag, MapPin } from 'lucide-react';
import type { Libro } from '../../services/bookService';

interface BookDetailsModalProps {
    book: Libro | null;
    isOpen: boolean;
    onClose: () => void;
}

export const BookDetailsModal: React.FC<BookDetailsModalProps> = ({ book, isOpen, onClose }) => {
    if (!book) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
                    >
                        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto">
                            {/* Header */}
                            <div className="bg-linear-to-br from-primary-600 to-primary-700 p-8 text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
                                <button
                                    onClick={onClose}
                                    className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-xl transition-colors z-10"
                                >
                                    <X size={24} />
                                </button>
                                <div className="relative z-10">
                                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
                                        <Book size={32} />
                                    </div>
                                    <h2 className="text-2xl font-black mb-2">{book.nombre}</h2>
                                    <div className="flex flex-wrap gap-2">
                                        {book.categorias.map(cat => (
                                            <span key={cat.categoriaId} className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold">
                                                {cat.nombre}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-8 overflow-y-auto flex-1">
                                <div className="space-y-6">
                                    {/* Authors */}
                                    <div className="flex items-start gap-3">
                                        <Users className="text-primary-600 w-5 h-5 mt-0.5 shrink-0" />
                                        <div className="flex-1">
                                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Autores</p>
                                            <div className="flex flex-wrap gap-x-4 gap-y-1">
                                                {book.autores.map(a => (
                                                    <span key={a.autor.autorId} className="text-sm font-bold text-slate-900">
                                                        {a.autor.nombre} {a.autor.apellidoPaterno} {a.autor.apellidoMaterno}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Publishers */}
                                    <div className="flex items-start gap-3">
                                        <Building2 className="text-primary-600 w-5 h-5 mt-0.5 shrink-0" />
                                        <div className="flex-1">
                                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Editoriales</p>
                                            <div className="flex flex-wrap gap-2">
                                                {book.editoriales.map(e => (
                                                    <span key={e.editorialId} className="text-sm font-bold text-slate-900">
                                                        {e.nombre}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* ISBN */}
                                    <div className="flex items-start gap-3">
                                        <Tag className="text-primary-600 w-5 h-5 mt-0.5 shrink-0" />
                                        <div className="flex-1">
                                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Código del Libro</p>
                                            <p className="text-sm font-bold text-slate-900">#{book.codigoLibro}</p>
                                        </div>
                                    </div>

                                    {/* Availability */}
                                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                                        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                            <MapPin className="text-primary-600" size={20} />
                                            Disponibilidad
                                        </h3>
                                        {book.ejemplares && book.ejemplares.length > 0 ? (
                                            <div className="space-y-3">
                                                {book.ejemplares.map((ejemplar, idx) => (
                                                    <div key={ejemplar.ejemplarId} className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900">Ejemplar #{idx + 1}</p>
                                                            <p className="text-xs text-slate-500">{ejemplar.ubicacion}</p>
                                                        </div>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${ejemplar.estado === 'DISPONIBLE' ? 'bg-emerald-50 text-emerald-600' :
                                                            ejemplar.estado === 'PRESTADO' ? 'bg-blue-50 text-blue-600' :
                                                                ejemplar.estado === 'REPARACION' ? 'bg-amber-50 text-amber-600' :
                                                                    'bg-red-50 text-red-600'
                                                            }`}>
                                                            {ejemplar.estado}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-slate-500">No hay ejemplares disponibles</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
