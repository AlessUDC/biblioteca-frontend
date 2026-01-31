import { Outlet } from 'react-router-dom';

export const LibrarianLayout = () => {
    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <header className="bg-emerald-700 text-white p-4 shadow-md flex justify-between items-center">
                <h1 className="text-xl font-bold">Gestión Bibliotecaria</h1>
                <div className="text-sm">Admin</div>
            </header>
            <main className="container mx-auto mt-4 p-4">
                <Outlet />
            </main>
        </div>
    )
}
