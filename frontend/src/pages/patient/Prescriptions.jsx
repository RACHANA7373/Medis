import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { FileText, Download, AlertCircle, Calendar, Stethoscope, Pill } from 'lucide-react';

/** Safely parse medicines — supports both JSON array and legacy plain text */
const parseMedicines = (raw) => {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
    } catch (_) { }
    return null; // fall back to raw string display
};

const Prescriptions = () => {
    const { user } = useAuth();
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user?.userId) return;
        api.get(`/prescriptions/patient/${user.userId}`)
            .then(res => setPrescriptions(res.data))
            .catch(() => setError('Failed to load prescriptions.'))
            .finally(() => setLoading(false));
    }, [user?.userId]);

    const handleDownload = (prescription) => {
        const medicinesArr = parseMedicines(prescription.medicines);
        let medicinesText;
        if (medicinesArr) {
            const header = `${'Medicine Name'.padEnd(25)} ${'Qty'.padEnd(5)} When to Take`;
            const divider = '-'.repeat(55);
            const rows = medicinesArr
                .map(m => `${String(m.medicineName || '').padEnd(25)} ${String(m.quantity || '').padEnd(5)} ${m.schedule || ''}`)
                .join('\n');
            medicinesText = `${header}\n${divider}\n${rows}`;
        } else {
            medicinesText = prescription.medicines || 'N/A';
        }

        const content = `
MEDICARE PLUS - PRESCRIPTION
==============================
Date: ${prescription.createdAt ? new Date(prescription.createdAt).toLocaleDateString() : 'N/A'}
Doctor: Dr. ${prescription.doctor?.firstName} ${prescription.doctor?.lastName}
Patient: ${prescription.patient?.firstName} ${prescription.patient?.lastName}

DIAGNOSIS
---------
${prescription.diagnosis || 'N/A'}

MEDICINES (Rx)
--------------
${medicinesText}

NOTES
-----
${prescription.notes || 'None'}
==============================
        `.trim();

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `prescription-${prescription.id}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-36 bg-slate-200 rounded-2xl"></div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                <AlertCircle size={20} /> {error}
            </div>
        );
    }

    if (prescriptions.length === 0) {
        return (
            <div className="bg-white rounded-2xl shadow-sm border border-dashed border-slate-200 p-16 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FileText size={36} className="text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-2">No prescriptions yet</h3>
                <p className="text-slate-400 text-sm max-w-sm mx-auto">
                    Your doctor's prescriptions will appear here after your appointments are completed.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {prescriptions.map(rx => {
                const medicinesArr = parseMedicines(rx.medicines);
                return (
                    <div key={rx.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
                        {/* Header row */}
                        <div className="flex justify-between items-start mb-5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <Stethoscope size={20} className="text-blue-600" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-800">
                                        Dr. {rx.doctor?.firstName} {rx.doctor?.lastName}
                                    </p>
                                    <p className="text-slate-400 text-xs flex items-center gap-1">
                                        <Calendar size={12} />
                                        {rx.createdAt ? new Date(rx.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => handleDownload(rx)}
                                className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-xl transition"
                            >
                                <Download size={16} /> Download
                            </button>
                        </div>

                        {/* Diagnosis & Notes */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                            <div className="p-4 bg-slate-50 rounded-xl">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Diagnosis</p>
                                <p className="text-slate-700 font-medium text-sm">{rx.diagnosis || '—'}</p>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Notes</p>
                                <p className="text-slate-700 text-sm">{rx.notes || '—'}</p>
                            </div>
                        </div>

                        {/* Medicines */}
                        <div className="p-4 bg-slate-50 rounded-xl">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                <Pill size={12} /> Medicines (Rx)
                            </p>

                            {medicinesArr ? (
                                /* Structured table */
                                medicinesArr.length === 0 ? (
                                    <p className="text-slate-400 text-sm">No medicines listed.</p>
                                ) : (
                                    <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
                                        {/* Table head */}
                                        <div className="grid grid-cols-[1fr_60px_1fr] bg-slate-100 border-b border-slate-200">
                                            <div className="px-4 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Medicine Name</div>
                                            <div className="px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Qty</div>
                                            <div className="px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">When to Take</div>
                                        </div>
                                        {/* Table rows */}
                                        <div className="divide-y divide-slate-100">
                                            {medicinesArr.map((med, idx) => (
                                                <div key={idx} className="grid grid-cols-[1fr_60px_1fr] items-center">
                                                    <div className="px-4 py-2.5 text-sm font-medium text-slate-800">{med.medicineName || '—'}</div>
                                                    <div className="px-3 py-2.5 text-sm text-slate-600 text-center font-mono">{med.quantity ?? '—'}</div>
                                                    <div className="px-3 py-2.5">
                                                        <span className="inline-block px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg">
                                                            {med.schedule || '—'}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )
                            ) : (
                                /* Legacy plain-text fallback */
                                <p className="text-slate-700 text-sm whitespace-pre-line font-mono">{rx.medicines || '—'}</p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Prescriptions;
