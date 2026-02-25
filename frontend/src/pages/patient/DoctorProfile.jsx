import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Star, MapPin, Clock, Award, Stethoscope, Video, Building2, ChevronRight, AlertCircle } from 'lucide-react';

const DoctorProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [ratingData, setRatingData] = useState({ averageRating: 0, totalReviews: 0 });
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        Promise.all([
            api.get(`/doctors/${id}`),
            api.get(`/reviews/doctor/${id}`),
            api.get(`/reviews/doctor/${id}/rating`),
            api.get(`/slots/doctor/${id}/available`)
        ])
            .then(([docRes, reviewRes, ratingRes, slotsRes]) => {
                setDoctor(docRes.data);
                setReviews(reviewRes.data);
                setRatingData(ratingRes.data);
                setSlots(slotsRes.data);
            })
            .catch(() => setError('Failed to load doctor profile.'))
            .finally(() => setLoading(false));
    }, [id]);

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (
            <Star
                key={i}
                size={16}
                className={i < Math.round(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200 fill-slate-200'}
            />
        ));
    };

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto animate-pulse space-y-6">
                <div className="h-48 bg-slate-200 rounded-3xl"></div>
                <div className="grid grid-cols-3 gap-6">
                    <div className="col-span-2 h-64 bg-slate-200 rounded-2xl"></div>
                    <div className="h-64 bg-slate-200 rounded-2xl"></div>
                </div>
            </div>
        );
    }

    if (error || !doctor) {
        return (
            <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3">
                <AlertCircle size={20} /> {error || 'Doctor not found.'}
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Doctor Header Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-24"></div>
                <div className="px-8 pb-8 -mt-12">
                    <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
                        <div className="w-24 h-24 bg-white rounded-2xl border-4 border-white shadow-lg flex items-center justify-center text-blue-600 text-3xl font-bold flex-shrink-0">
                            {doctor.firstName?.[0]}{doctor.lastName?.[0]}
                        </div>
                        <div className="flex-1 pt-4 md:pt-0">
                            <h1 className="text-2xl font-bold text-slate-900">Dr. {doctor.firstName} {doctor.lastName}</h1>
                            <p className="text-blue-600 font-semibold">{doctor.specialization}</p>
                            {doctor.qualification && <p className="text-slate-500 text-sm mt-0.5">{doctor.qualification}</p>}
                        </div>
                        <div className="flex flex-col items-end gap-3">
                            <div className="flex items-center gap-2 bg-yellow-50 px-3 py-2 rounded-xl border border-yellow-100">
                                <div className="flex">{renderStars(ratingData.averageRating)}</div>
                                <span className="font-bold text-yellow-700">{ratingData.averageRating || '—'}</span>
                                <span className="text-yellow-600 text-sm">({ratingData.totalReviews} reviews)</span>
                            </div>
                            <button
                                onClick={() => navigate(`/patient/book/${id}`)}
                                className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/20 flex items-center gap-2"
                            >
                                Book Appointment <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Info Grid */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <h2 className="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2">
                            <span className="w-1.5 h-5 bg-blue-600 rounded-full"></span>
                            Doctor Information
                        </h2>
                        <div className="grid grid-cols-2 gap-4">
                            {doctor.experience && (
                                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                                    <Clock size={20} className="text-blue-500" />
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Experience</p>
                                        <p className="font-bold text-slate-800">{doctor.experience}</p>
                                    </div>
                                </div>
                            )}
                            {doctor.consultationFee && (
                                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                                    <Award size={20} className="text-emerald-500" />
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Consultation Fee</p>
                                        <p className="font-bold text-slate-800">${doctor.consultationFee}</p>
                                    </div>
                                </div>
                            )}
                            {doctor.hospitalName && (
                                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                                    <Building2 size={20} className="text-purple-500" />
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Hospital</p>
                                        <p className="font-bold text-slate-800">{doctor.hospitalName}</p>
                                    </div>
                                </div>
                            )}
                            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                                <Stethoscope size={20} className="text-orange-500" />
                                <div>
                                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Specialization</p>
                                    <p className="font-bold text-slate-800">{doctor.specialization}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Reviews */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <h2 className="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2">
                            <span className="w-1.5 h-5 bg-yellow-400 rounded-full"></span>
                            Patient Reviews
                        </h2>
                        {reviews.length === 0 ? (
                            <div className="text-center py-8">
                                <Star size={36} className="mx-auto text-slate-200 mb-3" />
                                <p className="text-slate-400 font-medium">No reviews yet</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {reviews.map(review => (
                                    <div key={review.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="font-bold text-slate-800 text-sm">
                                                    {review.patient?.firstName} {review.patient?.lastName}
                                                </p>
                                                <p className="text-slate-400 text-xs">
                                                    {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ''}
                                                </p>
                                            </div>
                                            <div className="flex">{renderStars(review.rating)}</div>
                                        </div>
                                        {review.comment && (
                                            <p className="text-slate-600 text-sm leading-relaxed">{review.comment}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Available Slots */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <h2 className="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2">
                            <span className="w-1.5 h-5 bg-green-500 rounded-full"></span>
                            Available Slots
                        </h2>
                        {slots.length === 0 ? (
                            <div className="text-center py-6">
                                <Clock size={32} className="mx-auto text-slate-200 mb-2" />
                                <p className="text-slate-400 text-sm">No slots available</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {slots.slice(0, 8).map(slot => (
                                    <div key={slot.id} className="flex items-center justify-between p-3 bg-green-50 rounded-xl border border-green-100">
                                        <div>
                                            <p className="text-xs font-bold text-green-700 uppercase">{slot.dayOfWeek}</p>
                                            <p className="text-sm font-semibold text-slate-700">{slot.startTime} – {slot.endTime}</p>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/patient/book/${id}?slot=${slot.id}&day=${slot.dayOfWeek}&time=${slot.startTime}`)}
                                            className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-white px-3 py-1.5 rounded-lg border border-blue-100 hover:border-blue-300 transition"
                                        >
                                            Select
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <button
                            onClick={() => navigate(`/patient/book/${id}`)}
                            className="w-full mt-4 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/20"
                        >
                            Book Appointment
                        </button>
                    </div>

                    {/* Consultation Types */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <h2 className="font-bold text-slate-800 mb-4">Consultation Modes</h2>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                                <Building2 size={20} className="text-blue-600" />
                                <div>
                                    <p className="font-bold text-blue-800 text-sm">In-Clinic</p>
                                    <p className="text-blue-600 text-xs">Visit at {doctor.hospitalName || 'clinic'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl border border-purple-100">
                                <Video size={20} className="text-purple-600" />
                                <div>
                                    <p className="font-bold text-purple-800 text-sm">Video Consultation</p>
                                    <p className="text-purple-600 text-xs">Online video call</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorProfile;
