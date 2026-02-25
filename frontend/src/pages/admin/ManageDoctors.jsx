import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Trash2, Edit2, AlertCircle, Stethoscope } from 'lucide-react';

const ManageDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDoctors = () => {
        setLoading(true);
        api.get('/doctors')
            .then(res => setDoctors(res.data))
            .catch(() => setError('Failed to load doctors.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    if (loading) {
        return (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm animate-pulse h-64"></div>
        );
    }

    return (
        <div>
            {error && (
                <div className="mb-6 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                    <button onClick={fetchDoctors} className="ml-auto text-sm font-bold underline">Retry</button>
                </div>
            )}

            {doctors.length === 0 && !error ? (
                <div className="bg-white rounded-2xl shadow-sm border border-dashed border-slate-200 p-16 text-center">
                    <Stethoscope size={48} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-lg font-bold text-slate-700 mb-2">No doctors registered</h3>
                    <p className="text-slate-400 text-sm">Doctors registered in the system will appear here.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Doctor Name</th>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Specialization</th>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Hospital</th>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Fee</th>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {doctors.map(doctor => (
                                <tr key={doctor.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                                                {doctor.firstName?.[0]}{doctor.lastName?.[0]}
                                            </div>
                                            <span className="font-bold text-slate-800">Dr. {doctor.firstName} {doctor.lastName}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">{doctor.specialization || '—'}</span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 text-sm">{doctor.hospitalName || '—'}</td>
                                    <td className="px-6 py-4 text-slate-600 text-sm font-medium">
                                        {doctor.consultationFee ? `$${doctor.consultationFee}` : '—'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${doctor.isAvailable ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                            {doctor.isAvailable ? 'Available' : 'Unavailable'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition">
                                                <Edit2 size={16} />
                                            </button>
                                            <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ManageDoctors;
