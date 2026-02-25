import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, CalendarCheck, FileText, CreditCard, UserCircle,
    Stethoscope, Users, FilePlus, BarChart3, LogOut, ChevronLeft, ChevronRight, Menu,
    Settings, HelpCircle, Activity
} from 'lucide-react';
import clsx from 'clsx';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const [expanded, setExpanded] = useState(true);
    const location = useLocation();

    const role = user?.role;

    const getLinks = () => {
        switch (role) {
            case 'PATIENT':
                return [
                    { icon: <LayoutDashboard size={22} />, text: 'Overview', path: '/patient/dashboard' },
                    { icon: <Stethoscope size={22} />, text: 'Find Doctors', path: '/patient/doctors' },
                    { icon: <CalendarCheck size={22} />, text: 'Appointments', path: '/patient/appointments' },
                    { icon: <FileText size={22} />, text: 'Prescriptions', path: '/patient/prescriptions' },
                    { icon: <UserCircle size={22} />, text: 'Profile', path: '/patient/profile' },
                ];
            case 'DOCTOR':
                return [
                    { icon: <LayoutDashboard size={22} />, text: 'Dashboard', path: '/doctor/dashboard' },
                    { icon: <CalendarCheck size={22} />, text: 'Schedule', path: '/doctor/appointments' },
                    { icon: <FilePlus size={22} />, text: 'Write Rx', path: '/doctor/write-prescription' },
                    { icon: <Users size={22} />, text: 'My Patients', path: '/doctor/patients' },
                    { icon: <CreditCard size={22} />, text: 'My Slots', path: '/doctor/slots' },
                    { icon: <UserCircle size={22} />, text: 'Profile', path: '/doctor/profile' },
                ];
            case 'ADMIN':
                return [
                    { icon: <LayoutDashboard size={22} />, text: 'Overview', path: '/admin/dashboard' },
                    { icon: <Stethoscope size={22} />, text: 'Doctors', path: '/admin/manage-doctors' },
                    { icon: <Users size={22} />, text: 'Patients', path: '/admin/manage-patients' },
                    { icon: <BarChart3 size={22} />, text: 'Analytics', path: '/admin/reports' },
                ];
            default:
                return [];
        }
    };

    return (
        <aside className={clsx(
            "h-screen transition-all duration-300 border-r border-slate-200 bg-white flex flex-col fixed left-0 top-0 z-50 shadow-sm",
            expanded ? "w-64" : "w-20"
        )}>
            {/* Header */}
            <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100">
                <div className={clsx("flex items-center transition-all overflow-hidden", expanded ? "w-auto opacity-100" : "w-0 opacity-0")}>
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3 text-white">
                        <Activity size={20} className="stroke-2" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg text-slate-800 leading-none">MediCare+</h1>
                        <p className="text-xs text-blue-600 font-bold uppercase tracking-wider">Premium</p>
                    </div>
                </div>
                <button
                    onClick={() => setExpanded(curr => !curr)}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors"
                >
                    {expanded ? <ChevronLeft size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-4 py-6">
                <div className={clsx("mb-4 px-2 text-xs font-bold text-slate-400 uppercase tracking-wider", !expanded && "text-center")}>
                    {expanded ? 'Menu' : '...'}
                </div>
                <ul className="space-y-2">
                    {getLinks().map((link) => (
                        <li key={link.path}>
                            <NavLink
                                to={link.path}
                                className={({ isActive }) => clsx(
                                    "flex items-center py-3.5 px-3.5 rounded-xl transition-all duration-200 group relative",
                                    isActive
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-200 hover:bg-blue-700"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                )}
                            >
                                <div className={clsx("min-w-[24px] flex justify-center")}>{link.icon}</div>
                                <span className={clsx("font-medium ml-3 overflow-hidden transition-all whitespace-nowrap", expanded ? "w-auto opacity-100" : "w-0 opacity-0")}>
                                    {link.text}
                                </span>

                                {!expanded && (
                                    <div className="absolute left-full top-1/2 -translate-y-1/2 rounded-md px-3 py-1.5 ml-4 bg-slate-900 text-white text-xs font-medium invisible opacity-0 -translate-x-2 transition-all group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 w-max z-[60] shadow-xl">
                                        {link.text}
                                    </div>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>

                {/* Bottom Config Section */}
                <div className="mt-8 pt-8 border-t border-slate-100">
                    <div className={clsx("mb-4 px-2 text-xs font-bold text-slate-400 uppercase tracking-wider", !expanded && "text-center")}>
                        {expanded ? 'Settings' : '...'}
                    </div>
                    <ul className="space-y-2">
                        <li>
                            <NavLink
                                to={`/${role?.toLowerCase()}/settings`}
                                className={({ isActive }) => clsx(
                                    "flex items-center py-3.5 px-3.5 rounded-xl transition-all duration-200 group relative",
                                    isActive
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-200 hover:bg-blue-700"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                )}
                            >
                                <div className="min-w-[24px] flex justify-center"><Settings size={22} /></div>
                                <span className={clsx("font-medium ml-3 overflow-hidden transition-all whitespace-nowrap", expanded ? "w-auto opacity-100" : "w-0 opacity-0")}>
                                    Settings
                                </span>
                                {!expanded && (
                                    <div className="absolute left-full top-1/2 -translate-y-1/2 rounded-md px-3 py-1.5 ml-4 bg-slate-900 text-white text-xs font-medium invisible opacity-0 -translate-x-2 transition-all group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 w-max z-[60] shadow-xl">
                                        Settings
                                    </div>
                                )}
                            </NavLink>
                        </li>
                        <li>
                            <NavLink
                                to={`/${role?.toLowerCase()}/support`}
                                className={({ isActive }) => clsx(
                                    "flex items-center py-3.5 px-3.5 rounded-xl transition-all duration-200 group relative",
                                    isActive
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-200 hover:bg-blue-700"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                )}
                            >
                                <div className="min-w-[24px] flex justify-center"><HelpCircle size={22} /></div>
                                <span className={clsx("font-medium ml-3 overflow-hidden transition-all whitespace-nowrap", expanded ? "w-auto opacity-100" : "w-0 opacity-0")}>
                                    Help & Support
                                </span>
                                {!expanded && (
                                    <div className="absolute left-full top-1/2 -translate-y-1/2 rounded-md px-3 py-1.5 ml-4 bg-slate-900 text-white text-xs font-medium invisible opacity-0 -translate-x-2 transition-all group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 w-max z-[60] shadow-xl">
                                        Help & Support
                                    </div>
                                )}
                            </NavLink>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Logout */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                <button
                    onClick={logout}
                    className="flex items-center w-full py-3.5 px-3.5 rounded-xl text-red-600 bg-red-50 hover:bg-red-100 transition-all group relative font-medium"
                >
                    <LogOut size={22} />
                    <span className={clsx("ml-3 overflow-hidden transition-all whitespace-nowrap", expanded ? "w-auto opacity-100" : "w-0 opacity-0")}>
                        Logout
                    </span>
                    {!expanded && (
                        <div className="absolute left-full top-1/2 -translate-y-1/2 rounded-md px-3 py-1.5 ml-4 bg-red-600 text-white text-xs font-medium invisible opacity-0 -translate-x-2 transition-all group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 w-max z-[60] shadow-xl">
                            Logout
                        </div>
                    )}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
