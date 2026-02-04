import api from '../api/axios';

export interface Bibliotecario {
    bibliotecarioId: number;
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
}

export const librarianService = {
    getAll: async () => {
        const response = await api.get<Bibliotecario[]>('/bibliotecario');
        return response.data;
    },
    getOne: async (id: number) => {
        const response = await api.get<Bibliotecario>(`/bibliotecario/${id}`);
        return response.data;
    }
};
