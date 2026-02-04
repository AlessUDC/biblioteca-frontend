import api from '../api/axios';

export interface Libro {
    codigoLibro: number;
    nombre: string;
    categorias: Array<{ categoriaId: number; nombre: string }>;
    editoriales: Array<{ editorialId: number; nombre: string }>;
    autores: Array<{ autor: { autorId: number; nombre: string; apellidoPaterno: string; apellidoMaterno: string } }>;
    ejemplares?: Array<{
        ejemplarId: number;
        ubicacion: string;
        estado: 'DISPONIBLE' | 'PRESTADO' | 'REPARACION' | 'PERDIDO' | 'NO_DISPONIBLE';
    }>;
}

export const bookService = {
    getAll: async () => {
        const response = await api.get<Libro[]>('/libro');
        return response.data;
    },
    getOne: async (id: number) => {
        const response = await api.get<Libro>(`/libro/${id}`);
        return response.data;
    },
    search: async (term: string) => {
        const response = await api.get<Libro[]>(`/libro?search=${term}`);
        return response.data;
    },
    update: async (id: number, data: any) => {
        const response = await api.put<Libro>(`/libro/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete(`/libro/${id}`);
        return response.data;
    },
    updateStock: async (id: number, quantity: number, location: string) => {
        const response = await api.patch(`/ejemplar/update-quantity/${id}`, { cantidad: quantity, ubicacion: location });
        return response.data;
    },
    getStockHistory: async (id: number) => {
        const response = await api.get<{
            historialId: number;
            fecha: string;
            tipoMovimiento: string;
            cantidadAnterior: number;
            cantidadNueva: number;
            usuario: string;
        }[]>(`/ejemplar/history/${id}`);
        return response.data;
    }
};
