import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, LogOut, User, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { UserProfileModal } from '../modals/UserProfileModal';

export const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                            <BookOpen className="text-white w-5 h-5" />
                        </div>
                        <span className="text-xl font-bold text-slate-900 hidden sm:block">Biblioteca UDC</span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link to={user?.role === 'student' ? '/student' : '/librarian'} className="text-slate-600 hover:text-primary-600 font-medium">Dashboard</Link>
                        {user?.role === 'student' && (
                            <Link to="/student" className="text-slate-600 hover:text-primary-600 font-medium">Catálogo</Link>
                        )}
                        <div className="h-6 w-px bg-slate-200 mx-2" />
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <p className="text-xs text-slate-400 font-medium uppercase">{user?.role === 'student' ? 'Estudiante' : 'Bibliotecario'}</p>
                                <p className="text-sm font-semibold text-slate-700">{user?.profile?.nombre} {user?.profile?.apellidoPaterno}</p>
                            </div>
                            <button
                                onClick={() => setIsProfileModalOpen(true)}
                                className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border border-slate-200 hover:bg-slate-200 hover:border-primary-300 transition-all cursor-pointer"
                                title="Ver perfil"
                            >
                                <User className="text-slate-600 w-5 h-5" />
                            </button>
                            <button
                                onClick={handleLogout}
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-slate-100"
                                title="Cerrar sesión"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Mobile Toggle */}
                    <button
                        className="md:hidden p-2 text-slate-600"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-white border-t border-slate-100 p-4 space-y-4 animate-in slide-in-from-top duration-300">
                    <Link to={user?.role === 'student' ? '/student' : '/librarian'} className="block px-4 py-2 text-slate-600 font-medium">Dashboard</Link>
                    {user?.role === 'student' && (
                        <Link to="/student" className="block px-4 py-2 text-slate-600 font-medium">Catálogo</Link>
                    )}
                    <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                        <button
                            onClick={() => {
                                setIsMenuOpen(false);
                                setIsProfileModalOpen(true);
                            }}
                            className="flex items-center gap-3 hover:bg-slate-50 p-2 rounded-lg transition-colors text-left"
                        >
                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                                <User className="text-slate-600 w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-700">{user?.profile?.nombre} {user?.profile?.apellidoPaterno}</p>
                                <p className="text-xs text-slate-400 uppercase">{user?.role === 'student' ? 'Estudiante' : 'Bibliotecario'}</p>
                            </div>
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 text-red-500 font-bold hover:bg-red-50 rounded-xl transition-all"
                        >
                            <LogOut size={20} />
                            Cerrar Sesión
                        </button>
                    </div>
                </div>
            )}

            {/* User Profile Modal */}
            <UserProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
            />
        </nav>
    );
};
