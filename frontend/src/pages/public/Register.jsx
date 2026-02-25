import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { INDIA_STATES, INDIA_CITIES_BY_STATE, ALL_INDIA_CITIES } from '../../data/indiaLocations';
import {
    User, Mail, Lock, Phone, Stethoscope, Building2,
    MapPin, ChevronDown, Check, AlertCircle, CheckCircle2, Eye, EyeOff, ArrowRight
} from 'lucide-react';

// ── Reusable Autocomplete Input ──────────────────────────────────────────────
const AutocompleteInput = ({ label, placeholder, icon: Icon, value, onChange, onSelect, suggestions, show, setShow, inputRef, locked }) => {
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setShow(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [setShow]);

    return (
        <div className="relative" ref={ref}>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{label}</label>
            <div className={`flex items-center border rounded-xl px-4 py-3 bg-white transition-all ${show ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200 hover:border-slate-300'}`}>
                {Icon && <Icon size={16} className="text-slate-400 mr-3 flex-shrink-0" />}
                <input
                    ref={inputRef}
                    type="text"
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    onFocus={() => setShow(true)}
                    className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400"
                    autoComplete="off"
                    readOnly={locked}
                />
                {locked && value
                    ? <Check size={15} className="text-green-500 flex-shrink-0" />
                    : <ChevronDown size={14} className={`text-slate-400 flex-shrink-0 transition-transform ${show ? 'rotate-180' : ''}`} />
                }
            </div>
            {show && suggestions.length > 0 && (
                <div className="absolute top-full left-0 w-full mt-1 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden">
                    <div className="max-h-48 overflow-y-auto">
                        {suggestions.map(item => (
                            <div key={item}
                                onMouseDown={(e) => { e.preventDefault(); onSelect(item); }}
                                className={`px-4 py-3 cursor-pointer text-sm font-medium transition-colors flex items-center gap-2 ${value === item ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                                {value === item && <Check size={13} className="text-blue-500" />}
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// ── Main Register Component ──────────────────────────────────────────────────
const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: '',
        specialization: '',
        hospitalName: '',
        experience: '',
        consultationFee: '',
        address: '',
        state: '',
        city: '',
        isAvailable: true,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    // State dropdown
    const [stateInput, setStateInput] = useState('');
    const [stateSuggestions, setStateSuggestions] = useState(INDIA_STATES);
    const [showStateDropdown, setShowStateDropdown] = useState(false);

    // City dropdown
    const [cityInput, setCityInput] = useState('');
    const [citySuggestions, setCitySuggestions] = useState([]);
    const [showCityDropdown, setShowCityDropdown] = useState(false);

    // Populate city suggestions based on selected state
    useEffect(() => {
        if (formData.state && INDIA_CITIES_BY_STATE[formData.state]) {
            setCitySuggestions(INDIA_CITIES_BY_STATE[formData.state]);
        } else {
            setCitySuggestions(ALL_INDIA_CITIES.slice(0, 30));
        }
    }, [formData.state]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    // State selection
    const handleStateChange = (e) => {
        const val = e.target.value;
        setStateInput(val);
        setFormData(prev => ({ ...prev, state: '', city: '' }));
        setCityInput('');
        setStateSuggestions(val ? INDIA_STATES.filter(s => s.toLowerCase().includes(val.toLowerCase())) : INDIA_STATES);
        setShowStateDropdown(true);
    };
    const handleSelectState = (state) => {
        setStateInput(state);
        setFormData(prev => ({ ...prev, state, city: '' }));
        setCityInput('');
        setShowStateDropdown(false);
    };

    // City selection
    const handleCityChange = (e) => {
        const val = e.target.value;
        setCityInput(val);
        setFormData(prev => ({ ...prev, city: '' }));
        const pool = formData.state && INDIA_CITIES_BY_STATE[formData.state]
            ? INDIA_CITIES_BY_STATE[formData.state]
            : ALL_INDIA_CITIES;
        setCitySuggestions(val ? pool.filter(c => c.toLowerCase().includes(val.toLowerCase())) : pool.slice(0, 30));
        setShowCityDropdown(true);
    };
    const handleSelectCity = (city) => {
        setCityInput(city);
        setFormData(prev => ({ ...prev, city }));
        setShowCityDropdown(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.state) { setError('Please select a state.'); return; }
        if (!formData.city) { setError('Please select a city.'); return; }

        setLoading(true);
        try {
            await api.post('/auth/register/doctor', formData);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            setError(err?.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl p-10 max-w-sm w-full text-center shadow-2xl">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 size={32} className="text-green-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Registration Successful!</h2>
                    <p className="text-slate-500 text-sm">Your account is pending admin approval. Redirecting to login...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center p-4 py-10">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-8 text-white">
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                            <Stethoscope size={22} />
                        </div>
                        <span className="text-lg font-black tracking-tight">MediCare+</span>
                    </div>
                    <h1 className="text-2xl font-bold mt-3 mb-1">Doctor Registration</h1>
                    <p className="text-blue-100 text-sm">Create your professional account</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 text-sm">
                            <AlertCircle size={18} className="flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    {/* Name */}
                    <div className="grid grid-cols-2 gap-4">
                        {['firstName', 'lastName'].map(field => (
                            <div key={field}>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                                    {field === 'firstName' ? 'First Name' : 'Last Name'}
                                </label>
                                <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                                    <User size={16} className="text-slate-400 mr-3 flex-shrink-0" />
                                    <input
                                        type="text" name={field} value={formData[field]} onChange={handleChange} required
                                        placeholder={field === 'firstName' ? 'First' : 'Last'}
                                        className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Email</label>
                        <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                            <Mail size={16} className="text-slate-400 mr-3 flex-shrink-0" />
                            <input
                                type="email" name="email" value={formData.email} onChange={handleChange} required
                                placeholder="doctor@example.com"
                                className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Password</label>
                        <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                            <Lock size={16} className="text-slate-400 mr-3 flex-shrink-0" />
                            <input
                                type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} required
                                placeholder="Min 8 characters"
                                className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400"
                            />
                            <button type="button" onClick={() => setShowPassword(p => !p)} className="text-slate-400 hover:text-slate-600">
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* Phone & Experience */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Phone</label>
                            <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                                <Phone size={16} className="text-slate-400 mr-3 flex-shrink-0" />
                                <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                                    placeholder="+91 9999999999"
                                    className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Experience (Years)</label>
                            <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                                <input type="number" name="experience" value={formData.experience} onChange={handleChange} min="0" max="60"
                                    placeholder="e.g. 5"
                                    className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400" />
                            </div>
                        </div>
                    </div>

                    {/* Specialization & Consultation Fee */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Specialization</label>
                            <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                                <Stethoscope size={16} className="text-slate-400 mr-3 flex-shrink-0" />
                                <input type="text" name="specialization" value={formData.specialization} onChange={handleChange} required
                                    placeholder="e.g. Cardiologist"
                                    className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Consultation Fee (₹)</label>
                            <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                                <input type="number" name="consultationFee" value={formData.consultationFee} onChange={handleChange} min="0"
                                    placeholder="e.g. 500"
                                    className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400" />
                            </div>
                        </div>
                    </div>

                    {/* Hospital Name */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Hospital / Clinic Name</label>
                        <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                            <Building2 size={16} className="text-slate-400 mr-3 flex-shrink-0" />
                            <input type="text" name="hospitalName" value={formData.hospitalName} onChange={handleChange}
                                placeholder="e.g. Apollo Hospital"
                                className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400" />
                        </div>
                    </div>

                    {/* Address */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Clinic Address</label>
                        <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                            <MapPin size={16} className="text-slate-400 mr-3 flex-shrink-0" />
                            <input type="text" name="address" value={formData.address} onChange={handleChange}
                                placeholder="Street address"
                                className="bg-transparent focus:outline-none flex-1 text-slate-800 font-medium text-sm placeholder:text-slate-400" />
                        </div>
                    </div>

                    {/* State & City Dropdowns */}
                    <div className="grid grid-cols-2 gap-4">
                        <AutocompleteInput
                            label="State"
                            placeholder="Select state…"
                            icon={MapPin}
                            value={stateInput}
                            onChange={handleStateChange}
                            onSelect={handleSelectState}
                            suggestions={stateSuggestions}
                            show={showStateDropdown}
                            setShow={setShowStateDropdown}
                            locked={!!formData.state}
                        />
                        <AutocompleteInput
                            label="City"
                            placeholder={formData.state ? `Cities in ${formData.state}…` : 'Select city…'}
                            icon={MapPin}
                            value={cityInput}
                            onChange={handleCityChange}
                            onSelect={handleSelectCity}
                            suggestions={citySuggestions}
                            show={showCityDropdown}
                            setShow={setShowCityDropdown}
                            locked={!!formData.city}
                        />
                    </div>

                    {/* Availability */}
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative">
                            <input type="checkbox" name="isAvailable" className="sr-only peer"
                                checked={formData.isAvailable} onChange={handleChange} />
                            <div className="w-10 h-6 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4"></div>
                        </div>
                        <span className="text-sm text-slate-600 font-medium group-hover:text-blue-600 transition-colors">
                            Available for appointments
                        </span>
                    </label>

                    {/* Submit */}
                    <button type="submit" disabled={loading}
                        className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-600/25 active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2">
                        {loading ? 'Registering…' : (<><span>Create Account</span><ArrowRight size={18} /></>)}
                    </button>

                    <p className="text-center text-sm text-slate-500">
                        Already have an account?{' '}
                        <Link to="/login" className="text-blue-600 font-bold hover:underline">Sign In</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Register;
