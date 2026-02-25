import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Calendar, Clock, AlertCircle, Video, Building2, ChevronDown } from 'lucide-react';

const STATUS_STYLES = {
    PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
    COMPLETED: 'bg-green-50 text-green-700 border-green-200',
    CANCELLED: 'bg-red-50 text-red-700 border-red-200'
};

const PRIORITY_STYLES = {
    HIGH: 'bg-red-100 text-red-700',
    MEDIUM: 'bg-orange-100 text-orange-700',
    NORMAL: 'bg-slate-100 text-slate-600'
};

const DoctorAppointments = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('ALL');
    const [sortBy, setSortBy] = useState('DATE');
    const [actionLoading, setActionLoading] = useState(null);

    const fetchAppointments = () => {
        if (!user?.userId) return;
        setLoading(true);
        setError(null);
        api.get(`/appointments/doctor/${user.userId}`)
            .then(res => setAppointments(res.data))
            .catch(() => setError('Failed to load appointments.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchAppointments(); }, [user?.userId]);

    const updateStatus = async (id, status) => {
        setActionLoading(id + status);
        try {
            await api.put(`/appointments/${id}/status?status=${status}`);
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
        } catch {
            alert('Failed to update status.');
        } finally {
            setActionLoading(null);
        }
    };

    let filtered = filter === 'ALL' ? appointments : appointments.filter(a => a.status === filter);

    // Sort
    if (sortBy === 'PRIORITY') {
        const order = { HIGH: 0, MEDIUM: 1, NORMAL: 2 };
        filtered = [...filtered].sort((a, b) => (order[a.priority] ?? 3) - (order[b.priority] ?? 3));
    } else {
        filtered = [...filtered].sort((a, b) => new Date(a.appointmentDateTime) - new Date(b.appointmentDateTime));
    }

    const tabs = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

    if (loading) {
        return (
            <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>)}
            </div>
        );
    }

    return (
        <div>
            {error && (
                <div className="mb-5 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                    <button onClick={fetchAppointments} className="ml-auto text-sm font-bold underline">Retry</button>
                </div>
            )}

            <div className="flex flex-col md:flex-row gap-4 mb-6">
                {/* Filter Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1 flex-1">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setFilter(tab)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${filter === tab
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                                : 'bg-white text-slate-500 border border-slate-200 hover:border-blue-300'
                                }`}
                        >
                            {tab} {tab !== 'ALL' && `(${appointments.filter(a => a.status === tab).length})`}
                        </button>
                    ))}
                </div>

                {/* Sort */}
                <div className="relative flex-shrink-0">
                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value)}
                        className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2 pr-8 text-sm font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                    >
                        <option value="DATE">Sort by Date</option>
                        <option value="PRIORITY">Sort by Priority</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-dashed border-slate-200 p-16 text-center">
                    <Calendar size={40} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-lg font-bold text-slate-700 mb-2">No appointments found</h3>
                    <p className="text-slate-400 text-sm">
                        {appointments.length === 0 ? 'No appointments scheduled yet.' : `No ${filter.toLowerCase()} appointments.`}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filtered.map(apt => (
                        <div key={apt.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                                        <h3 className="font-bold text-slate-800">
                                            {apt.patientFirstName} {apt.patientLastName}
                                        </h3>
                                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${STATUS_STYLES[apt.status] || ''}`}>
                                            {apt.status}
                                        </span>
                                        {apt.priority && (
                                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${PRIORITY_STYLES[apt.priority]}`}>
                                                {apt.priority}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-slate-500 text-sm mb-1">{apt.patientEmail}</p>
                                    <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                                        <span className="flex items-center gap-1.5">
                                            <Calendar size={14} />
                                            {apt.appointmentDateTime ? new Date(apt.appointmentDateTime).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Clock size={14} />
                                            {apt.appointmentDateTime ? new Date(apt.appointmentDateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '—'}
                                        </span>
                                        {apt.consultationType && (
                                            <span className="flex items-center gap-1.5">
                                                {apt.consultationType === 'VIDEO' ? <Video size={14} /> : <Building2 size={14} />}
                                                {apt.consultationType === 'VIDEO' ? 'Video' : 'In-Clinic'}
                                            </span>
                                        )}
                                    </div>
                                    {apt.symptoms && (
                                        <p className="text-slate-400 text-xs mt-2 italic">Symptoms: "{apt.symptoms}"</p>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2 flex-shrink-0 flex-wrap">
                                    {apt.status === 'PENDING' && (
                                        <button
                                            onClick={() => updateStatus(apt.id, 'CONFIRMED')}
                                            disabled={actionLoading === apt.id + 'CONFIRMED'}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition disabled:opacity-50"
                                        >
                                            Confirm
                                        </button>
                                    )}
                                    {apt.status === 'CONFIRMED' && (
                                        <button
                                            onClick={() => updateStatus(apt.id, 'COMPLETED')}
                                            disabled={actionLoading === apt.id + 'COMPLETED'}
                                            className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-bold hover:bg-green-700 transition disabled:opacity-50"
                                        >
                                            Mark Done
                                        </button>
                                    )}
                                    {(apt.status === 'PENDING' || apt.status === 'CONFIRMED') && (
                                        <button
                                            onClick={() => updateStatus(apt.id, 'CANCELLED')}
                                            disabled={actionLoading === apt.id + 'CANCELLED'}
                                            className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-bold hover:bg-red-100 transition disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DoctorAppointments;
