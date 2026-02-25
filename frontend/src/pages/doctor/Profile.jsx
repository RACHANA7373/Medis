import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Award, MapPin, Activity } from 'lucide-react';

const DoctorProfile = () => {
    const { user } = useAuth();

    if (!user) {
        return <div className="text-slate-500">Loading profile...</div>;
    }

    return (
        <div>
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden max-w-4xl">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-10 text-white">
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                        <div className="w-28 h-28 bg-white/20 rounded-3xl flex items-center justify-center text-white text-4xl font-bold border-2 border-white/30 shadow-lg">
                            {user.firstName?.[0]}{user.lastName?.[0]}
                        </div>
                        <div className="text-center md:text-left">
                            <h2 className="text-3xl font-bold">Dr. {user.firstName} {user.lastName}</h2>
                            <p className="text-blue-200 mt-1">Doctor · ID #{user.userId}</p>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                        <div className="flex items-center text-slate-800 font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <Mail size={18} className="text-slate-400 mr-3" />
                            {user.email}
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
                        <div className="flex items-center text-slate-800 font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <User size={18} className="text-slate-400 mr-3" />
                            Dr. {user.firstName} {user.lastName}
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

export default DoctorProfile;
