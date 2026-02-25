import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Calendar, Users, FilePlus, TrendingUp, Clock, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

const DoctorDashboard = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user?.userId) return;
        setLoading(true);
        api.get(`/appointments/doctor/${user.userId}`)
            .then(res => setAppointments(res.data))
            .catch(() => setError('Failed to load appointments.'))
            .finally(() => setLoading(false));
    }, [user?.userId]);

    const today = new Date().toDateString();
    const todayAppointments = appointments.filter(a =>
        new Date(a.appointmentDateTime).toDateString() === today
    );
    const totalPatients = new Set(appointments.map(a => a.patient?.id)).size;
    const pending = appointments.filter(a => a.status === 'PENDING').length;

    const formatTime = (dt) => {
        if (!dt) return 'N/A';
        return new Date(dt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-28 bg-slate-200 rounded-2xl"></div>)}
                </div>
                <div className="h-64 bg-slate-200 rounded-2xl"></div>
            </div>
        );
    }

    return (
        <div>
            {error && (
                <div className="mb-6 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl shadow-lg shadow-blue-200 text-white">
                    <Calendar size={28} className="mb-3 opacity-80" />
                    <p className="text-blue-100 text-sm font-medium">Today's Appointments</p>
                    <p className="text-3xl font-bold mt-1">{todayAppointments.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <Users size={28} className="mb-3 text-emerald-500" />
                    <p className="text-slate-500 text-sm font-medium">Total Patients</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{totalPatients}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <FilePlus size={28} className="mb-3 text-purple-500" />
                    <p className="text-slate-500 text-sm font-medium">Total Appointments</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{appointments.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <TrendingUp size={28} className="mb-3 text-orange-500" />
                    <p className="text-slate-500 text-sm font-medium">Pending</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{pending}</p>
                </div>
            </div>

            {/* Today's Schedule */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
                    Today's Schedule
                </h2>

                {todayAppointments.length === 0 ? (
                    <div className="text-center py-12">
                        <Calendar size={40} className="mx-auto text-slate-300 mb-3" />
                        <p className="text-slate-500 font-medium">No appointments scheduled for today.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {todayAppointments.map((apt) => (
                            <div key={apt.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:bg-blue-50/50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                                        {apt.patient?.firstName?.[0]}{apt.patient?.lastName?.[0]}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800">{apt.patient?.firstName} {apt.patient?.lastName}</h4>
                                        <p className="text-slate-500 text-sm flex items-center gap-1">
                                            <Clock size={12} /> {formatTime(apt.appointmentDateTime)} · {apt.symptoms || 'General Checkup'}
                                        </p>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${apt.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                                        apt.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-blue-100 text-blue-700'
                                    }`}>{apt.status}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorDashboard;
