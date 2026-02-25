import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { Search, MapPin, Star, CheckCircle2, AlertCircle, Building2, SlidersHorizontal, ChevronDown, Check, X } from 'lucide-react';
import { ALL_INDIA_CITIES } from '../../data/indiaLocations';

// Same master list as Landing page
const MASTER_SPECIALIZATIONS = [
    'General Physician', 'Family Medicine', 'Internal Medicine',
    'Cardiologist', 'Cardiothoracic Surgeon',
    'Dermatologist', 'Cosmetologist',
    'Neurologist', 'Neurosurgeon', 'Psychiatrist', 'Psychologist',
    'Orthopedic Surgeon', 'Physiotherapist', 'Rheumatologist',
    'Pediatrician', 'Neonatologist',
    'Gynecologist', 'Obstetrician', 'Fertility Specialist',
    'Dentist', 'Orthodontist', 'Oral Surgeon', 'Periodontist', 'Endodontist',
    'Ophthalmologist', 'Optometrist',
    'ENT Specialist', 'Audiologist',
    'Gastroenterologist', 'Hepatologist', 'Colorectal Surgeon',
    'Urologist', 'Nephrologist', 'Andrologist',
    'Endocrinologist', 'Diabetologist', 'Thyroid Specialist',
    'Pulmonologist', 'Respiratory Medicine',
    'Oncologist', 'Surgical Oncologist', 'Radiation Oncologist', 'Hematologist',
    'Plastic Surgeon', 'Reconstructive Surgeon',
    'Vascular Surgeon', 'General Surgeon',
    'Radiologist', 'Sonologist',
    'Pathologist', 'Microbiologist',
    'Anesthesiologist', 'Pain Management Specialist',
    'Sports Medicine', 'Podiatrist',
    'Allergist', 'Immunologist',
    'Geriatrician', 'Palliative Care',
    'Homeopath', 'Ayurveda', 'Naturopath', 'Sexologist',
    'Dietitian', 'Nutritionist',
].sort();

