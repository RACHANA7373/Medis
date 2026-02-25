import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Ticket, Filter, UserCheck, RefreshCw, Inbox } from 'lucide-react';

const statusConfig = {
    OPEN: { label: 'Open', class: 'bg-blue-50 text-blue-700 border-blue-100' },
    IN_PROGRESS: { label: 'In Progress', class: 'bg-amber-50 text-amber-700 border-amber-100' },
    RESOLVED: { label: 'Resolved', class: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    CLOSED: { label: 'Closed', class: 'bg-slate-100 text-slate-500 border-slate-200' },
};
const priorityConfig = {
    HIGH: { label: 'High', class: 'bg-red-50 text-red-700 border-red-100' },
    MEDIUM: { label: 'Medium', class: 'bg-orange-50 text-orange-700 border-orange-100' },
    LOW: { label: 'Low', class: 'bg-slate-100 text-slate-600 border-slate-200' },
};

const AdminSupport = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [filterRole, setFilterRole] = useState('ALL');
    const [filterPriority, setFilterPriority] = useState('ALL');
    const [updatingId, setUpdatingId] = useState(null);
    const [assigningId, setAssigningId] = useState(null);

    const fetchTickets = () => {
        setLoading(true);
        api.get('/support/all')
            .then(res => setTickets(res.data))
            .catch(() => { })
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchTickets(); }, []);

    const handleStatusChange = async (id, status) => {
        setUpdatingId(id);
        try {
            const res = await api.put(`/support/${id}/status`, { status });
            setTickets(prev => prev.map(t => t.id === id ? res.data : t));
        } catch { }
        finally { setUpdatingId(null); }
    };

    const handleAssign = async (id) => {
        setAssigningId(id);
        try {
            const res = await api.put(`/support/${id}/assign`);
            setTickets(prev => prev.map(t => t.id === id ? res.data : t));
        } catch { }
        finally { setAssigningId(null); }
    };

    const filtered = tickets.filter(t => {
        if (filterStatus !== 'ALL' && t.status !== filterStatus) return false;
        if (filterRole !== 'ALL' && t.roleType !== filterRole) return false;
        if (filterPriority !== 'ALL' && t.priority !== filterPriority) return false;
        return true;
    });

    // Summary counts
    const openCount = tickets.filter(t => t.status === 'OPEN').length;
    const inProgressCount = tickets.filter(t => t.status === 'IN_PROGRESS').length;
    const resolvedCount = tickets.filter(t => t.status === 'RESOLVED').length;

    return (
        <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Tickets', value: tickets.length, color: 'slate' },
                    { label: 'Open', value: openCount, color: 'blue' },
                    { label: 'In Progress', value: inProgressCount, color: 'amber' },
                    { label: 'Resolved', value: resolvedCount, color: 'emerald' },
                ].map(s => (
                    <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                        <p className="text-2xl font-bold text-slate-800">{s.value}</p>
                        <p className="text-sm text-slate-500 mt-0.5">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex flex-wrap gap-3 items-center">
                <Filter size={16} className="text-slate-400" />
                <span className="text-sm font-medium text-slate-600">Filters:</span>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all">
                    <option value="ALL">All Statuses</option>
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                </select>
                <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all">
                    <option value="ALL">All Roles</option>
                    <option value="PATIENT">Patients</option>
                    <option value="DOCTOR">Doctors</option>
                </select>
                <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all">
                    <option value="ALL">All Priorities</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                </select>
                <button onClick={fetchTickets} className="ml-auto flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 px-3 py-2 rounded-xl hover:bg-slate-100 transition-all">
                    <RefreshCw size={15} /> Refresh
                </button>
            </div>

            {/* Tickets Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-9 h-9 bg-violet-50 rounded-xl flex items-center justify-center"><Ticket size={18} className="text-violet-600" /></div>
                    <h2 className="font-bold text-slate-800">All Support Tickets
                        <span className="ml-2 text-sm font-normal text-slate-400">({filtered.length} shown)</span>
                    </h2>
                </div>

                {loading ? (
                    <div className="p-6 space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />)}</div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center py-14 text-slate-400">
                        <Inbox size={36} className="mb-3 opacity-40" />
                        <p className="font-medium">No tickets found</p>
                        <p className="text-sm mt-1">Try adjusting the filters above</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {filtered.map(t => (
                            <div key={t.id} className="p-5 hover:bg-slate-50/60 transition-colors">
                                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                                    {/* Left: ticket info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <span className="font-semibold text-slate-800 text-sm">{t.subject}</span>
                                            <span className="text-xs text-slate-400">#{t.id}</span>
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${(priorityConfig[t.priority] || priorityConfig.MEDIUM).class}`}>
                                                {(priorityConfig[t.priority] || priorityConfig.MEDIUM).label}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-500 line-clamp-2 mb-2">{t.message}</p>
                                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                                            <span className="font-medium">From: <span className="text-slate-600">{t.senderName}</span></span>
                                            <span className="uppercase text-xs font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">{t.roleType}</span>
                                            <span>{t.senderEmail}</span>
                                            <span>{new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            {t.assignedToName && <span className="text-violet-600 font-medium">Assigned to: {t.assignedToName}</span>}
                                        </div>
                                    </div>

                                    {/* Right: actions */}
                                    <div className="flex flex-col gap-2 sm:items-end shrink-0">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${(statusConfig[t.status] || statusConfig.OPEN).class}`}>
                                            {(statusConfig[t.status] || statusConfig.OPEN).label}
                                        </span>
                                        <select
                                            value={t.status}
                                            onChange={e => handleStatusChange(t.id, e.target.value)}
                                            disabled={updatingId === t.id}
                                            className="text-xs px-2 py-1.5 border border-slate-200 rounded-lg bg-white outline-none focus:border-violet-500 transition-all disabled:opacity-50 min-w-[120px]">
                                            <option value="OPEN">Open</option>
                                            <option value="IN_PROGRESS">In Progress</option>
                                            <option value="RESOLVED">Resolved</option>
                                            <option value="CLOSED">Closed</option>
                                        </select>
                                        {!t.assignedToName && (
                                            <button
                                                onClick={() => handleAssign(t.id)}
                                                disabled={assigningId === t.id}
                                                className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-all disabled:opacity-50 font-medium">
                                                <UserCheck size={13} /> {assigningId === t.id ? 'Assigning...' : 'Assign to Me'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminSupport;
