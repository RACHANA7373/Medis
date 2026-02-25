import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { BarChart3, Users, Stethoscope, Calendar, AlertCircle } from 'lucide-react';

const Reports = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.get('/doctors')
            .then(res => setDoctors(res.data))
            .catch(() => setError('Failed to load report data.'))
            .finally(() => setLoading(false));
    }, []);

    const available = doctors.filter(d => d.isAvailable).length;
    const specializations = [...new Set(doctors.map(d => d.specialization).filter(Boolean))];

    return (
        <div>
            {error && (
                <div className="mb-6 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <Stethoscope size={28} className="mb-3 text-blue-500" />
                    <p className="text-slate-500 text-sm font-medium">Total Doctors</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{loading ? '—' : doctors.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <Users size={28} className="mb-3 text-green-500" />
                    <p className="text-slate-500 text-sm font-medium">Available Doctors</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{loading ? '—' : available}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <BarChart3 size={28} className="mb-3 text-purple-500" />
                    <p className="text-slate-500 text-sm font-medium">Specializations</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{loading ? '—' : specializations.length}</p>
                </div>
            </div>

            {/* Specialization Breakdown */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
                    Specialization Breakdown
                </h2>
                {loading ? (
                    <div className="animate-pulse space-y-3">
                        {[1, 2, 3].map(i => <div key={i} className="h-10 bg-slate-100 rounded-xl"></div>)}
                    </div>
                ) : specializations.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">No data available yet.</div>
                ) : (
                    <div className="space-y-3">
                        {specializations.map(spec => {
                            const count = doctors.filter(d => d.specialization === spec).length;
                            const pct = Math.round((count / doctors.length) * 100);
                            return (
                                <div key={spec} className="flex items-center gap-4">
                                    <span className="text-sm font-medium text-slate-700 w-40 flex-shrink-0">{spec}</span>
                                    <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                        <div className="bg-blue-500 h-full rounded-full transition-all duration-700" style={{ width: `${pct}%` }}></div>
                                    </div>
                                    <span className="text-sm font-bold text-slate-600 w-8 text-right">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reports;
