import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { studentService } from '../../services/studentService';
import { librarianService } from '../../services/librarianService';
import { StudentRegistrationModal } from '../../components/modals/StudentRegistrationModal';
import { LibrarianRegistrationModal } from '../../components/modals/LibrarianRegistrationModal';
import { BookOpen, User, Lock, ArrowRight, AlertCircle, Loader2, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const LoginPage = () => {
    const [id, setId] = useState('');
    const [role, setRole] = useState<'student' | 'librarian'>('student');
    const [documentType, setDocumentType] = useState('DNI');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showStudentRegistration, setShowStudentRegistration] = useState(false);
    const [showLibrarianRegistration, setShowLibrarianRegistration] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (role === 'student') {
                const student = await studentService.findByDocument(documentType, id);
                if (!student) {
                    setError('No se encontró ningún estudiante con ese documento.');
                    setLoading(false);
                    return;
                }
                // Validate document type matches
                if (student.tipoDocumento !== documentType) {
                    setError(`El tipo de documento no coincide. Este estudiante está registrado con ${student.tipoDocumento}.`);
                    setLoading(false);
                    return;
                }
                login(id, role, student);
                navigate('/student');
            } else {
                const librarianId = parseInt(id);
                if (isNaN(librarianId)) {
                    setError('ID de bibliotecario inválido.');
                    setLoading(false);
                    return;
                }
                const librarian = await librarianService.getOne(librarianId);
                if (!librarian) {
                    setError('No se encontró ningún bibliotecario con ese ID.');
                    setLoading(false);
                    return;
                }
                login(id, role, librarian);
                navigate('/librarian');
            }
        } catch (error) {
            console.error('Login error:', error);
            setError('Error al verificar las credenciales. Intenta de nuevo.');
            setLoading(false);
        }
    };

    const handleRegistrationSuccess = (userData: { numeroDocumento?: string; correo?: string; tipo: 'student' | 'librarian' }) => {
        setRole(userData.tipo);
        if (userData.numeroDocumento) {
            setId(userData.numeroDocumento);
        } else if (userData.correo) {
            // For librarians, we'd need to handle differently
            // For now, just close the modal
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary-100 rounded-full blur-3xl opacity-50" />
            <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-emerald-50 rounded-full blur-3xl opacity-50" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <div className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/20">
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-primary-200">
                            <BookOpen className="text-white w-8 h-8" />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900">Biblioteca UDC</h1>
                        <p className="text-slate-500 mt-2">Accede a tu cuenta</p>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3"
                            >
                                <AlertCircle className="text-red-600 w-5 h-5 shrink-0 mt-0.5" />
                                <p className="text-sm text-red-700 font-medium">{error}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 ml-1">Rol de Usuario</label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setRole('student')}
                                    className={`py-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${role === 'student'
                                        ? 'border-primary-600 bg-primary-50 text-primary-600 font-semibold'
                                        : 'border-slate-100 text-slate-500 hover:border-slate-200'
                                        }`}
                                >
                                    <User size={18} /> Estudiante
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole('librarian')}
                                    className={`py-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${role === 'librarian'
                                        ? 'border-primary-600 bg-primary-50 text-primary-600 font-semibold'
                                        : 'border-slate-100 text-slate-500 hover:border-slate-200'
                                        }`}
                                >
                                    <Lock size={18} /> Bibliotecario
                                </button>
                            </div>
                        </div>

                        {role === 'student' && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700 ml-1">Tipo de Documento</label>
                                <select
                                    value={documentType}
                                    onChange={(e) => setDocumentType(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                                    disabled={loading}
                                >
                                    <option value="DNI">DNI</option>
                                    <option value="PASAPORTE">Pasaporte</option>
                                    <option value="CARNET_EXTRANJERIA">Carnet de Extranjería</option>
                                </select>
                            </div>
                        )}

                        <div className="relative">
                            <label className="text-sm font-medium text-slate-700 ml-1 mb-2 block">
                                {role === 'student' ? `Número de ${documentType}` : 'ID de Bibliotecario'}
                            </label>
                            <input
                                type="text"
                                required
                                value={id}
                                onChange={(e) => setId(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                placeholder={role === 'student' ? 'Ej: 60748729' : 'Ej: 1'}
                                disabled={loading}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-primary-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-700 shadow-lg shadow-primary-100 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" size={20} />
                                    Verificando...
                                </>
                            ) : (
                                <>
                                    Ingresar <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 space-y-3">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-slate-500">¿No tienes cuenta?</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setShowStudentRegistration(true)}
                                className="py-3 px-4 bg-blue-50 text-blue-600 rounded-xl font-semibold hover:bg-blue-100 transition-all flex items-center justify-center gap-2 text-sm"
                            >
                                <UserPlus size={16} />
                                Estudiante
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowLibrarianRegistration(true)}
                                className="py-3 px-4 bg-violet-50 text-violet-600 rounded-xl font-semibold hover:bg-violet-100 transition-all flex items-center justify-center gap-2 text-sm"
                            >
                                <UserPlus size={16} />
                                Bibliotecario
                            </button>
                        </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                        <p className="text-slate-400 text-sm">¿Tienes problemas para acceder? Contacta a soporte.</p>
                    </div>
                </div>
            </motion.div>

            {/* Registration Modals */}
            <StudentRegistrationModal
                isOpen={showStudentRegistration}
                onClose={() => setShowStudentRegistration(false)}
                onSuccess={handleRegistrationSuccess}
            />
            <LibrarianRegistrationModal
                isOpen={showLibrarianRegistration}
                onClose={() => setShowLibrarianRegistration(false)}
                onSuccess={handleRegistrationSuccess}
            />
        </div>
    );
};
