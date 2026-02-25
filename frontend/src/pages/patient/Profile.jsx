import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { User, Mail, Phone, MapPin, Edit2, AlertCircle, Activity } from 'lucide-react';

const PatientProfile = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user?.userId) return;
        setLoading(true);
        // Fetch patient profile - using user data from auth context as primary source
        // since there's no dedicated /api/patients/{id} profile endpoint shown
        // We use what we have from login response
        setProfile({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            email: user.email || '',
        });
        setLoading(false);
    }, [user]);

    if (loading) {
        return (
            <div className="animate-pulse max-w-4xl">
                <div className="h-48 bg-slate-200 rounded-3xl mb-6"></div>
                <div className="h-64 bg-slate-200 rounded-3xl"></div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                <AlertCircle size={20} /> Could not load profile data.
            </div>
        );
    }

    return (
        <div>
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden max-w-4xl">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-10 text-white relative">
                    <div className="flex items-center gap-6">
                        <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center text-white text-3xl font-bold border-2 border-white/30 shadow-lg">
                            {profile.firstName?.[0]}{profile.lastName?.[0]}
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold">{profile.firstName} {profile.lastName}</h2>
                            <p className="text-blue-200 mt-1">Patient · ID #{user.userId}</p>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                        <div className="flex items-center text-slate-800 font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <Mail size={18} className="text-slate-400 mr-3" />
                            {profile.email}
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
                        <div className="flex items-center text-slate-800 font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <User size={18} className="text-slate-400 mr-3" />
                            {profile.firstName} {profile.lastName}
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Account Role</label>
                        <div className="flex items-center text-slate-800 font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <Activity size={18} className="text-slate-400 mr-3" />
                            <span className="text-blue-600 font-bold">{user.role}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientProfile;
