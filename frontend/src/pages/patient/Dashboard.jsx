import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Calendar, FileText, Activity, ArrowRight, Clock, MapPin, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const PatientDashboard = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user?.userId) return;
        setLoading(true);
        setError(null);

        api.get(`/appointments/patient/${user.userId}`)
            .then(res => setAppointments(res.data))
            .catch(err => setError('Failed to load appointments.'))
            .finally(() => setLoading(false));
    }, [user?.userId]);

    const upcoming = appointments.filter(a => a.status === 'CONFIRMED' || a.status === 'PENDING');
    const completed = appointments.filter(a => a.status === 'COMPLETED');

    const formatDate = (dt) => {
        if (!dt) return 'N/A';
        return new Date(dt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    };

    if (loading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>)}
                </div>
                <div className="h-64 bg-slate-200 rounded-2xl"></div>
            </div>
        );
    }

    return (
        <div className="font-sans">
            {error && (
                <div className="mb-6 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl shadow-lg shadow-blue-200 text-white relative overflow-hidden group">
                    <div className="relative z-10">
                        <h3 className="text-blue-100 font-medium mb-1">Total Appointments</h3>
                        <p className="text-4xl font-bold mb-4">{appointments.length}</p>
                        <Link to="/patient/appointments" className="text-xs font-bold uppercase tracking-wider bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition inline-flex items-center gap-1">
                            View All <ArrowRight size={12} />
                        </Link>
                    </div>
                    <Calendar className="absolute right-4 bottom-4 text-blue-400/30 group-hover:scale-110 transition-transform duration-500" size={80} />
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-slate-500 font-medium mb-1">Upcoming</h3>
                            <p className="text-3xl font-bold text-slate-800">{upcoming.length}</p>
                        </div>
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl group-hover:bg-emerald-100 transition-colors">
                            <Clock size={24} />
                        </div>
                    </div>
                    <Link to="/patient/appointments" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                        View Schedule <ArrowRight size={14} />
                    </Link>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-slate-500 font-medium mb-1">Completed</h3>
                            <p className="text-3xl font-bold text-slate-800">{completed.length}</p>
                        </div>
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-xl group-hover:bg-purple-100 transition-colors">
                            <Activity size={24} />
                        </div>
                    </div>
                    <p className="text-sm text-slate-400">Past consultations</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Upcoming Appointments */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-center px-1">
                        <h3 className="text-xl font-bold text-slate-800">Upcoming Appointments</h3>
                        <Link to="/patient/appointments" className="text-blue-600 text-sm font-semibold hover:underline">View All</Link>
                    </div>

                    {upcoming.length === 0 ? (
                        <div className="bg-white rounded-2xl shadow-sm border border-dashed border-slate-200 p-12 text-center">
                            <Calendar size={40} className="mx-auto text-slate-300 mb-4" />
                            <h4 className="font-bold text-slate-700 mb-1">No upcoming appointments</h4>
                            <p className="text-slate-400 text-sm mb-6">Book your first appointment with a specialist.</p>
                            <Link to="/patient/doctors" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-lg shadow-blue-500/20">
                                Find a Doctor <ArrowRight size={16} />
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {upcoming.slice(0, 3).map(apt => (
                                <div key={apt.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col md:flex-row gap-4 items-start md:items-center hover:shadow-md transition-all">
                                    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 font-bold text-xl flex-shrink-0">
                                        {apt.doctorFirstName?.[0]}{apt.doctorLastName?.[0]}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-slate-800">Dr. {apt.doctorFirstName} {apt.doctorLastName}</h4>
                                        <p className="text-blue-600 text-sm font-medium">{apt.doctorSpecialization}</p>
                                        <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                                            <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(apt.appointmentDateTime)}</span>
                                            <span className="flex items-center gap-1"><MapPin size={12} /> {apt.doctorHospitalName}</span>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase ${apt.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                        }`}>{apt.status}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-b from-indigo-500 to-purple-600 rounded-3xl p-6 text-white text-center">
                        <h3 className="text-xl font-bold mb-2">Need a Doctor?</h3>
                        <p className="text-indigo-100 text-sm mb-6">Book an appointment with the best specialists near you.</p>
                        <Link to="/patient/doctors" className="block w-full bg-white text-indigo-600 py-3 rounded-xl font-bold text-sm hover:bg-indigo-50 transition shadow-lg">
                            Find Doctor
                        </Link>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <h3 className="font-bold text-slate-800 mb-4">Welcome, {user?.firstName || user?.email?.split('@')[0]}!</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            Your health dashboard is ready. Book appointments, view prescriptions, and manage your health records all in one place.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDashboard;
