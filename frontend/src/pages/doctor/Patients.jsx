import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Search, AlertCircle, Users } from 'lucide-react';

const DoctorPatients = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!user?.userId) return;
        setLoading(true);
        api.get(`/appointments/doctor/${user.userId}`)
            .then(res => setAppointments(res.data))
            .catch(() => setError('Failed to load patient data.'))
            .finally(() => setLoading(false));
    }, [user?.userId]);

    // Deduplicate patients from appointments
    const patientsMap = {};
    appointments.forEach(apt => {
        if (apt.patientId && !patientsMap[apt.patientId]) {
            patientsMap[apt.patientId] = {
                id: apt.patientId,
                firstName: apt.patientFirstName,
                lastName: apt.patientLastName,
                email: apt.patientEmail,
                lastVisit: apt.appointmentDateTime,
                condition: apt.symptoms || 'General Checkup'
            };
        }
    });
    const patients = Object.values(patientsMap).filter(p =>
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase())
    );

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
                </div>
            )}

            <div className="flex justify-between items-center mb-6">
                <div className="relative">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search patients..."
                        className="pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 w-72 bg-white text-sm font-medium"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {patients.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-dashed border-slate-200 p-16 text-center">
                    <Users size={48} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-lg font-bold text-slate-700 mb-2">No patients found</h3>
                    <p className="text-slate-400 text-sm">Patients who book appointments with you will appear here.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Patient Name</th>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Email</th>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Last Visit</th>
                                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Condition</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {patients.map(p => (
                                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                                                {p.firstName?.[0]}{p.lastName?.[0]}
                                            </div>
                                            <span className="font-bold text-slate-800">{p.firstName} {p.lastName}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 text-sm">{p.email}</td>
                                    <td className="px-6 py-4 text-slate-500 text-sm">
                                        {p.lastVisit ? new Date(p.lastVisit).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 text-sm">{p.condition}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default DoctorPatients;
