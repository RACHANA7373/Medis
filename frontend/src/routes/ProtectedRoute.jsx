import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect authorized user to their dashboard if trying to access unauthorized route
        const dashboardMap = {
            'PATIENT': '/patient/dashboard',
            'DOCTOR': '/doctor/dashboard',
            'ADMIN': '/admin/dashboard'
        };
        return <Navigate to={dashboardMap[user.role] || '/'} replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
