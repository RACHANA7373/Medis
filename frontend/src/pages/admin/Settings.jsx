import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { User, Mail, Lock, Stethoscope, Users, Calendar, Save, CheckCircle, AlertCircle } from 'lucide-react';

const AdminSettings = () => {
    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', newPassword: '', confirmPassword: '' });
    const [stats, setStats] = useState({ doctors: 0, patients: 0, appointments: 0 });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([
            api.get('/users/profile'),
            api.get('/doctors').catch(() => ({ data: [] })),
            api.get('/patients').catch(() => ({ data: [] })),
            api.get('/appointments').catch(() => ({ data: [] })),
        ]).then(([prof, docs, pats, apts]) => {
            const d = prof.data;
            setForm(f => ({ ...f, firstName: d.firstName || '', lastName: d.lastName || '', email: d.email || '' }));
            setStats({ doctors: docs.data.length, patients: pats.data.length, appointments: apts.data.length });
        }).catch(() => setError('Failed to load profile.')).finally(() => setLoading(false));
    }, []);

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault(); setError(''); setSuccess('');
        if (form.newPassword && form.newPassword !== form.confirmPassword) { setError('Passwords do not match.'); return; }
        setSaving(true);
        try {
            await api.put('/users/profile', { firstName: form.firstName, lastName: form.lastName, newPassword: form.newPassword || undefined });
            setSuccess('Profile updated successfully!');
            setForm(f => ({ ...f, newPassword: '', confirmPassword: '' }));
            setTimeout(() => setSuccess(''), 4000);
        } catch { setError('Failed to update profile.'); } finally { setSaving(false); }
    };

    if (loading) return <div className="animate-pulse max-w-2xl space-y-4">{[1, 2, 3].map(i => <div key={i} className="h-16 bg-slate-100 rounded-2xl" />)}</div>;

    const statCards = [
        { label: 'Total Doctors', value: stats.doctors, icon: Stethoscope, color: 'blue' },
        { label: 'Total Patients', value: stats.patients, icon: Users, color: 'emerald' },
        { label: 'Total Appointments', value: stats.appointments, icon: Calendar, color: 'purple' },
    ];
    const colorMap = { blue: 'bg-blue-50 text-blue-600', emerald: 'bg-emerald-50 text-emerald-600', purple: 'bg-purple-50 text-purple-600' };

    return (
        <div className="max-w-2xl space-y-6">
            {/* System Stats */}
            <div className="grid grid-cols-3 gap-4">
                {statCards.map(s => (
                    <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center">
                        <div className={`w-10 h-10 ${colorMap[s.color].split(' ')[0]} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                            <s.icon size={20} className={colorMap[s.color].split(' ')[1]} />
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{s.value}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Profile Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="bg-gradient-to-r from-violet-600 to-purple-600 p-8 text-white">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-2xl font-bold mb-4 border border-white/30">
                        {form.firstName?.[0]}{form.lastName?.[0]}
                    </div>
                    <h2 className="text-2xl font-bold">{form.firstName} {form.lastName}</h2>
                    <p className="text-violet-200 mt-1">Administrator Account Settings</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {success && <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-3 rounded-xl"><CheckCircle size={18} /> {success}</div>}
                    {error && <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl"><AlertCircle size={18} /> {error}</div>}

                    <div>
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2"><User size={16} /> Profile</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">First Name</label>
                                <input name="firstName" value={form.firstName} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Last Name</label>
                                <input name="lastName" value={form.lastName} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                            <div className="flex items-center px-4 py-3 border border-slate-100 rounded-xl bg-slate-50 text-slate-500 text-sm gap-2"><Mail size={16} /> {form.email}</div>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Lock size={16} /> Change Password</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">New Password</label>
                                <input type="password" name="newPassword" value={form.newPassword} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all" placeholder="Leave blank to keep current" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirm Password</label>
                                <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all" placeholder="Repeat new password" />
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={saving}
                        className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-violet-200 active:scale-[0.98] disabled:opacity-60">
                        <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminSettings;
