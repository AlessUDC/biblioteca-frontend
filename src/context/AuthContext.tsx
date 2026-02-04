import React, { createContext, useContext, useState } from 'react';

type UserRole = 'student' | 'librarian' | null;

interface StudentProfile {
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

interface LibrarianProfile {
    bibliotecarioId: number;
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
}

interface User {
    id: string;
    role: UserRole;
    profile: StudentProfile | LibrarianProfile;
}

interface AuthContextType {
    user: User | null;
    login: (id: string, role: UserRole, profile: StudentProfile | LibrarianProfile) => void;
    logout: () => void;
    isAuthenticated: boolean;
    getFullName: () => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(() => {
        const savedUser = localStorage.getItem('library_user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = (id: string, role: UserRole, profile: StudentProfile | LibrarianProfile) => {
        const newUser = { id, role, profile };
        setUser(newUser);
        localStorage.setItem('library_user', JSON.stringify(newUser));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('library_user');
    };

    const isAuthenticated = !!user;

    const getFullName = () => {
        if (!user) return '';
        const { nombre, apellidoPaterno, apellidoMaterno } = user.profile;
        return `${nombre} ${apellidoPaterno}${apellidoMaterno ? ' ' + apellidoMaterno : ''}`;
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated, getFullName }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
