import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Users, AlertCircle, Search, Mail, Phone } from 'lucide-react';

const ManagePatients = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        api.get('/patients')
            .then(res => setPatients(res.data))
            .catch(() => setError('Failed to load patients.'))
            .finally(() => setLoading(false));
    }, []);

    const filtered = patients.filter(p =>
        `${p.firstName} ${p.lastName} ${p.email}`.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="animate-pulse space-y-3">
                <div className="h-12 bg-slate-200 rounded-xl"></div>
                {[1, 2, 3, 4].map(i => <div key={i} className="h-16 bg-slate-200 rounded-xl"></div>)}
            </div>
        );
    }

    return (
        <div>
            {error && (
                <div className="mb-5 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            {/* Search */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-6 flex items-center gap-3">
                <Search size={20} className="text-slate-400" />
                <input
                    type="text"
                    placeholder="Search patients by name or email..."
                    className="flex-1 bg-transparent focus:outline-none text-slate-700 font-medium"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <span className="text-sm text-slate-400 font-medium">{filtered.length} patients</span>
            </div>

            {filtered.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-dashed border-slate-200 p-16 text-center">
                    <Users size={40} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-lg font-bold text-slate-700 mb-2">No patients found</h3>
                    <p className="text-slate-400 text-sm">
                        {patients.length === 0 ? 'No patients are registered yet.' : 'No patients match your search.'}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50">
                                <th className="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Patient</th>
                                <th className="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Contact</th>
                                <th className="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Blood Group</th>
                                <th className="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">DOB</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filtered.map(patient => (
                                <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                                                {patient.firstName?.[0]}{patient.lastName?.[0]}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800 text-sm">{patient.firstName} {patient.lastName}</p>
                                                <p className="text-slate-400 text-xs">ID: {patient.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm text-slate-600 flex items-center gap-1.5">
                                            <Mail size={13} className="text-slate-400" /> {patient.email}
                                        </p>
                                        {patient.contactNumber && (
                                            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                                                <Phone size={12} /> {patient.contactNumber}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {patient.bloodGroup ? (
                                            <span className="bg-red-50 text-red-700 border border-red-100 text-xs font-bold px-2.5 py-1 rounded-full">
                                                {patient.bloodGroup}
                                            </span>
                                        ) : <span className="text-slate-300">—</span>}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500">
                                        {patient.dateOfBirth || '—'}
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

export default ManagePatients;
