import api from '../api/axios';

export interface Prestamo {
    prestamoId: number;
    estudianteId: number;
    ejemplarId: number;
    fechaPrestamo: string;
    fechaLimite: string;
    fechaDevolucion: string | null;
    estadoPrestamo: 'ACTIVO' | 'DEVUELTO' | 'PERDIDO';
    estudiante: {
        estudianteId: number;
        nombre: string;
        apellidoPaterno: string;
        apellidoMaterno: string | null;
        numeroDocumento: string;
        codigo: string;
        escuela: {
            nombre: string;
        };
    };
    ejemplar: {
        ejemplarId: number;
        ubicacion: string;
        estado: string;
        libro: {
            nombre: string;
            codigoLibro: number;
        };
    };
}

export const loanService = {
    getAll: async () => {
        const response = await api.get<Prestamo[]>('/prestamo');
        return response.data;
    },
    getByStudentId: async (studentId: number) => {
        const response = await api.get<Prestamo[]>(`/prestamo/estudiante/${studentId}`);
        return response.data;
    },
    getOne: async (id: number) => {
        const response = await api.get<Prestamo>(`/prestamo/${id}`);
        return response.data;
    },
    create: async (data: { estudianteId: number; ejemplarId: number; bibliotecarioId: number; fechaLimite: string }) => {
        const response = await api.post<Prestamo>('/prestamo', data);
        return response.data;
    },
    return: async (id: number) => {
        const response = await api.put<Prestamo>(`/prestamo/${id}/devolver`);
        return response.data;
    },
    update: async (id: number, data: Partial<Prestamo>) => {
        const response = await api.patch<Prestamo>(`/prestamo/${id}`, data);
        return response.data;
    }
};
