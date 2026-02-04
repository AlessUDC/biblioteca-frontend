import api from '../api/axios';

export interface Estudiante {
    estudianteId: number;
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    tipoDocumento: string;
    numeroDocumento: string;
    activo: boolean;
    sanciones: number;
    escuela: {
        nombre: string;
        facultad: {
            nombre: string;
        };
    };
}

export const studentService = {
    getAll: async () => {
        const response = await api.get<Estudiante[]>('/estudiante');
        return response.data;
    },
    getOne: async (id: number) => {
        const response = await api.get<Estudiante>(`/estudiante/${id}`);
        return response.data;
    },
    findByDocument: async (type: string, number: string) => {
        const response = await api.get<Estudiante | null>(`/estudiante/buscar/${type}/${number}`);
        return response.data;
    },
    addSanction: async (id: number) => {
        const response = await api.patch(`/estudiante/${id}/sancionar`);
        return response.data;
    },
    removeSanction: async (id: number) => {
        const response = await api.patch(`/estudiante/${id}/quitar-sancion`);
        return response.data;
    }
};
