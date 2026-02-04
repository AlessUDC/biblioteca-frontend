import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookPlus, Loader2, CheckCircle, AlertCircle, User, Building2, Tag, MapPin, Hash, Plus, Trash2, Search } from 'lucide-react';
import api from '../../api/axios';
import type { Libro } from '../../services/bookService';

interface Author {
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
}

interface NewBookModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    editData?: Libro | null;
}

export const NewBookModal: React.FC<NewBookModalProps> = ({ isOpen, onClose, onSuccess, editData }) => {
    const [formData, setFormData] = useState({
        nombre: '',
        editorial: '',
        ubicacion: '',
        cantidadEjemplares: 1,
    });
    const [autores, setAutores] = useState<Author[]>([{ nombre: '', apellidoPaterno: '', apellidoMaterno: '' }]);
    const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [editoriales, setEditoriales] = useState<any[]>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [catRes, editRes] = await Promise.all([
                    api.get('/categoria'),
                    api.get('/editorial')
                ]);
                setCategories(catRes.data);
                setEditoriales(editRes.data);
            } catch (err) {
                console.error("Error fetching data", err);
            }
        };

        if (isOpen) {
            fetchData();
            if (editData) {
                setFormData({
                    nombre: editData.nombre,
                    editorial: editData.editoriales[0]?.nombre || '',
                    ubicacion: editData.ejemplares?.[0]?.ubicacion || '',
                    cantidadEjemplares: editData.ejemplares?.length || 1,
                });
                setAutores(editData.autores.map(a => ({
                    nombre: a.autor.nombre,
                    apellidoPaterno: a.autor.apellidoPaterno,
                    apellidoMaterno: a.autor.apellidoMaterno
                })));
                setSelectedCategories(editData.categorias.map(c => c.categoriaId));
            } else {
                setFormData({
                    nombre: '',
                    editorial: '',
                    ubicacion: '',
                    cantidadEjemplares: 1,
                });
                setAutores([{ nombre: '', apellidoPaterno: '', apellidoMaterno: '' }]);
                setSelectedCategories([]);
            }
        }
    }, [isOpen, editData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'cantidadEjemplares' ? parseInt(value) || 0 : value
        }));
    };

    const handleAuthorChange = (index: number, field: keyof Author, value: string) => {
        const newAutores = [...autores];
        newAutores[index] = { ...newAutores[index], [field]: value };
        setAutores(newAutores);
    };

    const addAuthorRow = () => {
        setAutores([...autores, { nombre: '', apellidoPaterno: '', apellidoMaterno: '' }]);
    };

    const removeAuthorRow = (index: number) => {
        if (autores.length > 1) {
            setAutores(autores.filter((_, i) => i !== index));
        }
    };

    const toggleCategory = (id: number) => {
        setSelectedCategories(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // 1. Asegurar editorial existe o crearla
            let editorialId;
            const existingEditorial = editoriales.find(e => e.nombre.toLowerCase() === formData.editorial.toLowerCase());
            if (existingEditorial) {
                editorialId = existingEditorial.editorialId;
            } else {
                const newEdit = await api.post('/editorial', { nombre: formData.editorial });
                editorialId = newEdit.data.editorialId;
            }

            // 2. Asegurar autores existen o crearlos
            const autoresIds = await Promise.all(autores.map(async (aut) => {
                const existingAutoresRes = await api.get('/autor');
                const existing = existingAutoresRes.data.find((a: any) =>
                    a.nombre === aut.nombre &&
                    a.apellidoPaterno === aut.apellidoPaterno
                );

                if (existing) return existing.autorId;

                const newAut = await api.post('/autor', aut);
                return newAut.data.autorId;
            }));

            const payload = {
                nombre: formData.nombre,
                autoresIds,
                categoriasIds: selectedCategories,
                editorialesIds: [editorialId]
            };

            let bookId;
            if (editData) {
                await api.patch(`/libro/${editData.codigoLibro}`, payload);
                bookId = editData.codigoLibro;
            } else {
                const response = await api.post('/libro', payload);
                // Assuming response.data is the book object or contains codigoLibro
                bookId = response.data.codigoLibro;
            }

            // Handle Exemplares Creation (Only for new books)
            if (!editData && formData.cantidadEjemplares > 0 && bookId) {
                const ejemplarPromises = Array(formData.cantidadEjemplares).fill(null).map(() =>
                    api.post('/ejemplar', {
                        codigoLibro: bookId,
                        ubicacion: formData.ubicacion,
                        estado: 'DISPONIBLE'
                    })
                );
                await Promise.all(ejemplarPromises);
            }

            setSuccess(true);
            setTimeout(() => {
                if (onSuccess) onSuccess();
                onClose();
            }, 1500);
        } catch (err: any) {
            console.error("Error creating/editing book", err);
            setError(err.response?.data?.message || 'Ocurrió un error al procesar el libro');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            setSuccess(false);
            setError('');
            onClose();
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
                        onClick={handleClose}
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed inset-0 flex items-center justify-center pointer-events-none z-51 p-4"
                    >
                        <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl pointer-events-auto overflow-hidden flex flex-col max-h-[90vh]">
                            <div className="bg-linear-to-br from-amber-500 to-amber-600 p-6 flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-3 text-white">
                                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
                                        <BookPlus size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold">{editData ? 'Editar Libro' : 'Registrar Nuevo Libro'}</h2>
                                        <p className="text-amber-100 text-xs">Completa los campos para expandir la biblioteca</p>
                                    </div>
                                </div>
                                <button onClick={handleClose} className="p-2 hover:bg-white/20 rounded-full transition-colors text-white">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto">
                                {success ? (
                                    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-12 text-center">
                                        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
                                            <CheckCircle className="text-emerald-600" size={40} />
                                        </div>
                                        <h3 className="text-2xl font-bold text-slate-900">¡Libro {editData ? 'actualizado' : 'registrado'}!</h3>
                                        <p className="text-slate-500 mt-2">Los cambios se han guardado exitosamente.</p>
                                    </motion.div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {error && (
                                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl flex items-center gap-3">
                                                <AlertCircle className="text-red-500 shrink-0" size={20} />
                                                <p className="text-sm text-red-700 font-medium">{error}</p>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="md:col-span-2">
                                                <label className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                                    <Tag size={16} className="text-amber-600" />
                                                    Título del Libro *
                                                </label>
                                                <input
                                                    type="text"
                                                    name="nombre"
                                                    required
                                                    value={formData.nombre}
                                                    onChange={handleChange}
                                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                                                    placeholder="Ej: Cien años de soledad"
                                                />
                                            </div>

                                            <div className="md:col-span-2 space-y-4">
                                                <label className="text-sm font-bold text-slate-800 flex items-center justify-between">
                                                    <span className="flex items-center gap-2">
                                                        <User size={16} className="text-amber-600" />
                                                        Autores *
                                                    </span>
                                                    <button type="button" onClick={addAuthorRow} className="text-xs text-amber-600 hover:text-amber-700 flex items-center gap-1 font-bold">
                                                        <Plus size={14} /> Añadir otro autor
                                                    </button>
                                                </label>

                                                <div className="space-y-3">
                                                    {autores.map((aut, idx) => (
                                                        <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 relative group">
                                                            <div>
                                                                <input
                                                                    type="text"
                                                                    required
                                                                    placeholder="Nombre"
                                                                    value={aut.nombre}
                                                                    onChange={(e) => handleAuthorChange(idx, 'nombre', e.target.value)}
                                                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                                                                />
                                                            </div>
                                                            <div>
                                                                <input
                                                                    type="text"
                                                                    required
                                                                    placeholder="Ap. Paterno"
                                                                    value={aut.apellidoPaterno}
                                                                    onChange={(e) => handleAuthorChange(idx, 'apellidoPaterno', e.target.value)}
                                                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                                                                />
                                                            </div>
                                                            <div className="flex gap-2">
                                                                <input
                                                                    type="text"
                                                                    placeholder="Ap. Materno"
                                                                    value={aut.apellidoMaterno}
                                                                    onChange={(e) => handleAuthorChange(idx, 'apellidoMaterno', e.target.value)}
                                                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500 outline-none flex-1"
                                                                />
                                                                {autores.length > 1 && (
                                                                    <button type="button" onClick={() => removeAuthorRow(idx)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="md:col-span-2">
                                                <label className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                                    <Tag size={16} className="text-amber-600" />
                                                    Categorías *
                                                </label>
                                                <div className="space-y-3">
                                                    <div className="relative">
                                                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                                        <select
                                                            onChange={(e) => {
                                                                const val = parseInt(e.target.value);
                                                                if (val && !selectedCategories.includes(val)) {
                                                                    toggleCategory(val);
                                                                }
                                                                e.target.value = "";
                                                            }}
                                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                                                        >
                                                            <option value="">-- Seleccione categorías --</option>
                                                            {categories
                                                                .filter(cat => !selectedCategories.includes(cat.categoriaId))
                                                                .map(cat => (
                                                                    <option key={cat.categoriaId} value={cat.categoriaId}>
                                                                        {cat.nombre}
                                                                    </option>
                                                                ))
                                                            }
                                                        </select>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        {selectedCategories.map(catId => {
                                                            const cat = categories.find(c => c.categoriaId === catId);
                                                            return (
                                                                <div
                                                                    key={catId}
                                                                    className="px-3 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-bold flex items-center gap-2 animate-in zoom-in duration-200"
                                                                >
                                                                    {cat?.nombre}
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => toggleCategory(catId)}
                                                                        className="hover:text-amber-900 transition-colors"
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                </div>
                                                            );
                                                        })}
                                                        {selectedCategories.length === 0 && (
                                                            <div className="text-xs text-slate-400 italic py-2 px-1">
                                                                Ninguna categoría seleccionada
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                                    <Building2 size={16} className="text-amber-600" />
                                                    Editorial *
                                                </label>
                                                <input
                                                    type="text"
                                                    name="editorial"
                                                    required
                                                    value={formData.editorial}
                                                    onChange={handleChange}
                                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                                                    placeholder="Ej: Sudamericana"
                                                    list="editorial-list"
                                                />
                                                <datalist id="editorial-list">
                                                    {editoriales.map(e => <option key={e.editorialId} value={e.nombre} />)}
                                                </datalist>
                                            </div>

                                            <div>
                                                <label className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                                    <MapPin size={16} className="text-amber-600" />
                                                    Ubicación Inicial *
                                                </label>
                                                <input
                                                    type="text"
                                                    name="ubicacion"
                                                    required
                                                    value={formData.ubicacion}
                                                    onChange={handleChange}
                                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                                                    placeholder="Ej: Estante A-3"
                                                />
                                            </div>

                                            {!editData && (
                                                <div>
                                                    <label className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                                        <Hash size={16} className="text-amber-600" />
                                                        Ejemplares a Registrar *
                                                    </label>
                                                    <input
                                                        type="number"
                                                        name="cantidadEjemplares"
                                                        required
                                                        min="1"
                                                        max="50"
                                                        value={formData.cantidadEjemplares}
                                                        onChange={handleChange}
                                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        <div className="pt-4 shrink-0">
                                            <button type="submit" disabled={loading || selectedCategories.length === 0} className="w-full py-3 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-amber-200">
                                                {loading ? <><Loader2 className="animate-spin" size={20} />Procesando...</> : <><CheckCircle size={20} />{editData ? 'Guardar Cambios' : 'Registrar Libro'}</>}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
