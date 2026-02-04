import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BookCard } from '../../components/books/BookCard';
import { StudentLoanDetailsModal } from '../../components/modals/StudentLoanDetailsModal';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, BookOpen, Calendar, AlertCircle } from 'lucide-react';
import { bookService } from '../../services/bookService';
import type { Libro } from '../../services/bookService';
import { loanService } from '../../services/loanService';
import type { Prestamo } from '../../services/loanService';

import { formatDate } from '../../utils/dateUtils';

export const StudentHome = () => {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('todos');
    const [books, setBooks] = useState<Libro[]>([]);
    const [loans, setLoans] = useState<Prestamo[]>([]);
    const [selectedLoan, setSelectedLoan] = useState<Prestamo | null>(null);
    const [showLoanDetails, setShowLoanDetails] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const booksData = await bookService.getAll();
                setBooks(booksData);

                if (user && user.profile && 'estudianteId' in user.profile) {
                    const loansData = await loanService.getByStudentId(user.profile.estudianteId);
                    setLoans(loansData);
                }
            } catch (error) {
                console.error("Error fetching data", error);
            }
        };
        fetchData();
    }, [user]);

    const filteredBooks = books.filter(book => {
        const matchesSearch = book.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.autores.some((a: { autor: { nombre: string } }) => a.autor.nombre.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCategory = categoryFilter === 'todos' ||
            book.categorias.some((cat: { nombre: string }) => cat.nombre === categoryFilter);

        return matchesSearch && matchesCategory;
    });

    const categories = ['todos', ...Array.from(new Set(books.flatMap((b: Libro) => b.categorias.map((c: { nombre: string }) => c.nombre))))];

    return (
        <div className="pb-12">
            {/* Hero Section */}
            <section className="relative rounded-4xl overflow-hidden bg-slate-900 h-[300px] flex items-center px-8 sm:px-12 mb-8">
                <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1000')] bg-cover bg-center" />
                <div className="absolute inset-0 bg-linear-to-r from-slate-900 to-transparent" />

                <div className="relative z-10 max-w-2xl space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h1 className="text-3xl xl:text-5xl font-black text-white leading-tight">
                            Explora nuestro<br />
                            <span className="text-primary-400">Catálogo Digital</span>
                        </h1>
                        <p className="text-slate-300 mt-4 text-lg leading-relaxed">
                            Encuentra el conocimiento que necesitas. Más de {books.length} títulos disponibles.
                        </p>
                    </motion.div>
                </div>
            </section>

            <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1 space-y-8">

                    {/* Mobile/Tablet Loans Section */}
                    <div className="lg:hidden">
                        <LoansSection loans={loans} onSelect={setSelectedLoan} onShowDetails={setShowLoanDetails} />
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between sticky top-18 z-40 py-2 bg-slate-50/80 backdrop-blur-sm -mx-4 px-4">
                        <div className="relative w-full md:max-w-lg">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Buscar libros, autores..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm shadow-sm"
                            />
                        </div>
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <SlidersHorizontal className="text-slate-400" size={20} />
                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="flex-1 md:flex-none px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
                            >
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat === 'todos' ? 'Todas las Categorías' : cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>


                    {/* Book Grid */}
                    {filteredBooks.length > 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                        >
                            {filteredBooks.map(book => (
                                <BookCard key={book.codigoLibro} book={book} />
                            ))}
                        </motion.div>
                    ) : (
                        <div className="text-center py-20 bg-white rounded-4xl border-2 border-dashed border-slate-200">
                            <p className="text-slate-400 text-lg">No se encontraron libros que coincidan con tu búsqueda.</p>
                        </div>
                    )}
                </div>

                {/* Desktop Aside Loans */}
                <aside className="hidden lg:block w-96 shrink-0">
                    <div className="sticky top-28 p-1">
                        <LoansSection loans={loans} onSelect={setSelectedLoan} onShowDetails={setShowLoanDetails} />
                    </div>
                </aside>
            </div>

            {/* Loan Details Modal */}
            <StudentLoanDetailsModal
                loan={selectedLoan}
                isOpen={showLoanDetails}
                onClose={() => setShowLoanDetails(false)}
            />
        </div>
    );
};

interface LoansSectionProps {
    loans: Prestamo[];
    onSelect: (loan: Prestamo) => void;
    onShowDetails: (show: boolean) => void;
}

const LoansSection: React.FC<LoansSectionProps> = ({ loans, onSelect, onShowDetails }) => (
    <section className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900">Mis Préstamos</h2>
            <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-bold rounded-full">
                {loans.filter((l: Prestamo) => l.estadoPrestamo === 'ACTIVO').length} activos
            </span>
        </div>

        <div className="p-4">
            {loans.length === 0 ? (
                <div className="py-8 text-center">
                    <BookOpen className="mx-auto text-slate-300 mb-2" size={32} />
                    <p className="text-slate-500 font-medium text-sm">No tienes préstamos activos.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-2">
                    {loans.map((loan: Prestamo) => {
                        const today = new Date().toLocaleDateString('en-CA');
                        const limitDate = new Date(loan.fechaLimite).toLocaleDateString('en-CA');
                        const isOverdue = !loan.fechaDevolucion && today > limitDate;
                        const isReturned = loan.estadoPrestamo === 'DEVUELTO';

                        return (
                            <motion.button
                                key={loan.prestamoId}
                                onClick={() => {
                                    onSelect(loan);
                                    onShowDetails(true);
                                }}
                                whileHover={{ scale: 1.01, backgroundColor: 'rgba(241, 245, 249, 0.5)' }}
                                whileTap={{ scale: 0.99 }}
                                className="w-full flex items-center gap-4 p-3 rounded-2xl transition-all text-left group"
                            >
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${isReturned ? 'bg-emerald-100 text-emerald-600' :
                                    isOverdue ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                                    }`}>
                                    <BookOpen size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-slate-900 text-sm truncate group-hover:text-primary-700 transition-colors">
                                        {loan.ejemplar.libro.nombre}
                                    </h3>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                                        <Calendar size={12} />
                                        <span>Vence: {formatDate(loan.fechaLimite)}</span>
                                        {loan.fechaDevolucion && (
                                            <span className="text-emerald-600 font-bold ml-2">
                                                • Devuelto: {formatDate(loan.fechaDevolucion)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {(isOverdue && !isReturned) && (
                                    <AlertCircle size={16} className="text-red-500 shrink-0" />
                                )}
                            </motion.button>
                        );
                    })}
                </div>
            )}
        </div>
    </section>
);
