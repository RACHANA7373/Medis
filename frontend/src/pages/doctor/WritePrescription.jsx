import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Save, AlertCircle, CheckCircle, FileText, User, Plus, Trash2 } from 'lucide-react';

const SCHEDULE_OPTIONS = [
    'Morning',
    'Afternoon',
    'Night',
    'Morning & Night',
    'Morning, Afternoon & Night',
];

const emptyMedicine = () => ({ medicineName: '', quantity: '', schedule: 'Morning' });

const WritePrescription = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loadingApts, setLoadingApts] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    const [form, setForm] = useState({
        appointmentId: '',
        patientId: '',
        diagnosis: '',
        notes: ''
    });

    const [medicines, setMedicines] = useState([emptyMedicine()]);

    useEffect(() => {
        if (!user?.userId) return;
        api.get(`/appointments/doctor/${user.userId}`)
            .then(res => {
                const confirmed = res.data.filter(a => a.status === 'CONFIRMED' || a.status === 'COMPLETED');
                setAppointments(confirmed);
            })
            .catch(() => { })
            .finally(() => setLoadingApts(false));
    }, [user?.userId]);

    const handleSelectAppointment = (apt) => {
        setForm(f => ({
            ...f,
            appointmentId: String(apt.id),
            patientId: String(apt.patientId || '')
        }));
    };

    /* ── Medicine Row Handlers ── */
    const handleMedicineChange = (index, field, value) => {
        setMedicines(prev => prev.map((m, i) => i === index ? { ...m, [field]: value } : m));
    };

    const addMedicine = () => setMedicines(prev => [...prev, emptyMedicine()]);

    const removeMedicine = (index) => {
        if (medicines.length === 1) return;
        setMedicines(prev => prev.filter((_, i) => i !== index));
    };

    /* ── Submit ── */
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.appointmentId || !form.patientId) {
            setError('Please select an appointment.');
            return;
        }

        // Validate medicines
        const hasEmpty = medicines.some(m => !m.medicineName.trim());
        if (hasEmpty) {
            setError('Please fill in all medicine names.');
            return;
        }

        setSubmitting(true);
        setError(null);

        try {
            await api.post('/prescriptions', {
                appointmentId: parseInt(form.appointmentId),
                doctorId: user.userId,
                patientId: parseInt(form.patientId),
                diagnosis: form.diagnosis,
                medicines: medicines.map(m => ({
                    medicineName: m.medicineName.trim(),
                    quantity: parseInt(m.quantity) || 1,
                    schedule: m.schedule,
                })),
                notes: form.notes
            });
            setSuccess(true);
            setForm({ appointmentId: '', patientId: '', diagnosis: '', notes: '' });
            setMedicines([emptyMedicine()]);
            setTimeout(() => setSuccess(false), 4000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save prescription.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleClear = () => {
        setForm({ appointmentId: '', patientId: '', diagnosis: '', notes: '' });
        setMedicines([emptyMedicine()]);
    };

    const selectedApt = appointments.find(a => String(a.id) === form.appointmentId);

    return (
        <div className="font-sans max-w-4xl">
            {success && (
                <div className="mb-6 bg-green-50 border border-green-100 text-green-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <CheckCircle size={20} /> Prescription saved successfully!
                </div>
            )}
            {error && (
                <div className="mb-6 bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Appointment Select */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Select Appointment</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <select
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-800 appearance-none"
                                        value={form.appointmentId}
                                        onChange={e => {
                                            const apt = appointments.find(a => String(a.id) === e.target.value);
                                            if (apt) handleSelectAppointment(apt);
                                            else setForm(f => ({ ...f, appointmentId: '', patientId: '' }));
                                        }}
                                        required
                                    >
                                        <option value="">
                                            {loadingApts ? 'Loading...' : appointments.length === 0 ? 'No confirmed appointments' : '— Select an appointment —'}
                                        </option>
                                        {appointments.map(apt => (
                                            <option key={apt.id} value={apt.id}>
                                                {apt.patientFirstName} {apt.patientLastName} — {apt.appointmentDateTime ? new Date(apt.appointmentDateTime).toLocaleDateString() : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Diagnosis */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Diagnosis</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-800"
                                    placeholder="e.g. Acute Bronchitis"
                                    value={form.diagnosis}
                                    onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))}
                                    required
                                />
                            </div>

                            {/* ── Medicines Table ── */}
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <label className="block text-sm font-bold text-slate-700">Medicines (Rx)</label>
                                    <span className="text-xs text-slate-400">{medicines.length} medicine{medicines.length !== 1 ? 's' : ''}</span>
                                </div>

                                <div className="rounded-2xl border border-slate-200 overflow-hidden">
                                    {/* Table Header */}
                                    <div className="grid grid-cols-[1fr_100px_160px_44px] bg-slate-50 border-b border-slate-200">
                                        <div className="px-4 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Medicine Name</div>
                                        <div className="px-3 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Qty</div>
                                        <div className="px-3 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-wider">When to Take</div>
                                        <div className="px-2 py-2.5"></div>
                                    </div>

                                    {/* Medicine Rows */}
                                    <div className="divide-y divide-slate-100">
                                        {medicines.map((med, index) => (
                                            <div
                                                key={index}
                                                className="grid grid-cols-[1fr_100px_160px_44px] items-center bg-white hover:bg-slate-50/50 transition-colors"
                                            >
                                                {/* Medicine Name */}
                                                <div className="px-3 py-2.5">
                                                    <input
                                                        type="text"
                                                        value={med.medicineName}
                                                        onChange={e => handleMedicineChange(index, 'medicineName', e.target.value)}
                                                        placeholder="e.g. Paracetamol"
                                                        required
                                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 outline-none transition-all"
                                                    />
                                                </div>

                                                {/* Quantity */}
                                                <div className="px-3 py-2.5">
                                                    <input
                                                        type="number"
                                                        value={med.quantity}
                                                        onChange={e => handleMedicineChange(index, 'quantity', e.target.value)}
                                                        min="1"
                                                        placeholder="—"
                                                        required
                                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 outline-none transition-all text-center"
                                                    />
                                                </div>

                                                {/* Schedule Dropdown */}
                                                <div className="px-3 py-2.5">
                                                    <select
                                                        value={med.schedule}
                                                        onChange={e => handleMedicineChange(index, 'schedule', e.target.value)}
                                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 outline-none transition-all appearance-none cursor-pointer"
                                                    >
                                                        {SCHEDULE_OPTIONS.map(opt => (
                                                            <option key={opt} value={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {/* Remove Button */}
                                                <div className="px-2 py-2.5 flex items-center justify-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeMedicine(index)}
                                                        disabled={medicines.length === 1}
                                                        title="Remove"
                                                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all disabled:opacity-25 disabled:cursor-not-allowed"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Add Medicine Button */}
                                <button
                                    type="button"
                                    onClick={addMedicine}
                                    className="mt-3 flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-4 py-2.5 rounded-xl transition-all border border-blue-100 hover:border-blue-200"
                                >
                                    <Plus size={16} /> Add Medicine
                                </button>
                            </div>

                            {/* Additional Notes */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Additional Notes</label>
                                <textarea
                                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-slate-800 h-24 resize-none"
                                    placeholder="Diet restrictions, follow-up advice..."
                                    value={form.notes}
                                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                                />
                            </div>

                            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    className="px-6 py-3 text-slate-600 hover:bg-slate-50 rounded-xl font-bold transition"
                                >
                                    Clear
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition flex items-center shadow-lg shadow-blue-500/20 active:scale-95 disabled:opacity-70"
                                >
                                    <Save size={18} className="mr-2" />
                                    {submitting ? 'Saving...' : 'Save Prescription'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {selectedApt && (
                        <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl">
                            <h3 className="font-bold text-blue-800 mb-3">Selected Patient</h3>
                            <p className="font-bold text-slate-800">{selectedApt.patientFirstName} {selectedApt.patientLastName}</p>
                            <p className="text-slate-500 text-sm">{selectedApt.patientEmail}</p>
                            <p className="text-slate-400 text-xs mt-2">
                                {selectedApt.appointmentDateTime ? new Date(selectedApt.appointmentDateTime).toLocaleDateString() : ''}
                            </p>
                            {selectedApt.symptoms && (
                                <p className="text-slate-500 text-xs mt-2 italic">"{selectedApt.symptoms}"</p>
                            )}
                        </div>
                    )}

                    <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                            <FileText size={18} className="text-blue-500" /> Confirmed Appointments
                        </h3>
                        {loadingApts ? (
                            <div className="animate-pulse space-y-2">
                                {[1, 2].map(i => <div key={i} className="h-10 bg-slate-100 rounded-xl"></div>)}
                            </div>
                        ) : appointments.length === 0 ? (
                            <p className="text-slate-400 text-sm">No confirmed appointments yet.</p>
                        ) : (
                            <div className="space-y-2">
                                {appointments.map(apt => (
                                    <button
                                        key={apt.id}
                                        type="button"
                                        onClick={() => handleSelectAppointment(apt)}
                                        className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${form.appointmentId === String(apt.id)
                                            ? 'bg-blue-600 text-white shadow-md'
                                            : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                                            }`}
                                    >
                                        <p className="font-bold">{apt.patientFirstName} {apt.patientLastName}</p>
                                        <p className={`text-xs ${form.appointmentId === String(apt.id) ? 'text-blue-200' : 'text-slate-400'}`}>
                                            {apt.appointmentDateTime ? new Date(apt.appointmentDateTime).toLocaleDateString() : ''}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WritePrescription;
