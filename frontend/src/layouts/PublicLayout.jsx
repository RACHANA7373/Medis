import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Heart } from 'lucide-react';

const PublicLayout = () => {
    return (
        <div className="min-h-screen bg-white flex flex-col">
            <nav className="border-b sticky top-0 bg-white z-40">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center text-blue-600 font-bold text-2xl">
                        <Heart className="mr-2 fill-current" /> MediCarePlus
                    </Link>
                    <div className="space-x-4">
                        <Link to="/login" className="text-gray-600 hover:text-blue-600 font-medium px-4 py-2 rounded-md hover:bg-gray-50 transition">Login</Link>
                        <Link to="/register" className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition shadow-sm">Get Started</Link>
                    </div>
                </div>
            </nav>
            <main className="flex-1">
                <Outlet />
            </main>
            <footer className="bg-gray-900 text-white py-12 border-t text-center">
                <div className="container mx-auto px-6">
                    <p className="text-gray-400">&copy; 2026 MediCarePlus. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default PublicLayout;