const Doctors = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // ── Search bar state ──
    const [cityInput, setCityInput] = useState('');
    const [citySelected, setCitySelected] = useState(false);
    const [citySuggestions, setCitySuggestions] = useState([]);
    const [showCityDropdown, setShowCityDropdown] = useState(false);

    const [specInput, setSpecInput] = useState('');
    const [specSelected, setSpecSelected] = useState(false);
    const [specSuggestions, setSpecSuggestions] = useState([]);
    const [showSpecDropdown, setShowSpecDropdown] = useState(false);

    const cityRef = useRef(null);
    const specRef = useRef(null);

    // ── Results state ──
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [sortBy, setSortBy] = useState('DEFAULT');
    const [filterAvailable, setFilterAvailable] = useState(false);

    // Close dropdowns on outside click
    useEffect(() => {
        const handler = (e) => {
            if (cityRef.current && !cityRef.current.contains(e.target)) setShowCityDropdown(false);
            if (specRef.current && !specRef.current.contains(e.target)) setShowSpecDropdown(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // Seed inputs from URL params on first load
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const city = params.get('city') || '';
        const spec = params.get('specialization') || '';
        setCityInput(city);
        setCitySelected(!!city);
        setSpecInput(spec);
        setSpecSelected(!!spec);
    }, []);

    // ── Fetch doctors when URL params change ──
    const fetchDoctors = (searchStr) => {
        setLoading(true);
        setError(null);
        api.get(`/doctors/search${searchStr}`)
            .then(res => setDoctors(res.data || []))
            .catch(() => setError('Failed to load doctors. Please check your connection.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchDoctors(location.search);
    }, [location.search]);

    // ── Search handler: update URL → triggers fetch ──
    const handleSearch = () => {
        const params = new URLSearchParams();
        if (cityInput) params.append('city', cityInput);
        if (specInput) params.append('specialization', specInput);
        navigate(`/patient/doctors?${params.toString()}`);
    };

    const handleClearSearch = () => {
        setCityInput(''); setCitySelected(false);
        setSpecInput(''); setSpecSelected(false);
        navigate('/patient/doctors');
    };

    // ── City dropdown handlers ──
    const handleCityChange = (e) => {
        const val = e.target.value;
        setCityInput(val);
        setCitySelected(false);
        setCitySuggestions(val ? ALL_INDIA_CITIES.filter(c => c.toLowerCase().includes(val.toLowerCase())) : ALL_INDIA_CITIES.slice(0, 10));
        setShowCityDropdown(true);
    };
    const handleSelectCity = (city) => {
        setCityInput(city);
        setCitySelected(true);
        setShowCityDropdown(false);
    };

    // ── Specialization dropdown handlers ──
    const handleSpecChange = (e) => {
        const val = e.target.value;
        setSpecInput(val);
        setSpecSelected(false);
        setSpecSuggestions(val ? MASTER_SPECIALIZATIONS.filter(s => s.toLowerCase().includes(val.toLowerCase())) : MASTER_SPECIALIZATIONS.slice(0, 10));
        setShowSpecDropdown(true);
    };
    const handleSelectSpec = (spec) => {
        setSpecInput(spec);
        setSpecSelected(true);
        setShowSpecDropdown(false);
    };

    // ── Client-side sort/filter ──
    let processedDoctors = [...doctors];
    if (filterAvailable) processedDoctors = processedDoctors.filter(d => d.isAvailable);
    if (sortBy === 'FEE_ASC') processedDoctors.sort((a, b) => (a.consultationFee || 0) - (b.consultationFee || 0));
    else if (sortBy === 'FEE_DESC') processedDoctors.sort((a, b) => (b.consultationFee || 0) - (a.consultationFee || 0));
    else if (sortBy === 'EXPERIENCE') processedDoctors.sort((a, b) => (parseInt(b.experience) || 0) - (parseInt(a.experience) || 0));

    const LoadingSkeleton = () => (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-6 animate-pulse">
            <div className="w-24 h-24 bg-slate-200 rounded-2xl flex-shrink-0"></div>
            <div className="flex-1 space-y-3 pt-2">
                <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                <div className="h-3 bg-slate-200 rounded w-1/4"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                <div className="h-8 bg-slate-200 rounded w-1/4 mt-4"></div>
            </div>
        </div>
    );

    const hasActiveSearch = cityInput || specInput;

    return (
        <div className="font-sans max-w-7xl mx-auto px-4 py-8">

            {/* ── Search Bar ── */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800 mb-5">Find Doctors</h1>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2 flex flex-col md:flex-row gap-2">

                    {/* City */}
                    <div className="relative flex-1" ref={cityRef}>
                        <div className="flex items-center px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors">
                            <MapPin size={18} className="text-blue-500 mr-2 flex-shrink-0" />
                            <input
                                type="text"
                                placeholder="Search by city..."
                                value={cityInput}
                                onChange={handleCityChange}
                                onFocus={() => {
                                    setCitySuggestions(cityInput ? ALL_INDIA_CITIES.filter(c => c.toLowerCase().includes(cityInput.toLowerCase())) : ALL_INDIA_CITIES.slice(0, 10));
                                    setShowCityDropdown(true);
                                }}
                                className="bg-transparent focus:outline-none w-full text-slate-700 font-medium placeholder:text-slate-400 text-sm"
                                autoComplete="off"
                            />
                            {citySelected && cityInput
                                ? <Check size={15} className="text-green-500 flex-shrink-0" />
                                : <ChevronDown size={14} className={`text-slate-400 flex-shrink-0 transition-transform ${showCityDropdown ? 'rotate-180' : ''}`} />
                            }
                        </div>

                        {showCityDropdown && (
                            <div className="absolute top-full left-0 w-full mt-1 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden">
                                <div className="px-3 py-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50 border-b border-slate-100">
                                    {cityInput ? 'Matching Cities' : 'Popular Cities'}
                                </div>
                                <div className="max-h-52 overflow-y-auto">
                                    {citySuggestions.map(city => (
                                        <div key={city} onMouseDown={(e) => { e.preventDefault(); handleSelectCity(city); }}
                                            className={`px-4 py-3 cursor-pointer flex items-center gap-3 text-sm font-medium transition-colors ${cityInput === city ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                                            {cityInput === city ? <Check size={14} className="text-blue-500" /> : <MapPin size={14} className="text-slate-300" />}
                                            {city}
                                        </div>
                                    ))}
                                    {cityInput && citySuggestions.length === 0 && (
                                        <div className="px-4 py-3 text-sm text-slate-400 text-center">No cities match "{cityInput}"</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="hidden md:block w-px bg-slate-100 my-1"></div>

                    {/* Specialization */}
                    <div className="relative flex-1" ref={specRef}>
                        <div className="flex items-center px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors">
                            <Search size={18} className="text-blue-500 mr-2 flex-shrink-0" />
                            <input
                                type="text"
                                placeholder="Doctor type / specialization..."
                                value={specInput}
                                onChange={handleSpecChange}
                                onFocus={() => {
                                    setSpecSuggestions(specInput ? MASTER_SPECIALIZATIONS.filter(s => s.toLowerCase().includes(specInput.toLowerCase())) : MASTER_SPECIALIZATIONS.slice(0, 10));
                                    setShowSpecDropdown(true);
                                }}
                                className="bg-transparent focus:outline-none w-full text-slate-700 font-medium placeholder:text-slate-400 text-sm"
                                autoComplete="off"
                            />
                            {specSelected && specInput
                                ? <Check size={15} className="text-green-500 flex-shrink-0" />
                                : <ChevronDown size={14} className={`text-slate-400 flex-shrink-0 transition-transform ${showSpecDropdown ? 'rotate-180' : ''}`} />
                            }
                        </div>

                        {showSpecDropdown && (
                            <div className="absolute top-full left-0 w-full mt-1 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden">
                                <div className="px-3 py-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50 border-b border-slate-100">
                                    {specInput ? 'Matching Types' : 'Popular Specializations'}
                                </div>
                                <div className="max-h-52 overflow-y-auto">
                                    {specSuggestions.map(spec => (
                                        <div key={spec} onMouseDown={(e) => { e.preventDefault(); handleSelectSpec(spec); }}
                                            className={`px-4 py-3 cursor-pointer flex items-center gap-3 text-sm font-medium transition-colors ${specInput === spec ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                                            {specInput === spec ? <Check size={14} className="text-blue-500" /> : <Star size={14} className="text-yellow-400" />}
                                            {spec}
                                        </div>
                                    ))}
                                    {specInput && specSuggestions.length === 0 && (
                                        <div className="px-4 py-3 text-sm text-slate-400 text-center">No results for "{specInput}"</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-2 p-1">
                        {hasActiveSearch && (
                            <button onClick={handleClearSearch}
                                className="px-4 py-3 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition flex items-center gap-1 text-sm font-semibold">
                                <X size={14} /> Clear
                            </button>
                        )}
                        <button onClick={handleSearch}
                            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 active:scale-95 flex items-center gap-2 text-sm">
                            <Search size={16} /> Search
                        </button>
                    </div>
                </div>

                {/* Active search pills */}
                {hasActiveSearch && (
                    <div className="flex flex-wrap gap-2 mt-3">
                        {cityInput && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100">
                                <MapPin size={12} /> {cityInput}
                            </span>
                        )}
                        {specInput && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100">
                                <Search size={12} /> {specInput}
                            </span>
                        )}
                        <span className="text-slate-400 text-xs self-center font-medium">
                            {loading ? 'Searching...' : `${processedDoctors.length} result${processedDoctors.length !== 1 ? 's' : ''}`}
                        </span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Filters Sidebar */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 sticky top-24">
                        <div className="flex items-center gap-2 font-bold text-slate-800 mb-6 pb-4 border-b border-slate-50">
                            <SlidersHorizontal size={18} className="text-blue-600" />
                            Filters & Sort
                        </div>

                        <div className="mb-6">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Sort By</h4>
                            <select
                                value={sortBy}
                                onChange={e => setSortBy(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:outline-none focus:border-blue-500 appearance-none transition-all"
                            >
                                <option value="DEFAULT">Default</option>
                                <option value="FEE_ASC">Price: Low to High</option>
                                <option value="FEE_DESC">Price: High to Low</option>
                                <option value="EXPERIENCE">Most Experienced</option>
                            </select>
                        </div>

                        <div className="mb-6">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Availability</h4>
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className="relative">
                                    <input type="checkbox" className="sr-only peer" checked={filterAvailable} onChange={e => setFilterAvailable(e.target.checked)} />
                                    <div className="w-10 h-6 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4"></div>
                                </div>
                                <span className="text-sm text-slate-600 font-medium group-hover:text-blue-600 transition-colors">Available Only</span>
                            </label>
                        </div>

                        <div className="pt-4 border-t border-slate-50">
                            <button onClick={handleClearSearch} className="w-full py-3 text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                                Clear All Filters
                            </button>
                        </div>
                    </div>
                </div>

                {/* Doctor List */}
                <div className="lg:col-span-3 space-y-6">
                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <AlertCircle size={20} />
                                <span className="font-medium">{error}</span>
                            </div>
                            <button onClick={() => fetchDoctors(location.search)} className="text-sm font-bold underline">Retry</button>
                        </div>
                    )}

                    {loading ? (
                        <>{[1, 2, 3].map(i => <LoadingSkeleton key={i} />)}</>
                    ) : processedDoctors.length === 0 ? (
                        <div className="bg-white p-20 rounded-3xl shadow-sm border border-dashed border-slate-200 text-center">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Search size={40} className="text-slate-300" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-700 mb-2">No doctors found</h3>
                            <p className="text-slate-400 max-w-sm mx-auto">
                                Try a different city or specialization.
                            </p>
                            <button onClick={handleClearSearch}
                                className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-600/20">
                                Browse All Doctors
                            </button>
                        </div>
                    ) : (
                        processedDoctors.map(doctor => (
                            <div key={doctor.id} onClick={() => navigate(`/patient/doctors/${doctor.id}`)}
                                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 hover:border-blue-100 transition-all duration-300 group flex flex-col md:flex-row gap-6 cursor-pointer">
                                <div className="w-24 h-24 md:w-32 md:h-32 bg-blue-50 rounded-2xl flex-shrink-0 flex items-center justify-center text-blue-700 font-bold text-3xl group-hover:bg-blue-100 transition-colors relative overflow-hidden">
                                    {doctor.firstName?.[0]}{doctor.lastName?.[0]}
                                    <div className="absolute inset-0 bg-gradient-to-t from-blue-600/5 to-transparent"></div>
                                </div>

                                <div className="flex-1 pt-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
                                                Dr. {doctor.firstName} {doctor.lastName}
                                            </h3>
                                            <div className="flex items-center gap-2">
                                                <span className="text-blue-600 font-bold text-xs uppercase tracking-wider px-2 py-1 bg-blue-50 rounded-md">
                                                    {doctor.specialization || 'General Physician'}
                                                </span>
                                                <span className="text-slate-400 text-xs font-semibold">•</span>
                                                <span className="text-slate-500 text-xs font-semibold">
                                                    {doctor.experience || '0'} Years Exp.
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-yellow-50 px-3 py-1.5 rounded-xl border border-yellow-100">
                                            <Star size={16} className="fill-yellow-400 text-yellow-400 mr-1.5" />
                                            <span className="text-yellow-700 font-bold">4.8</span>
                                        </div>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        {doctor.hospitalName && (
                                            <div className="flex items-center gap-2.5 text-slate-500 text-sm">
                                                <Building2 size={16} className="text-slate-400" />
                                                <span className="font-medium text-slate-600">{doctor.hospitalName}</span>
                                            </div>
                                        )}
                                        {doctor.city && (
                                            <div className="flex items-center gap-2.5 text-slate-500 text-sm">
                                                <MapPin size={16} className="text-slate-400" />
                                                <span className="font-medium text-slate-600">{doctor.city}{doctor.state ? `, ${doctor.state}` : ''}</span>
                                            </div>
                                        )}
                                        {doctor.isAvailable && (
                                            <div className="flex items-center gap-2.5 text-emerald-600 text-sm font-bold">
                                                <CheckCircle2 size={16} />
                                                <span>Available for Consultation</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-5 border-t border-slate-50">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Consultation Fee</span>
                                            <span className="text-2xl font-bold text-slate-900">
                                                ₹{doctor.consultationFee || '0'}
                                            </span>
                                        </div>
                                        <button
                                            onClick={e => { e.stopPropagation(); navigate(`/patient/book/${doctor.id}`); }}
                                            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/20 active:scale-95">
                                            Book Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Doctors;
