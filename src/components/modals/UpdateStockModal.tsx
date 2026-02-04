import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, History, Book, TrendingUp, TrendingDown, RefreshCcw } from 'lucide-react';
import { bookService } from '../../services/bookService';
import type { Libro } from '../../services/bookService';
import { formatDateTime } from '../../utils/dateUtils';

interface UpdateStockModalProps {
    isOpen: boolean;
    onClose: () => void;
    book: Libro;
    onSuccess: () => void;
}

interface StockHistory {
    historialId: number;
    fecha: string;
    tipoMovimiento: string;
    cantidadAnterior: number;
    cantidadNueva: number;
    usuario: string;
}

export const UpdateStockModal: React.FC<UpdateStockModalProps> = ({ isOpen, onClose, book, onSuccess }) => {
    const [activeTab, setActiveTab] = useState<'manage' | 'history'>('manage');
    const [quantity, setQuantity] = useState<number>(0);
    const [location, setLocation] = useState('Biblioteca Central');
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState<StockHistory[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    // Calculate stats
    const totalCopies = book.ejemplares?.length || 0;
    const available = book.ejemplares?.filter(e => e.estado === 'DISPONIBLE').length || 0;
    const borrowed = book.ejemplares?.filter(e => e.estado === 'PRESTADO').length || 0;
    const lost = book.ejemplares?.filter(e => e.estado === 'PERDIDO').length || 0;

    useEffect(() => {
        if (isOpen) {
            setQuantity(totalCopies);
            fetchHistory();
        }
    }, [isOpen, book]);

    const fetchHistory = async () => {
        setLoadingHistory(true);
        try {
            const data = await bookService.getStockHistory(book.codigoLibro);
            setHistory(data);
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleUpdate = async () => {
        setLoading(true);
        try {
            await bookService.updateStock(book.codigoLibro, quantity, location);
            alert('Stock actualizado correctamente');
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error updating stock:', error);
            alert('Error al actualizar stock: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };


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
                        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto">
                            {/* Header */}
                            <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-white/10 rounded-xl">
                                        <Book size={24} className="text-emerald-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold">Gestión de Stock</h2>
                                        <p className="text-slate-400 text-sm">{book.nombre}</p>
                                    </div>
                                </div>
                                <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Tabs */}
                            <div className="flex border-b border-slate-200">
                                <button
                                    onClick={() => setActiveTab('manage')}
                                    className={`flex-1 py-4 text-sm font-bold transition-colors relative ${activeTab === 'manage' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    Gestionar Cantidad
                                    {activeTab === 'manage' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />}
                                </button>
                                <button
                                    onClick={() => setActiveTab('history')}
                                    className={`flex-1 py-4 text-sm font-bold transition-colors relative ${activeTab === 'history' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    Historial de Movimientos
                                    {activeTab === 'history' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />}
                                </button>
                            </div>

                            {/* Content */}
                            <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
                                {activeTab === 'manage' ? (
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
                                                <span className="block text-2xl font-black text-slate-800">{totalCopies}</span>
                                                <span className="text-xs font-bold text-slate-400 uppercase">Total</span>
                                            </div>
                                            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-center">
                                                <span className="block text-2xl font-black text-emerald-600">{available}</span>
                                                <span className="text-xs font-bold text-emerald-600 uppercase">Disponibles</span>
                                            </div>
                                            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50 text-center">
                                                <span className="block text-2xl font-black text-blue-600">{borrowed}</span>
                                                <span className="text-xs font-bold text-blue-600 uppercase">Prestados</span>
                                            </div>
                                        </div>

                                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                                            <label className="block text-sm font-bold text-slate-700">Nueva Cantidad Total</label>
                                            <div className="flex items-center gap-4">
                                                <button
                                                    onClick={() => setQuantity(Math.max(0, quantity - 1))}
                                                    className="w-12 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                                                >
                                                    -
                                                </button>
                                                <input
                                                    type="number"
                                                    value={quantity}
                                                    onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                                                    className="flex-1 py-3 px-4 text-center text-xl font-black text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                                                />
                                                <button
                                                    onClick={() => setQuantity(quantity + 1)}
                                                    className="w-12 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                                                >
                                                    +
                                                </button>
                                            </div>

                                            {quantity < totalCopies && (
                                                <div className="p-3 bg-amber-50 text-amber-700 text-sm rounded-lg flex items-start gap-2">
                                                    <TrendingDown size={18} className="shrink-0 mt-0.5" />
                                                    <p>Estás reduciendo el stock. Se eliminarán {totalCopies - quantity} ejemplares disponibles (comenzando por los más antiguos).</p>
                                                </div>
                                            )}
                                            {quantity > totalCopies && (
                                                <div className="p-3 bg-emerald-50 text-emerald-700 text-sm rounded-lg flex items-start gap-2">
                                                    <TrendingUp size={18} className="shrink-0 mt-0.5" />
                                                    <p>Se crearán {quantity - totalCopies} nuevos ejemplares con códigos de barras autogenerados.</p>
                                                </div>
                                            )}

                                            <div className="mt-4">
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Ubicación (Opcional para nuevos)</label>
                                                <input
                                                    type="text"
                                                    value={location}
                                                    onChange={(e) => setLocation(e.target.value)}
                                                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                                                    placeholder="Ej. Estante A-1"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {loadingHistory ? (
                                            <div className="text-center py-8">
                                                <RefreshCcw className="animate-spin w-8 h-8 text-slate-400 mx-auto" />
                                            </div>
                                        ) : history.length > 0 ? (
                                            <div className="space-y-3">
                                                {history.map((entry) => (
                                                    <div key={entry.historialId} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
                                                        <div className="flex items-center gap-4">
                                                            <div className={`p-3 rounded-full ${entry.tipoMovimiento === 'INCREMENTO' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                                                                }`}>
                                                                {entry.tipoMovimiento === 'INCREMENTO' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-slate-800 text-sm">
                                                                    {entry.cantidadAnterior} <span className="text-slate-400">→</span> {entry.cantidadNueva} Ejemplares
                                                                </p>
                                                                <p className="text-xs text-slate-500">{formatDateTime(entry.fecha)} • {entry.usuario || 'Sistema'}</p>
                                                            </div>
                                                        </div>
                                                        <span className={`text-xs font-black px-2 py-1 rounded-md uppercase ${entry.tipoMovimiento === 'INCREMENTO' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                                                            }`}>
                                                            {entry.tipoMovimiento}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-12 text-slate-400">
                                                <History size={32} className="mx-auto mb-2 opacity-50" />
                                                <p>No hay historial de movimientos</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            {activeTab === 'manage' && (
                                <div className="p-4 border-t border-slate-100 bg-white">
                                    <button
                                        onClick={handleUpdate}
                                        disabled={loading || quantity < borrowed + lost}
                                        className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? <RefreshCcw className="animate-spin" /> : <Save size={20} />}
                                        Guardar Cambios
                                    </button>
                                    {quantity < borrowed + lost && (
                                        <p className="text-center text-xs text-red-500 font-bold mt-2">
                                            La cantidad no puede ser menor a los préstamos activos + perdidos ({borrowed + lost})
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
