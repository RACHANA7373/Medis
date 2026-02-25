import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Send, Ticket, CheckCircle2, AlertCircle, Inbox } from 'lucide-react';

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

const DoctorSupport = () => {
    const [tickets, setTickets] = useState([]);
    const [form, setForm] = useState({ subject: '', message: '', priority: 'MEDIUM' });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const fetchTickets = () => {
        api.get('/support/my-tickets')
            .then(res => setTickets(res.data))
            .catch(() => { })
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchTickets(); }, []);

    const handleSubmit = async e => {
        e.preventDefault(); setError(''); setSuccess('');
        if (!form.subject.trim() || !form.message.trim()) { setError('Please fill in all fields.'); return; }
        setSubmitting(true);
        try {
            await api.post('/support/create', form);
            setSuccess('Ticket submitted! The admin team will respond shortly.');
            setForm({ subject: '', message: '', priority: 'MEDIUM' });
            fetchTickets();
            setTimeout(() => setSuccess(''), 5000);
        } catch { setError('Failed to submit ticket. Please try again.'); }
        finally { setSubmitting(false); }
    };

    return (
        <div className="max-w-3xl space-y-8">
            {/* Create Ticket */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><Send size={20} /></div>
                        <div>
                            <h2 className="font-bold text-lg">Submit a Support Request</h2>
                            <p className="text-emerald-200 text-sm">Our admin team will respond within 24 hours</p>
                        </div>
                    </div>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {success && <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-3 rounded-xl text-sm"><CheckCircle2 size={16} /> {success}</div>}
                    {error && <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm"><AlertCircle size={16} /> {error}</div>}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
                            <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} required
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                placeholder="Brief description of your issue" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Priority</label>
                            <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-white">
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
                        <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} required rows={4}
                            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none"
                            placeholder="Describe your issue in detail..." />
                    </div>
                    <button type="submit" disabled={submitting}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-emerald-200 active:scale-[0.98] disabled:opacity-60">
                        <Send size={16} /> {submitting ? 'Submitting...' : 'Submit Ticket'}
                    </button>
                </form>
            </div>

            {/* My Tickets */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100">
                <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center"><Ticket size={18} className="text-slate-600" /></div>
                    <h2 className="font-bold text-slate-800">My Tickets <span className="ml-2 text-sm font-normal text-slate-400">({tickets.length})</span></h2>
                </div>
                {loading ? (
                    <div className="p-6 space-y-3">{[1, 2].map(i => <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />)}</div>
                ) : tickets.length === 0 ? (
                    <div className="flex flex-col items-center py-14 text-slate-400">
                        <Inbox size={36} className="mb-3 opacity-40" />
                        <p className="font-medium">No tickets yet</p>
                        <p className="text-sm mt-1">Submit a ticket above to get help</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {tickets.map(t => (
                            <div key={t.id} className="p-5 hover:bg-slate-50/70 transition-colors">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-semibold text-slate-800 text-sm truncate">{t.subject}</span>
                                            <span className="text-xs text-slate-400">#{t.id}</span>
                                        </div>
                                        <p className="text-sm text-slate-500 line-clamp-2">{t.message}</p>
                                        <p className="text-xs text-slate-400 mt-2">
                                            {t.assignedToName ? `Assigned to: ${t.assignedToName}` : 'Awaiting assignment'} · {new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${(statusConfig[t.status] || statusConfig.OPEN).class}`}>
                                            {(statusConfig[t.status] || statusConfig.OPEN).label}
                                        </span>
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${(priorityConfig[t.priority] || priorityConfig.MEDIUM).class}`}>
                                            {(priorityConfig[t.priority] || priorityConfig.MEDIUM).label}
                                        </span>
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

export default DoctorSupport;
