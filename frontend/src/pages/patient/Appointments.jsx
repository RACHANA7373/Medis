import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Calendar, Clock, AlertCircle, Star, Video, Building2, XCircle } from 'lucide-react';

const STATUS_STYLES = {
    PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
    COMPLETED: 'bg-green-50 text-green-700 border-green-200',
    CANCELLED: 'bg-red-50 text-red-700 border-red-200'
};

const PRIORITY_STYLES = {
    HIGH: 'bg-red-100 text-red-700',
    MEDIUM: 'bg-orange-100 text-orange-700',
    NORMAL: 'bg-slate-100 text-slate-600'
};

const ReviewModal = ({ appointment, onClose, onSubmit }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        setSubmitting(true);
        await onSubmit(appointment.id, appointment.doctorId, rating, comment);
        setSubmitting(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
                <h3 className="text-xl font-bold text-slate-800 mb-2">Rate Dr. {appointment.doctorFirstName} {appointment.doctorLastName}</h3>
                <p className="text-slate-400 text-sm mb-6">Share your experience to help other patients</p>

                <div className="flex gap-2 mb-6 justify-center">
                    {[1, 2, 3, 4, 5].map(s => (
                        <button key={s} onClick={() => setRating(s)}>
                            <Star size={36} className={s <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200 fill-slate-200'} />
                        </button>
                    ))}
                </div>

                <textarea
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 outline-none transition h-28 resize-none text-slate-700 mb-6"
                    placeholder="Write your review (optional)..."
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                />

                <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
                    <button onClick={handleSubmit} disabled={submitting} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-70">
                        {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const PatientAppointments = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('ALL');
    const [reviewedIds, setReviewedIds] = useState(new Set());
    const [reviewModal, setReviewModal] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);

    const fetchAppointments = () => {
        if (!user?.userId) return;
        setLoading(true);
        setError(null);
        api.get(`/appointments/patient/${user.userId}`)
            .then(res => setAppointments(res.data))
            .catch(() => setError('Failed to load appointments.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchAppointments(); }, [user?.userId]);

    const handleCancel = async (id) => {
        if (!window.confirm('Cancel this appointment?')) return;
        setActionLoading(id);
        try {
            await api.put(`/appointments/${id}/cancel`);
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'CANCELLED' } : a));
        } catch {
            alert('Failed to cancel appointment.');
        } finally {
            setActionLoading(null);
        }
    };

    const handleReviewSubmit = async (appointmentId, doctorId, rating, comment) => {
        try {
            await api.post('/reviews', {
                appointmentId,
                doctorId,
                patientId: user.userId,
                rating,
                comment
            });
            setReviewedIds(prev => new Set([...prev, appointmentId]));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to submit review.');
        }
    };

    const filtered = filter === 'ALL' ? appointments : appointments.filter(a => a.status === filter);

    const tabs = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

    if (loading) {
        return (
            <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>)}
            </div>
        );
    }

    return (
        <div>
            {reviewModal && (
                <ReviewModal
                    appointment={reviewModal}
                    onClose={() => setReviewModal(null)}
                    onSubmit={handleReviewSubmit}
                />
            )}

            {error && (
                <div className="mb-5 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                    <button onClick={fetchAppointments} className="ml-auto text-sm font-bold underline">Retry</button>
                </div>
            )}

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                {tabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setFilter(tab)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${filter === tab
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                            : 'bg-white text-slate-500 border border-slate-200 hover:border-blue-300'
                            }`}
                    >
                        {tab} {tab !== 'ALL' && `(${appointments.filter(a => a.status === tab).length})`}
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-dashed border-slate-200 p-16 text-center">
                    <Calendar size={40} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-lg font-bold text-slate-700 mb-2">No appointments found</h3>
                    <p className="text-slate-400 text-sm">
                        {appointments.length === 0 ? 'You have no appointments yet.' : `No ${filter.toLowerCase()} appointments.`}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filtered.map(apt => (
                        <div key={apt.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="font-bold text-slate-800">
                                            Dr. {apt.doctorFirstName} {apt.doctorLastName}
                                        </h3>
                                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${STATUS_STYLES[apt.status] || 'bg-slate-100 text-slate-600'}`}>
                                            {apt.status}
                                        </span>
                                        {apt.priority && apt.priority !== 'NORMAL' && (
                                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${PRIORITY_STYLES[apt.priority]}`}>
                                                {apt.priority}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-blue-600 text-sm font-medium mb-2">{apt.doctorSpecialization}</p>
                                    <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                                        <span className="flex items-center gap-1.5">
                                            <Calendar size={14} />
                                            {apt.appointmentDateTime ? new Date(apt.appointmentDateTime).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Clock size={14} />
                                            {apt.appointmentDateTime ? new Date(apt.appointmentDateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '—'}
                                        </span>
                                        {apt.consultationType && (
                                            <span className="flex items-center gap-1.5">
                                                {apt.consultationType === 'VIDEO' ? <Video size={14} /> : <Building2 size={14} />}
                                                {apt.consultationType === 'VIDEO' ? 'Video' : 'In-Clinic'}
                                            </span>
                                        )}
                                    </div>
                                    {apt.symptoms && (
                                        <p className="text-slate-400 text-xs mt-2 italic">"{apt.symptoms}"</p>
                                    )}
                                </div>

                                <div className="flex gap-2 flex-shrink-0">
                                    {apt.status === 'COMPLETED' && !reviewedIds.has(apt.id) && (
                                        <button
                                            onClick={() => setReviewModal(apt)}
                                            className="flex items-center gap-2 px-4 py-2 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-xl text-sm font-bold hover:bg-yellow-100 transition"
                                        >
                                            <Star size={15} /> Review
                                        </button>
                                    )}
                                    {(apt.status === 'PENDING' || apt.status === 'CONFIRMED') && (
                                        <button
                                            onClick={() => handleCancel(apt.id)}
                                            disabled={actionLoading === apt.id}
                                            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-bold hover:bg-red-100 transition disabled:opacity-50"
                                        >
                                            <XCircle size={15} />
                                            {actionLoading === apt.id ? '...' : 'Cancel'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PatientAppointments;
