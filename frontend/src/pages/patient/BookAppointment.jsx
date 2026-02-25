import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Calendar, Clock, AlertCircle, CheckCircle, Video, Building2, ChevronLeft } from 'lucide-react';

const PRIORITY_OPTIONS = ['NORMAL', 'MEDIUM', 'HIGH'];
const CONSULTATION_TYPES = [
    { value: 'IN_CLINIC', label: 'In-Clinic', icon: Building2, color: 'blue' },
    { value: 'VIDEO', label: 'Video Consultation', icon: Video, color: 'purple' }
];

const BookAppointment = () => {
    const { doctorId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [doctor, setDoctor] = useState(null);
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    const [form, setForm] = useState({
        date: '',
        time: searchParams.get('time') || '',
        slotId: searchParams.get('slot') || '',
        priority: 'NORMAL',
        consultationType: 'IN_CLINIC',
        symptoms: ''
    });

    useEffect(() => {
        if (!doctorId) return;
        Promise.all([
            api.get(`/doctors/${doctorId}`),
            api.get(`/slots/doctor/${doctorId}/available`)
        ])
            .then(([docRes, slotsRes]) => {
                setDoctor(docRes.data);
                setSlots(slotsRes.data);
            })
            .catch(() => setError('Failed to load doctor information.'))
            .finally(() => setLoading(false));
    }, [doctorId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.date || !form.time) {
            setError('Please select a date and time.');
            return;
        }
        setSubmitting(true);
        setError(null);

        try {
            const dateTime = `${form.date}T${form.time}:00`;
            await api.post('/appointments', {
                doctorId: parseInt(doctorId),
                patientId: user.userId,
                dateTime,
                priority: form.priority,
                symptoms: form.symptoms,
                consultationType: form.consultationType
            });

            // Mark slot as booked if one was selected
            if (form.slotId) {
                await api.put(`/slots/${form.slotId}/book`).catch(() => { });
            }

            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to book appointment. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="max-w-2xl mx-auto animate-pulse space-y-6">
                <div className="h-32 bg-slate-200 rounded-2xl"></div>
                <div className="h-96 bg-slate-200 rounded-2xl"></div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="max-w-md mx-auto text-center py-16">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={40} className="text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-3">Appointment Booked!</h2>
                <p className="text-slate-500 mb-2">Your appointment with <strong>Dr. {doctor?.firstName} {doctor?.lastName}</strong> has been confirmed.</p>
                <p className="text-slate-400 text-sm mb-8">Date: {form.date} at {form.time}</p>
                <div className="flex gap-3 justify-center">
                    <button
                        onClick={() => navigate('/patient/appointments')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/20"
                    >
                        View Appointments
                    </button>
                    <button
                        onClick={() => navigate('/patient/doctors')}
                        className="bg-slate-100 text-slate-700 px-6 py-3 rounded-xl font-bold hover:bg-slate-200 transition"
                    >
                        Find More Doctors
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-6 font-medium transition"
            >
                <ChevronLeft size={20} /> Back
            </button>

            {/* Doctor Summary */}
            {doctor && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 mb-6 flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-700 font-bold text-xl flex-shrink-0">
                        {doctor.firstName?.[0]}{doctor.lastName?.[0]}
                    </div>
                    <div className="flex-1">
                        <h3 className="font-bold text-slate-800">Dr. {doctor.firstName} {doctor.lastName}</h3>
                        <p className="text-blue-600 text-sm font-medium">{doctor.specialization}</p>
                        <p className="text-slate-400 text-xs">{doctor.hospitalName}</p>
                    </div>
                    {doctor.consultationFee && (
                        <div className="text-right">
                            <p className="text-xs text-slate-400">Fee</p>
                            <p className="font-bold text-slate-800">${doctor.consultationFee}</p>
                        </div>
                    )}
                </div>
            )}

            {error && (
                <div className="mb-5 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                <h2 className="text-xl font-bold text-slate-800 mb-6">Book Appointment</h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Consultation Type */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-3">Consultation Mode</label>
                        <div className="grid grid-cols-2 gap-3">
                            {CONSULTATION_TYPES.map(({ value, label, icon: Icon, color }) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setForm(f => ({ ...f, consultationType: value }))}
                                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${form.consultationType === value
                                            ? `border-${color}-500 bg-${color}-50`
                                            : 'border-slate-200 hover:border-slate-300'
                                        }`}
                                >
                                    <Icon size={20} className={form.consultationType === value ? `text-${color}-600` : 'text-slate-400'} />
                                    <span className={`font-semibold text-sm ${form.consultationType === value ? `text-${color}-700` : 'text-slate-600'}`}>
                                        {label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Date */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Select Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="date"
                                min={new Date().toISOString().split('T')[0]}
                                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-800"
                                value={form.date}
                                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                                required
                            />
                        </div>
                    </div>

                    {/* Time — from available slots or manual */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Select Time</label>
                        {slots.length > 0 ? (
                            <div className="grid grid-cols-3 gap-2">
                                {slots.map(slot => (
                                    <button
                                        key={slot.id}
                                        type="button"
                                        onClick={() => setForm(f => ({ ...f, time: slot.startTime, slotId: String(slot.id) }))}
                                        className={`py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${form.slotId === String(slot.id)
                                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                                : 'border-slate-200 text-slate-600 hover:border-blue-300'
                                            }`}
                                    >
                                        {slot.startTime}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="relative">
                                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="time"
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-800"
                                    value={form.time}
                                    onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                                    required
                                />
                            </div>
                        )}
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Priority</label>
                        <div className="grid grid-cols-3 gap-3">
                            {PRIORITY_OPTIONS.map(p => (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => setForm(f => ({ ...f, priority: p }))}
                                    className={`py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${form.priority === p
                                            ? p === 'HIGH' ? 'border-red-500 bg-red-50 text-red-700'
                                                : p === 'MEDIUM' ? 'border-orange-400 bg-orange-50 text-orange-700'
                                                    : 'border-blue-500 bg-blue-50 text-blue-700'
                                            : 'border-slate-200 text-slate-500 hover:border-slate-300'
                                        }`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Symptoms */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Symptoms / Reason</label>
                        <textarea
                            className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-slate-800 h-28 resize-none"
                            placeholder="Describe your symptoms or reason for visit..."
                            value={form.symptoms}
                            onChange={e => setForm(f => ({ ...f, symptoms: e.target.value }))}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg shadow-blue-500/20 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {submitting ? 'Booking...' : 'Confirm Appointment'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default BookAppointment;
