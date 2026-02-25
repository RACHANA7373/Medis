import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Plus, Trash2, Clock, AlertCircle, CheckCircle } from 'lucide-react';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

const DoctorSlots = () => {
    const { user } = useAuth();
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [form, setForm] = useState({ dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '09:30' });
    const [adding, setAdding] = useState(false);

    const fetchSlots = () => {
        if (!user?.userId) return;
        setLoading(true);
        api.get(`/slots/doctor/${user.userId}`)
            .then(res => setSlots(res.data))
            .catch(() => setError('Failed to load slots.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchSlots(); }, [user?.userId]);

    const handleAdd = async (e) => {
        e.preventDefault();
        setAdding(true);
        setError(null);
        try {
            await api.post(`/slots/doctor/${user.userId}`, form);
            setSuccess('Slot added successfully!');
            setTimeout(() => setSuccess(null), 3000);
            fetchSlots();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add slot.');
        } finally {
            setAdding(false);
        }
    };

    const handleDelete = async (slotId) => {
        if (!window.confirm('Delete this slot?')) return;
        try {
            await api.delete(`/slots/${slotId}`);
            setSlots(prev => prev.filter(s => s.id !== slotId));
        } catch {
            setError('Failed to delete slot.');
        }
    };

    const groupedSlots = DAYS.reduce((acc, day) => {
        acc[day] = slots.filter(s => s.dayOfWeek === day);
        return acc;
    }, {});

    return (
        <div className="max-w-4xl">
            {success && (
                <div className="mb-5 bg-green-50 border border-green-100 text-green-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <CheckCircle size={20} /> {success}
                </div>
            )}
            {error && (
                <div className="mb-5 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            {/* Add Slot Form */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8">
                <h2 className="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2">
                    <Plus size={20} className="text-blue-600" /> Add Availability Slot
                </h2>
                <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Day</label>
                        <select
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none font-medium text-slate-800 appearance-none"
                            value={form.dayOfWeek}
                            onChange={e => setForm(f => ({ ...f, dayOfWeek: e.target.value }))}
                        >
                            {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Start Time</label>
                        <input
                            type="time"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none font-medium text-slate-800"
                            value={form.startTime}
                            onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">End Time</label>
                        <input
                            type="time"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none font-medium text-slate-800"
                            value={form.endTime}
                            onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                            required
                        />
                    </div>
                    <div className="flex items-end">
                        <button
                            type="submit"
                            disabled={adding}
                            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/20 disabled:opacity-70 flex items-center justify-center gap-2"
                        >
                            <Plus size={18} /> {adding ? 'Adding...' : 'Add Slot'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Slots by Day */}
            {loading ? (
                <div className="animate-pulse space-y-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-24 bg-slate-200 rounded-2xl"></div>)}
                </div>
            ) : slots.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-dashed border-slate-200 p-12 text-center">
                    <Clock size={40} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="font-bold text-slate-700 mb-2">No slots configured</h3>
                    <p className="text-slate-400 text-sm">Add your availability slots above so patients can book appointments.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {DAYS.filter(day => groupedSlots[day].length > 0).map(day => (
                        <div key={day} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
                            <h3 className="font-bold text-slate-700 mb-3 text-sm uppercase tracking-wider">{day}</h3>
                            <div className="flex flex-wrap gap-3">
                                {groupedSlots[day].map(slot => (
                                    <div
                                        key={slot.id}
                                        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-sm font-semibold ${slot.isBooked
                                                ? 'bg-red-50 border-red-200 text-red-600'
                                                : 'bg-green-50 border-green-200 text-green-700'
                                            }`}
                                    >
                                        <Clock size={14} />
                                        {slot.startTime} – {slot.endTime}
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${slot.isBooked ? 'bg-red-100' : 'bg-green-100'}`}>
                                            {slot.isBooked ? 'Booked' : 'Available'}
                                        </span>
                                        {!slot.isBooked && (
                                            <button
                                                onClick={() => handleDelete(slot.id)}
                                                className="text-slate-400 hover:text-red-500 transition ml-1"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DoctorSlots;
