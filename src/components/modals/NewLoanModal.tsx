import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookCopy, User, Calendar, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { useAuth } from '../../context/AuthContext';
import { studentService } from '../../services/studentService';
import { bookService } from '../../services/bookService';
import { loanService } from '../../services/loanService';
import type { Libro } from '../../services/bookService';
import type { Estudiante } from '../../services/studentService';

interface NewLoanModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export const NewLoanModal: React.FC<NewLoanModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const { user } = useAuth();
    const [step, setStep] = useState<'student' | 'book' | 'confirm'>('student');
    const [studentDocType, setStudentDocType] = useState('DNI');
    const [studentDocNumber, setStudentDocNumber] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<Estudiante | null>(null);
    const [books, setBooks] = useState<Libro[]>([]);
    const [selectedBookId, setSelectedBookId] = useState<string>('');
    const [selectedBook, setSelectedBook] = useState<Libro | null>(null);
    const [selectedEjemplar, setSelectedEjemplar] = useState<number | null>(null);
    const [loanDays, setLoanDays] = useState(3);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const fetchBooks = async () => {
                try {
                    const data = await bookService.getAll();
                    // Filter books with available ejemplares
                    const availableBooks = data.filter(book =>
                        book.ejemplares?.some(e => e.estado === 'DISPONIBLE')
                    );
                    setBooks(availableBooks);
                } catch (err) {
                    console.error('Error fetching books:', err);
                }
            };
            fetchBooks();
        }
    }, [isOpen]);

    const handleFindStudent = async () => {
        if (!studentDocNumber) return;
        setLoading(true);
        setError('');
        try {
            const student = await studentService.findByDocument(studentDocType, studentDocNumber);
            if (!student) {
                setError(`No se encontró ningún estudiante con ${studentDocType} ${studentDocNumber}.`);
                setLoading(false);
                return;
            }
            if (!student.activo) {
                setError('El estudiante está inactivo o sancionado actualmente.');
                setLoading(false);
                return;
            }
            setSelectedStudent(student);
            setStep('book');
        } catch (err) {
            setError('Error al buscar estudiante. Intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    const handleSelectBook = () => {
        const book = books.find(b => b.codigoLibro.toString() === selectedBookId);
        if (book) {
            setSelectedBook(book);
            const availableEjemplar = book.ejemplares?.find(e => e.estado === 'DISPONIBLE');
            if (availableEjemplar) {
                setSelectedEjemplar(availableEjemplar.ejemplarId);
            }
            setStep('confirm');
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');
        try {
            if (!selectedStudent || !selectedEjemplar) {
                throw new Error('Datos incompletos');
            }

            if (!user?.profile || !('bibliotecarioId' in user.profile)) {
                throw new Error('No se ha identificado al bibliotecario. Inicie sesión nuevamente.');
            }

            // Calculate deadline date
            const fechaLimite = new Date();
            fechaLimite.setDate(fechaLimite.getDate() + loanDays);

            const loanData = {
                estudianteId: selectedStudent.estudianteId,
                ejemplarId: selectedEjemplar,
                bibliotecarioId: user.profile.bibliotecarioId as number,
                fechaLimite: fechaLimite.toISOString()
            };

            await loanService.create(loanData);

            setSuccess(true);
            setTimeout(() => {
                if (onSuccess) onSuccess();
                handleClose();
            }, 1500);
        } catch (err) {
            console.error(err);
            setError('Error al crear el préstamo.');
            setLoading(false);
        }
    };

    const handleClose = () => {
        setStep('student');
        setStudentDocNumber('');
        setSelectedStudent(null);
        setSelectedBookId('');
        setSelectedBook(null);
        setSelectedEjemplar(null);
        setLoanDays(3);
        setError('');
        setSuccess(false);
        onClose();
    };

    const loanEndDate = new Date(Date.now() + loanDays * 24 * 60 * 60 * 1000);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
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
                            <div className="bg-linear-to-br from-emerald-600 to-emerald-700 p-8 text-white relative overflow-hidden shrink-0">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
                                <button
                                    onClick={handleClose}
                                    className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-xl transition-colors z-10"
                                >
                                    <X size={24} />
                                </button>
                                <div className="relative z-10 flex items-center gap-6">
                                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shrink-0 shadow-lg backdrop-blur-md border border-white/20">
                                        <BookCopy size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black mb-1">Nuevo Préstamo</h2>
                                        <p className="text-emerald-100 text-sm font-medium opacity-90">
                                            {step === 'student' && 'Paso 1: Identificar estudiante'}
                                            {step === 'book' && 'Paso 2: Seleccionar libro'}
                                            {step === 'confirm' && 'Paso 3: Confirmar préstamo'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-8 overflow-y-auto flex-1">
                                {error && (
                                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                                        <AlertCircle className="text-red-600 w-5 h-5 shrink-0 mt-0.5" />
                                        <p className="text-sm text-red-700 font-medium">{error}</p>
                                    </div>
                                )}

                                {success ? (
                                    <div className="flex flex-col items-center justify-center py-12">
                                        <CheckCircle className="text-emerald-600 w-20 h-20 mb-4" />
                                        <h3 className="text-2xl font-bold text-slate-900 mb-2">¡Préstamo Creado!</h3>
                                        <p className="text-slate-500">El préstamo se ha registrado exitosamente.</p>
                                    </div>
                                ) : (
                                    <>
                                        {/* Step 1: Student */}
                                        {step === 'student' && (
                                            <div className="space-y-6">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <div>
                                                        <label className="text-sm font-medium text-slate-700 mb-2 block">Tipo de Doc.</label>
                                                        <select
                                                            value={studentDocType}
                                                            onChange={(e) => setStudentDocType(e.target.value)}
                                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                                                        >
                                                            <option value="DNI">DNI</option>
                                                            <option value="PASAPORTE">Pasaporte</option>
                                                            <option value="CARNET_EXTRANJERIA">Carnet de Extranjería</option>
                                                        </select>
                                                    </div>
                                                    <div className="md:col-span-2">
                                                        <label className="text-sm font-medium text-slate-700 mb-2 block">Número de Documento</label>
                                                        <div className="flex gap-3">
                                                            <input
                                                                type="text"
                                                                value={studentDocNumber}
                                                                onChange={(e) => setStudentDocNumber(e.target.value)}
                                                                placeholder="Ej: 60748729"
                                                                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                                                onKeyPress={(e) => e.key === 'Enter' && handleFindStudent()}
                                                            />
                                                            <button
                                                                onClick={handleFindStudent}
                                                                disabled={loading || !studentDocNumber}
                                                                className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 active:scale-95 transition-all shadow-lg shadow-emerald-200"
                                                            >
                                                                {loading ? <Loader2 className="animate-spin" size={20} /> : <User size={20} />}
                                                                Buscar
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                                                    <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                                                        <CheckCircle size={18} />
                                                    </div>
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        El estudiante debe estar registrado y con su cuenta activa (sin sanciones pendientes) para recibir un préstamo.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Step 2: Book Selection */}
                                        {step === 'book' && selectedStudent && (
                                            <div className="space-y-4">
                                                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                                                    <p className="text-xs text-emerald-600 font-bold uppercase mb-1">Estudiante Seleccionado</p>
                                                    <p className="font-bold text-slate-900">
                                                        {selectedStudent.nombre} {selectedStudent.apellidoPaterno}
                                                    </p>
                                                    <p className="text-sm text-slate-600">{selectedStudent.escuela.nombre}</p>
                                                </div>

                                                <div>
                                                    <label className="text-sm font-medium text-slate-700 mb-2 block">Seleccionar Libro</label>
                                                    <select
                                                        value={selectedBookId}
                                                        onChange={(e) => setSelectedBookId(e.target.value)}
                                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                                                    >
                                                        <option value="">-- Seleccione un libro --</option>
                                                        {books.map(book => (
                                                            <option key={book.codigoLibro} value={book.codigoLibro}>
                                                                {book.nombre} - {book.ejemplares?.filter(e => e.estado === 'DISPONIBLE').length} disponible(s)
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <button
                                                    onClick={handleSelectBook}
                                                    disabled={!selectedBookId}
                                                    className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                                >
                                                    Continuar
                                                </button>
                                            </div>
                                        )}

                                        {/* Step 3: Confirmation */}
                                        {step === 'confirm' && selectedStudent && selectedBook && (
                                            <div className="space-y-4">
                                                <div className="bg-slate-50 rounded-xl p-6 space-y-4">
                                                    <div>
                                                        <p className="text-xs text-slate-500 font-bold uppercase mb-1">Estudiante</p>
                                                        <p className="font-bold text-slate-900">
                                                            {selectedStudent.nombre} {selectedStudent.apellidoPaterno}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-slate-500 font-bold uppercase mb-1">Libro</p>
                                                        <p className="font-bold text-slate-900">{selectedBook.nombre}</p>
                                                        <p className="text-sm text-slate-600 mt-1">
                                                            {selectedBook.autores.map(a =>
                                                                `${a.autor.nombre} ${a.autor.apellidoPaterno} ${a.autor.apellidoMaterno}`
                                                            ).join(', ')}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-slate-500 font-bold uppercase mb-2 flex items-center gap-2">
                                                            <Calendar size={14} />
                                                            Días de Préstamo (máximo 5)
                                                        </label>
                                                        <input
                                                            type="number"
                                                            value={loanDays}
                                                            onChange={(e) => setLoanDays(Math.min(5, Math.max(1, parseInt(e.target.value) || 1)))}
                                                            min="1"
                                                            max="5"
                                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                                        />
                                                        <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                                            <p className="text-xs text-blue-600 font-bold mb-1">Fechas del Préstamo</p>
                                                            <div className="flex justify-between text-sm">
                                                                <div>
                                                                    <p className="text-blue-500 text-xs">Préstamo:</p>
                                                                    <p className="font-bold text-blue-900">{formatDate(new Date().toISOString())}</p>
                                                                </div>
                                                                <div className="text-right">
                                                                    <p className="text-blue-500 text-xs">Devolución:</p>
                                                                    <p className="font-bold text-blue-900">{formatDate(loanEndDate.toISOString())}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={handleSubmit}
                                                        disabled={loading}
                                                        className="flex-1 py-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
                                                    >
                                                        {loading ? (
                                                            <>
                                                                <Loader2 className="animate-spin" size={20} />
                                                                Creando Préstamo...
                                                            </>
                                                        ) : (
                                                            'Confirmar Préstamo'
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
