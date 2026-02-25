import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect based on role if unauthorized
        if (user.role === 'PATIENT') return <Navigate to="/patient/dashboard" replace />;
        if (user.role === 'DOCTOR') return <Navigate to="/doctor/dashboard" replace />;
        if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
        return <Navigate to="/" replace />;
    }

    return (
        <div className="flex h-screen bg-gray-50">
            <Sidebar boundary={{}} />
            <div className="flex-1 ml-20 transition-all duration-300 overflow-y-auto w-full p-8 md:p-12">
                <Outlet />
            </div>
        </div>
    );
};

export default ProtectedRoute;
