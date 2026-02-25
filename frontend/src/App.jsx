import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import PrivateLayout from './layouts/PrivateLayout';

// Public Pages
import Landing from './pages/public/Landing';
import Login from './pages/public/Login';
import Register from './pages/public/Register';

// Patient Pages
import PatientDashboard from './pages/patient/Dashboard';
import Doctors from './pages/patient/Doctors';
import DoctorProfile from './pages/patient/DoctorProfile';
import BookAppointment from './pages/patient/BookAppointment';
import PatientAppointments from './pages/patient/Appointments';
import PatientPrescriptions from './pages/patient/Prescriptions';
import PatientProfile from './pages/patient/Profile';
import PatientSettings from './pages/patient/Settings';
import PatientSupport from './pages/patient/Support';

// Doctor Pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorAppointments from './pages/doctor/Appointments';
import WritePrescription from './pages/doctor/WritePrescription';
import DoctorPatients from './pages/doctor/Patients';
import DoctorProfilePage from './pages/doctor/Profile';
import DoctorSlots from './pages/doctor/Slots';
import DoctorSettings from './pages/doctor/Settings';
import DoctorSupport from './pages/doctor/Support';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageDoctors from './pages/admin/ManageDoctors';
import ManagePatients from './pages/admin/ManagePatients';
import Reports from './pages/admin/Reports';
import AdminSettings from './pages/admin/Settings';
import AdminSupport from './pages/admin/Support';

const AppRoutes = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
            </Route>

            {/* Patient Routes */}
            <Route element={<ProtectedRoute allowedRoles={['PATIENT']} />}>
                <Route element={<PrivateLayout />}>
                    <Route path="/patient/dashboard" element={<PatientDashboard />} />
                    <Route path="/patient/doctors" element={<Doctors />} />
                    <Route path="/patient/doctors/:id" element={<DoctorProfile />} />
                    <Route path="/patient/book/:doctorId" element={<BookAppointment />} />
                    <Route path="/patient/appointments" element={<PatientAppointments />} />
                    <Route path="/patient/prescriptions" element={<PatientPrescriptions />} />
                    <Route path="/patient/profile" element={<PatientProfile />} />
                    <Route path="/patient/settings" element={<PatientSettings />} />
                    <Route path="/patient/support" element={<PatientSupport />} />
                </Route>
            </Route>

            {/* Doctor Routes */}
            <Route element={<ProtectedRoute allowedRoles={['DOCTOR']} />}>
                <Route element={<PrivateLayout />}>
                    <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
                    <Route path="/doctor/appointments" element={<DoctorAppointments />} />
                    <Route path="/doctor/write-prescription" element={<WritePrescription />} />
                    <Route path="/doctor/patients" element={<DoctorPatients />} />
                    <Route path="/doctor/slots" element={<DoctorSlots />} />
                    <Route path="/doctor/profile" element={<DoctorProfilePage />} />
                    <Route path="/doctor/settings" element={<DoctorSettings />} />
                    <Route path="/doctor/support" element={<DoctorSupport />} />
                </Route>
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route element={<PrivateLayout />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/manage-doctors" element={<ManageDoctors />} />
                    <Route path="/admin/manage-patients" element={<ManagePatients />} />
                    <Route path="/admin/reports" element={<Reports />} />
                    <Route path="/admin/settings" element={<AdminSettings />} />
                    <Route path="/admin/support" element={<AdminSupport />} />
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

const App = () => {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
};

export default App;
