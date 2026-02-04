import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Building2, GraduationCap, AlertCircle, CheckCircle, Clock, ShieldCheck, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface UserProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose }) => {
    const { user, getFullName } = useAuth();

    if (!user) return null;

    const isStudent = user.role === 'student';
    const profile = user.profile;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="min-h-dvh fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-60"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="min-h-dvh fixed inset-0 z-70 flex items-center justify-center p-4 pointer-events-none"
                    >
                        <div className="bg-white overflow-y-auto  rounded-[2.5rem] shadow-2xl max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto">
                            {/* Header */}
                            <div className={`${isStudent ? 'bg-linear-to-br from-primary-600 to-primary-700' : 'bg-linear-to-br from-violet-600 to-violet-700'} p-10 text-white relative overflow-hidden shrink-0`}>
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
                                <button
                                    onClick={onClose}
                                    className="absolute top-6 right-6 p-2 hover:bg-white/20 rounded-2xl transition-all z-10 hover:rotate-90"
                                >
                                    <X size={24} />
                                </button>
                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center mb-4 backdrop-blur-md border border-white/20 shadow-xl">
                                        <User size={48} />
                                    </div>
                                    <h2 className="text-2xl font-black mb-1 tracking-tight">{getFullName()}</h2>
                                    <div className={`px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest ${isStudent ? 'bg-white/20 text-primary-50' : 'bg-white/20 text-violet-50'}`}>
                                        {isStudent ? 'Estudiante' : 'Bibliotecario'}
                                    </div>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-10 overflow-y-auto flex-1 bg-slate-50/50">
                                {isStudent ? (
                                    <div className="space-y-8">
                                        {/* Academic Info */}
                                        <div className="space-y-4">
                                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Información Académica</h3>
                                            <div className="grid grid-cols-1 gap-3">
                                                <div className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                                                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600">
                                                        <GraduationCap size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Escuela</p>
                                                        <p className="text-sm font-bold text-slate-900">{'escuela' in profile ? profile.escuela.nombre : 'General'}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                                                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600">
                                                        <Building2 size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Facultad</p>
                                                        <p className="text-sm font-bold text-slate-900">
                                                            {'escuela' in profile ? String(profile.escuela.facultad.nombre) : ('facultad' in profile ? String(profile.facultad) : 'N/A')}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Document Info */}
                                        <div className="space-y-4">
                                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Identificación</h3>
                                            <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center animate-pulse-slow">
                                                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 mr-4">
                                                    <ShieldCheck size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                                        {'tipoDocumento' in profile ? String(profile.tipoDocumento) : 'Documento'}
                                                    </p>
                                                    <p className="text-base font-bold text-slate-900 tracking-tight">{'numeroDocumento' in profile ? String(profile.numeroDocumento) : 'N/A'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Status Info */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100 text-center">
                                                <div className={`w-12 h-12 ${'activo' in profile && profile.activo ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'} rounded-2xl flex items-center justify-center mx-auto mb-3`}>
                                                    {'activo' in profile && profile.activo ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
                                                </div>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Estado</p>
                                                <p className={`text-sm font-black ${'activo' in profile && profile.activo ? 'text-emerald-600' : 'text-red-600'}`}>
                                                    {'activo' in profile && profile.activo ? 'ACTIVO' : 'INACTIVO'}
                                                </p>
                                            </div>
                                            <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100 text-center">
                                                <div className={`w-12 h-12 ${'sanciones' in profile && profile.sanciones > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'} rounded-2xl flex items-center justify-center mx-auto mb-3`}>
                                                    <AlertCircle size={24} />
                                                </div>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Sanciones</p>
                                                <p className={`text-sm font-black ${'sanciones' in profile && profile.sanciones > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                    {'sanciones' in profile ? profile.sanciones : 0}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-8">
                                        <div className="space-y-4">
                                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Perfil Profesional</h3>
                                            <div className="grid grid-cols-1 gap-3">
                                                <div className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                                                    <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center text-violet-600">
                                                        <Briefcase size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cargo</p>
                                                        <p className="text-sm font-bold text-slate-900">Bibliotecario Oficial</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                                                    <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center text-violet-600">
                                                        <Clock size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sistema</p>
                                                        <p className="text-sm font-bold text-slate-900">Acceso Full-Time</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-violet-600 p-6 rounded-3xl text-white relative overflow-hidden shadow-lg shadow-violet-200">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
                                            <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">ID Bibliotecario</p>
                                            <p className="text-2xl font-black">{user.id}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
