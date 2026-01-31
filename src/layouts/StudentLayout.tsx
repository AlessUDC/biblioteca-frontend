import { Outlet } from 'react-router-dom';

export const StudentLayout = () => {
    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <header className="bg-blue-600 text-white p-4 shadow-md">
                <div className="container mx-auto">
                    <h1 className="text-xl font-bold">Biblioteca UDC</h1>
                </div>
            </header>
            <main className="container mx-auto mt-4">
                <Outlet />
            </main>
        </div>
    )
}
