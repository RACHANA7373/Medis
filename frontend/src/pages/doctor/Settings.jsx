import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { User, Mail, Lock, Stethoscope, Building2, Save, CheckCircle2, AlertCircle } from 'lucide-react';

const DoctorSettings = () => {
    const [form, setForm] = useState({
        firstName: '', lastName: '', email: '', newPassword: '', confirmPassword: '',
        consultationFee: '', hospitalName: '', qualification: '', experience: '',
        specialization: '', isAvailable: true,
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/users/profile').then(res => {
            const d = res.data;
            setForm(f => ({
                ...f,
                firstName: d.firstName || '', lastName: d.lastName || '',
                email: d.email || '',
                consultationFee: d.consultationFee || '',
                hospitalName: d.hospitalName || '', qualification: d.qualification || '',
                experience: d.experience || '', specialization: d.specialization || '',
                isAvailable: d.isAvailable !== undefined ? d.isAvailable : true,
            }));
        }).catch(() => setError('Failed to load profile.')).finally(() => setLoading(false));
    }, []);

    const handleChange = e => {
        const { name, value, type, checked } = e.target;
        setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setError(''); setSuccess('');
        if (form.newPassword && form.newPassword !== form.confirmPassword) {
            setError('Passwords do not match.'); return;
        }
        setSaving(true);
        try {
            await api.put('/users/profile', {
                firstName: form.firstName, lastName: form.lastName,
                newPassword: form.newPassword || undefined,
                consultationFee: form.consultationFee ? parseFloat(form.consultationFee) : undefined,
                hospitalName: form.hospitalName, qualification: form.qualification,
                experience: form.experience, specialization: form.specialization,
                isAvailable: form.isAvailable,
            });
            setSuccess('Profile updated successfully!');
            setForm(f => ({ ...f, newPassword: '', confirmPassword: '' }));
            setTimeout(() => setSuccess(''), 4000);
        } catch { setError('Failed to update profile. Please try again.'); }
        finally { setSaving(false); }
    };

    if (loading) return (
        <div className="animate-pulse max-w-2xl space-y-4">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-16 bg-slate-100 rounded-2xl" />)}
        </div>
    );

    return (
        <div className="max-w-2xl">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-white">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-2xl font-bold mb-4 border border-white/30">
                        {form.firstName?.[0]}{form.lastName?.[0]}
                    </div>
                    <h2 className="text-2xl font-bold">Dr. {form.firstName} {form.lastName}</h2>
                    <p className="text-emerald-200 mt-1">Doctor Account Settings</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {success && (
                        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-3 rounded-xl">
                            <CheckCircle2 size={18} /> {success}
                        </div>
                    )}
                    {error && (
                        <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl">
                            <AlertCircle size={18} /> {error}
                        </div>
                    )}

                    {/* Personal Info */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <User size={16} /> Personal Information
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">First Name</label>
                                <input name="firstName" value={form.firstName} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Last Name</label>
                                <input name="lastName" value={form.lastName} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                            <div className="flex items-center px-4 py-3 border border-slate-100 rounded-xl bg-slate-50 text-slate-500 text-sm gap-2">
                                <Mail size={16} /> {form.email}
                            </div>
                        </div>
                    </div>

                    {/* Doctor-specific */}
                    <div className="border-t border-slate-100 pt-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Stethoscope size={16} /> Professional Details
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Specialization</label>
                                <input name="specialization" value={form.specialization} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    placeholder="e.g. Cardiologist" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Hospital Name</label>
                                <input name="hospitalName" value={form.hospitalName} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    placeholder="e.g. City Hospital" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Qualification</label>
                                <input name="qualification" value={form.qualification} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    placeholder="e.g. MBBS, MD" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Experience</label>
                                <input name="experience" value={form.experience} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    placeholder="e.g. 10 years" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Consultation Fee (₹)</label>
                                <input type="number" name="consultationFee" value={form.consultationFee} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    placeholder="e.g. 500" />
                            </div>
                            <div className="flex items-center gap-3 mt-6">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={handleChange} className="sr-only peer" />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                                </label>
                                <span className="text-sm font-medium text-slate-700">
                                    {form.isAvailable ? 'Available for appointments' : 'Not available'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Password */}
                    <div className="border-t border-slate-100 pt-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Lock size={16} /> Change Password
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">New Password</label>
                                <input type="password" name="newPassword" value={form.newPassword} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    placeholder="Leave blank to keep current" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirm Password</label>
                                <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    placeholder="Repeat new password" />
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={saving}
                        className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-200 active:scale-[0.98] disabled:opacity-60">
                        <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default DoctorSettings;
