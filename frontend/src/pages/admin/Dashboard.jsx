import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Stethoscope, Users, Calendar, BarChart3, AlertCircle, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        Promise.all([
            api.get('/doctors'),
            api.get('/patients').catch(() => ({ data: [] })),
            api.get('/appointments').catch(() => ({ data: [] }))
        ])
            .then(([docRes, patRes, aptRes]) => {
                setDoctors(docRes.data);
                setPatients(patRes.data);
                setAppointments(aptRes.data);
            })
            .catch(() => setError('Failed to load dashboard data.'))
            .finally(() => setLoading(false));
    }, []);

    const today = new Date().toDateString();
    const todayAppointments = appointments.filter(a =>
        a.appointmentDateTime && new Date(a.appointmentDateTime).toDateString() === today
    ).length;
    const pendingCount = appointments.filter(a => a.status === 'PENDING').length;
    const completedCount = appointments.filter(a => a.status === 'COMPLETED').length;

    const stats = [
        { label: 'Total Doctors', value: loading ? '—' : doctors.length, icon: Stethoscope, color: 'blue', bg: 'bg-blue-50', text: 'text-blue-600' },
        { label: 'Total Patients', value: loading ? '—' : patients.length, icon: Users, color: 'emerald', bg: 'bg-emerald-50', text: 'text-emerald-600' },
        { label: 'Appointments Today', value: loading ? '—' : todayAppointments, icon: Calendar, color: 'purple', bg: 'bg-purple-50', text: 'text-purple-600' },
        { label: 'Total Appointments', value: loading ? '—' : appointments.length, icon: BarChart3, color: 'orange', bg: 'bg-orange-50', text: 'text-orange-600' },
    ];

    const specializations = [...new Set(doctors.map(d => d.specialization).filter(Boolean))];

    return (
        <div>
            {error && (
                <div className="mb-6 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                        <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}>
                            <stat.icon size={24} className={stat.text} />
                        </div>
                        <p className="text-slate-500 text-sm font-medium mb-1">{stat.label}</p>
                        <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Appointment Status Breakdown */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h2 className="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2">
                        <span className="w-1.5 h-5 bg-blue-600 rounded-full"></span>
                        Appointment Status
                    </h2>
                    {loading ? (
                        <div className="animate-pulse space-y-3">
                            {[1, 2, 3].map(i => <div key={i} className="h-10 bg-slate-100 rounded-xl"></div>)}
                        </div>
                    ) : appointments.length === 0 ? (
                        <p className="text-slate-400 text-center py-8">No appointments yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {[
                                { label: 'Pending', count: pendingCount, color: 'bg-yellow-400' },
                                { label: 'Completed', count: completedCount, color: 'bg-green-500' },
                                { label: 'Cancelled', count: appointments.filter(a => a.status === 'CANCELLED').length, color: 'bg-red-400' },
                                { label: 'Confirmed', count: appointments.filter(a => a.status === 'CONFIRMED').length, color: 'bg-blue-500' },
                            ].map(item => (
                                <div key={item.label} className="flex items-center gap-4">
                                    <span className="text-sm font-medium text-slate-600 w-24">{item.label}</span>
                                    <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                        <div
                                            className={`${item.color} h-full rounded-full transition-all duration-700`}
                                            style={{ width: appointments.length ? `${(item.count / appointments.length) * 100}%` : '0%' }}
                                        ></div>
                                    </div>
                                    <span className="text-sm font-bold text-slate-700 w-8 text-right">{item.count}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Specialization Breakdown */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h2 className="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2">
                        <span className="w-1.5 h-5 bg-purple-600 rounded-full"></span>
                        Doctor Specializations
                    </h2>
                    {loading ? (
                        <div className="animate-pulse space-y-3">
                            {[1, 2, 3].map(i => <div key={i} className="h-10 bg-slate-100 rounded-xl"></div>)}
                        </div>
                    ) : specializations.length === 0 ? (
                        <p className="text-slate-400 text-center py-8">No doctors registered yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {specializations.map(spec => {
                                const count = doctors.filter(d => d.specialization === spec).length;
                                const pct = Math.round((count / doctors.length) * 100);
                                return (
                                    <div key={spec} className="flex items-center gap-4">
                                        <span className="text-sm font-medium text-slate-600 w-36 truncate">{spec}</span>
                                        <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                            <div className="bg-purple-500 h-full rounded-full transition-all duration-700" style={{ width: `${pct}%` }}></div>
                                        </div>
                                        <span className="text-sm font-bold text-slate-700 w-8 text-right">{count}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
