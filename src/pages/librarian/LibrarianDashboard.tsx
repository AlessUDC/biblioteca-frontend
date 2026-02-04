import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { studentService } from '../../services/studentService';
import type { Estudiante } from '../../services/studentService';
import { loanService } from '../../services/loanService';
import type { Prestamo } from '../../services/loanService';
import { bookService } from '../../services/bookService';
import { UserProfileCard } from '../../components/profile/UserProfileCard';
import { NewLoanModal } from '../../components/modals/NewLoanModal';
import { ReportsModal } from '../../components/modals/ReportsModal';
import { AllLoansModal } from '../../components/modals/AllLoansModal';
import { NewBookModal } from '../../components/modals/NewBookModal';
import { SanctionsModal } from '../../components/modals/SanctionsModal';
import { ManageBooksModal } from '../../components/modals/ManageBooksModal';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Users,
    BookCopy,
    Calendar,
    AlertCircle,
    ArrowUpRight,
    Plus,
    Search,
    ChevronRight,
    Loader2,
    Library
} from 'lucide-react';
import type { Libro } from '../../services/bookService';

export const LibrarianDashboard = () => {
    const { user } = useAuth();
    const [students, setStudents] = useState<Estudiante[]>([]);
    const [loans, setLoans] = useState<Prestamo[]>([]);
    const [totalBooks, setTotalBooks] = useState(0);
    const [loading, setLoading] = useState(true);
    const [showProfile, setShowProfile] = useState(false);
    const [showNewLoanModal, setShowNewLoanModal] = useState(false);
    const [showReportsModal, setShowReportsModal] = useState(false);
    const [showAllLoansModal, setShowAllLoansModal] = useState(false);
    const [showNewBookModal, setShowNewBookModal] = useState(false);
    const [showSanctionsModal, setShowSanctionsModal] = useState(false);
    const [showManageBooksModal, setShowManageBooksModal] = useState(false);
    const [selectedBookForEdit, setSelectedBookForEdit] = useState<Libro | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [studentsData, loansData, booksData] = await Promise.all([
                    studentService.getAll(),
                    loanService.getAll(),
                    bookService.getAll()
                ]);
                setStudents(studentsData);
                setLoans(loansData);
                setTotalBooks(booksData.length);
            } catch (error) {
                console.error("Error fetching dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const activeLoans = loans.filter(l => l.estadoPrestamo === 'ACTIVO').length;
    const sanctions = students.reduce((acc, s) => acc + s.sanciones, 0);

    const stats = [
        { label: 'Estudiantes', value: students.length.toString(), icon: Users, color: 'bg-blue-500', trend: 'Activos' },
        { label: 'Préstamos Activos', value: activeLoans.toString(), icon: BookCopy, color: 'bg-emerald-500', trend: 'En curso' },
        { label: 'Libros Totales', value: totalBooks.toString(), icon: Calendar, color: 'bg-violet-500', trend: 'Catálogo' },
        { label: 'Sanciones', value: sanctions.toString(), icon: AlertCircle, color: 'bg-amber-500', trend: 'Total sanciones' },
    ];

    const recentLoans = loans.slice(-5).reverse();

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                <p className="text-slate-500 font-medium animate-pulse">Cargando panel de control...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <AnimatePresence>
                {showProfile && user && user.role === 'librarian' && (
                    <UserProfileCard
                        profile={user.profile}
                        role="librarian"
                        onClose={() => setShowProfile(false)}
                    />
                )}
            </AnimatePresence>

            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Panel de Control</h1>
                    <p className="text-slate-500 font-medium">Gestiona el inventario y préstamos de la biblioteca.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowReportsModal(true)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
                    >
                        Reportes
                    </button>
                    <button
                        onClick={() => setShowNewLoanModal(true)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-100 transition-all active:scale-[0.98]"
                    >
                        <Plus size={20} /> Nuevo Préstamo
                    </button>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, idx) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        key={stat.label}
                        className="bg-white p-6 rounded-4xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-3 rounded-2xl ${stat.color} text-white shadow-lg shadow-current/10`}>
                                <stat.icon size={24} />
                            </div>
                            <div className="text-emerald-500 flex items-center gap-1 text-xs font-bold bg-emerald-50 px-2 py-1 rounded-lg">
                                <ArrowUpRight size={14} /> OK
                            </div>
                        </div>
                        <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-1">{stat.label}</p>
                        <h3 className="text-3xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
                        <p className="text-[10px] text-slate-400 mt-2 font-medium">{stat.trend}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Loans List */}
                <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                        <h2 className="text-xl font-black text-slate-900">Préstamos Recientes</h2>
                        <div className="relative w-48 sm:w-64">
                            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Buscar..."
                                className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 text-slate-400 text-xs font-bold uppercase tracking-widest leading-none">
                                <tr>
                                    <th className="px-8 py-4">Estudiante</th>
                                    <th className="px-8 py-4">Libro</th>
                                    <th className="px-8 py-4">Fecha</th>
                                    <th className="px-8 py-4">Estado</th>
                                    <th className="px-8 py-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {recentLoans.map((loan) => (
                                    <tr key={loan.prestamoId} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-5 font-bold text-slate-700">{loan.estudiante.nombre} {loan.estudiante.apellidoPaterno}</td>
                                        <td className="px-8 py-5 text-slate-600 italic">"{loan.ejemplar.libro.nombre}"</td>
                                        <td className="px-8 py-5 text-slate-500 text-sm">{new Date(loan.fechaPrestamo).toLocaleDateString()}</td>
                                        <td className="px-8 py-5">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${loan.estadoPrestamo === 'ACTIVO' ? 'bg-blue-50 text-blue-600' :
                                                loan.estadoPrestamo === 'PERDIDO' ? 'bg-red-50 text-red-600' :
                                                    'bg-emerald-50 text-emerald-600'
                                                }`}>
                                                {loan.estadoPrestamo}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button className="p-2 text-slate-400 hover:text-primary-600 transition-colors">
                                                <ChevronRight size={20} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <button
                        onClick={() => setShowAllLoansModal(true)}
                        className="p-4 text-center text-primary-600 text-sm font-bold hover:bg-primary-50 transition-colors border-t border-slate-50 mt-auto"
                    >
                        Ver todos los préstamos
                    </button>
                </div>

                {/* Quick Actions / Categories */}
                <div className="bg-primary-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden flex flex-col justify-between shadow-2xl shadow-primary-900/40">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -mr-20 -mt-20" />

                    <div className="relative z-10">
                        <h2 className="text-2xl font-black mb-2">Acciones Rápidas</h2>
                        <p className="text-primary-300 text-sm font-medium mb-8">Administra la biblioteca de forma eficiente.</p>

                        <div className="space-y-4">
                            <button
                                onClick={() => setShowNewBookModal(true)}
                                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group"
                            >
                                <div className="text-left">
                                    <p className="font-bold">Registrar Nuevo Libro</p>
                                    <p className="text-xs text-primary-400">Añadir al catálogo</p>
                                </div>
                                <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Plus size={16} />
                                </div>
                            </button>
                            <button
                                onClick={() => setShowManageBooksModal(true)}
                                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group"
                            >
                                <div className="text-left">
                                    <p className="font-bold">Administrar Catálogo</p>
                                    <p className="text-xs text-primary-400">Modificar o eliminar libros</p>
                                </div>
                                <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Library size={16} />
                                </div>
                            </button>
                            <button
                                onClick={() => setShowSanctionsModal(true)}
                                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group"
                            >
                                <div className="text-left">
                                    <p className="font-bold">Gestionar Sanciones</p>
                                    <p className="text-xs text-primary-400">Ver deudores activos</p>
                                </div>
                                <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Plus size={16} />
                                </div>
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 p-6 bg-linear-to-br from-primary-800 to-primary-900 rounded-3xl border border-white/10 relative z-10">
                        <p className="text-primary-300 text-xs font-bold uppercase tracking-widest mb-2">Estado del Servidor</p>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            <span className="text-sm font-semibold">Base de datos conectada</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <NewLoanModal
                isOpen={showNewLoanModal}
                onClose={() => setShowNewLoanModal(false)}
                onSuccess={() => window.location.reload()}
            />

            <ReportsModal
                isOpen={showReportsModal}
                onClose={() => setShowReportsModal(false)}
            />

            <AllLoansModal
                isOpen={showAllLoansModal}
                onClose={() => setShowAllLoansModal(false)}
            />

            <SanctionsModal
                isOpen={showSanctionsModal}
                onClose={() => setShowSanctionsModal(false)}
            />

            <ManageBooksModal
                isOpen={showManageBooksModal}
                onClose={() => setShowManageBooksModal(false)}
                onEdit={(book) => {
                    setSelectedBookForEdit(book);
                    setShowNewBookModal(true);
                }}
            />

            <NewBookModal
                isOpen={showNewBookModal}
                onClose={() => {
                    setShowNewBookModal(false);
                    setSelectedBookForEdit(null);
                }}
                onSuccess={() => window.location.reload()}
                editData={selectedBookForEdit}
            />
        </div>
    );
};
