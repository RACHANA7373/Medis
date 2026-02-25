import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Star, Shield, Clock, CheckCircle2, ArrowRight, Navigation, Loader2, Check, Building2, X, LogIn, UserPlus } from 'lucide-react';
import api from '../../services/api';
import { ALL_INDIA_CITIES } from '../../data/indiaLocations';
import { useAuth } from '../../context/AuthContext';

// Master list of all doctor specializations — independent of database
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

const Landing = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [searchFocused, setSearchFocused] = useState(false);

    // Location state
    const [locationInput, setLocationInput] = useState('');
    const [locationSelected, setLocationSelected] = useState(false);
    const [locationSuggestions, setLocationSuggestions] = useState([]);
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [selectedLat, setSelectedLat] = useState(null);
    const [selectedLon, setSelectedLon] = useState(null);

    // Doctor/specialization state
    const [doctorInput, setDoctorInput] = useState('');
    const [doctorSelected, setDoctorSelected] = useState(false);
    const [doctorSuggestions, setDoctorSuggestions] = useState([]);
    const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);

    // Search results state
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState(null);
    const [hasSearched, setHasSearched] = useState(false);

    // Login prompt modal state
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const [promptDoctorId, setPromptDoctorId] = useState(null);

    // Master data — independent of doctors table
    const allCities = ALL_INDIA_CITIES;
    const allSpecialties = MASTER_SPECIALIZATIONS;

    const locationRef = useRef(null);
    const doctorRef = useRef(null);
    const resultsRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (locationRef.current && !locationRef.current.contains(event.target)) {
                setShowLocationDropdown(false);
                if (!locationSelected && locationInput.length > 0) {
                    setLocationInput('');
                    setLocationSuggestions([]);
                }
            }
            if (doctorRef.current && !doctorRef.current.contains(event.target)) {
                setShowDoctorDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [locationInput, locationSelected]);

    // --- Location handlers ---
    const handleLocationChange = (e) => {
        const val = e.target.value;
        setLocationInput(val);
        setLocationSelected(false);
        setSelectedLat(null);
        setSelectedLon(null);
        if (val.length > 0) {
            setLocationSuggestions(allCities.filter(c => c.toLowerCase().includes(val.toLowerCase())));
        } else {
            setLocationSuggestions([]);
        }
        setShowLocationDropdown(true);
    };

    const handleSelectCity = (city) => {
        setLocationInput(city);
        setLocationSelected(true);
        setSelectedLat(null);
        setSelectedLon(null);
        setShowLocationDropdown(false);
    };

    const handleUseMyLocation = () => {
        setLoadingLocation(true);
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude, longitude } = pos.coords;
                setSelectedLat(latitude);
                setSelectedLon(longitude);
                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                    const data = await response.json();
                    const city = data.address?.city || data.address?.town || data.address?.village || 'Near Me';
                    setLocationInput(city);
                    setLocationSelected(true);
                } catch {
                    setLocationInput('Current Location');
                    setLocationSelected(true);
                } finally {
                    setLoadingLocation(false);
                    setShowLocationDropdown(false);
                }
            },
            () => {
                alert("Location access denied.");
                setLoadingLocation(false);
            }
        );
    };

    // --- Doctor/Specialization handlers ---
    const handleDoctorChange = (e) => {
        const val = e.target.value;
        setDoctorInput(val);
        setDoctorSelected(false);
        if (val.length > 0) {
            setDoctorSuggestions(allSpecialties.filter(s => s.toLowerCase().includes(val.toLowerCase())));
        } else {
            setDoctorSuggestions([]);
        }
        setShowDoctorDropdown(true);
    };

    const handleSelectDoctor = (spec) => {
        setDoctorInput(spec);
        setDoctorSelected(true);
        setShowDoctorDropdown(false);
    };

    // --- Search: fetches from backend, shows results on same page ---
    const handleSearch = async () => {
        if (!locationInput && !doctorInput) return;

        setSearchLoading(true);
        setSearchError(null);
        setHasSearched(true);
        setShowLocationDropdown(false);
        setShowDoctorDropdown(false);

        const params = new URLSearchParams();
        if (selectedLat && selectedLon) {
            params.append('lat', selectedLat);
            params.append('lon', selectedLon);
        } else if (locationSelected && locationInput) {
            params.append('city', locationInput);
        }
        if (doctorInput) {
            params.append('specialization', doctorInput);
        }

        try {
            const res = await api.get(`/doctors/search?${params.toString()}`);
            setSearchResults(res.data || []);
            // Scroll to results
            setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        } catch {
            setSearchError('Unable to fetch results. Please try again.');
            setSearchResults([]);
        } finally {
            setSearchLoading(false);
        }
    };

    // --- Booking flow: redirect to login if not authenticated ---
    const handleBookClick = (doctorId) => {
        const token = localStorage.getItem('token');
        const isLoggedIn = !!(user || token);

        if (!isLoggedIn) {
            navigate('/login');   // always send unauthenticated users to login
        } else {
            navigate(`/patient/book/${doctorId}`);
        }
    };

    const popularCities = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad'];
    const popularSpecialties = ['General Physician', 'Dentist', 'Dermatologist', 'Cardiologist', 'Gynecologist'];

    return (
        <div className="flex flex-col min-h-screen font-sans">

            {/* Login Required Modal */}
            {showLoginPrompt && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full relative">
                        <button
                            onClick={() => setShowLoginPrompt(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            <X size={20} />
                        </button>
                        <div className="text-center">
                            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
                                <LogIn size={28} className="text-blue-600" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Login Required</h3>
                            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                                To book an appointment, please login or create an account.
                            </p>
                            <div className="flex flex-col gap-3">
                                <Link
                                    to="/login"
                                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition flex items-center justify-center gap-2"
                                >
                                    <LogIn size={16} /> Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="w-full bg-white border-2 border-slate-200 text-slate-700 py-3 rounded-xl font-bold hover:border-blue-300 hover:text-blue-600 transition flex items-center justify-center gap-2"
                                >
                                    <UserPlus size={16} /> Create Account
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-32 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=2664&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-blue-900/50"></div>

                <div className="container mx-auto px-6 text-center relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-100 text-sm font-semibold mb-8 backdrop-blur-sm">
                        <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                        #1 Trusted Healthcare Platform
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight leading-tight">
                        Your Health, <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-white">Our Priority</span>
                    </h1>

                    <p className="text-lg md:text-xl text-blue-100 mb-12 max-w-2xl mx-auto leading-relaxed">
                        Connect with top-rated doctors, book appointments instantly, and manage your health records effortlessly.
                    </p>

                    {/* Search Bar */}
                    <div className={`bg-white p-2 rounded-2xl shadow-xl max-w-5xl mx-auto flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100 transition-all duration-300 ${searchFocused ? 'scale-[1.02] shadow-2xl ring-4 ring-blue-500/10' : ''}`}>

                        {/* Location Selector */}
                        <div className="relative flex-1 flex items-center px-4 py-4" ref={locationRef}>
                            <MapPin className="text-blue-500 mr-2 flex-shrink-0" size={20} />
                            <input
                                type="text"
                                placeholder="Search city..."
                                value={locationInput}
                                onChange={handleLocationChange}
                                onFocus={() => { setSearchFocused(true); setShowLocationDropdown(true); if (!locationInput) setLocationSuggestions([]); }}
                                onBlur={() => setSearchFocused(false)}
                                className="bg-transparent focus:outline-none w-full text-slate-700 font-semibold placeholder:font-normal placeholder:text-slate-400"
                                autoComplete="off"
                            />
                            {locationSelected && locationInput && <Check size={16} className="text-green-500 flex-shrink-0" />}

                            {showLocationDropdown && (
                                <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-2xl border border-slate-100 z-50 overflow-hidden" style={{ animation: 'dropdownFade 0.15s ease-out' }}>
                                    <button onClick={handleUseMyLocation} className="w-full flex items-center gap-3 px-4 py-4 hover:bg-blue-50 text-blue-600 font-bold border-b border-slate-100 transition-colors">
                                        {loadingLocation ? <Loader2 className="animate-spin" size={18} /> : <Navigation size={18} />}
                                        {loadingLocation ? 'Detecting...' : 'Use my location'}
                                    </button>
                                    <div className="max-h-60 overflow-y-auto">
                                        {(locationInput.length === 0 ? popularCities : locationSuggestions).length > 0 && (
                                            <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50">
                                                {locationInput.length === 0 ? 'Popular Cities' : 'Matching Cities'}
                                            </div>
                                        )}
                                        {(locationInput.length === 0 ? popularCities : locationSuggestions).map(city => (
                                            <div key={city} onMouseDown={(e) => { e.preventDefault(); handleSelectCity(city); }}
                                                className={`px-4 py-3 cursor-pointer flex items-center gap-3 font-medium transition-colors border-b border-slate-50 last:border-0 ${locationInput === city ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                                                {locationInput === city ? <Check size={15} className="text-blue-500" /> : <MapPin size={15} className="text-slate-300" />}
                                                {city}
                                            </div>
                                        ))}
                                        {locationInput.length > 0 && locationSuggestions.length === 0 && (
                                            <div className="px-4 py-3 text-sm text-slate-400 text-center">No cities match "{locationInput}"</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Specialization Search */}
                        <div className="relative flex-[1.5] flex items-center px-4 py-4" ref={doctorRef}>
                            <Search className="text-blue-500 mr-2 flex-shrink-0" size={20} />
                            <input
                                type="text"
                                placeholder="Search doctors, specializations..."
                                value={doctorInput}
                                onChange={handleDoctorChange}
                                onFocus={() => { setSearchFocused(true); setShowDoctorDropdown(true); if (!doctorInput) setDoctorSuggestions([]); }}
                                onBlur={() => setSearchFocused(false)}
                                className="bg-transparent focus:outline-none w-full text-slate-700 font-semibold placeholder:font-normal placeholder:text-slate-400"
                                autoComplete="off"
                            />
                            {doctorSelected && doctorInput && <Check size={16} className="text-green-500 flex-shrink-0" />}

                            {showDoctorDropdown && (
                                <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-2xl border border-slate-100 z-50 overflow-hidden" style={{ animation: 'dropdownFade 0.15s ease-out' }}>
                                    <div className="max-h-60 overflow-y-auto">
                                        {(doctorInput.length === 0 ? popularSpecialties : doctorSuggestions).length > 0 && (
                                            <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50">
                                                {doctorInput.length === 0 ? 'Popular Specialities' : 'Matching Specialities'}
                                            </div>
                                        )}
                                        {(doctorInput.length === 0 ? popularSpecialties : doctorSuggestions).map(spec => (
                                            <div key={spec} onMouseDown={(e) => { e.preventDefault(); handleSelectDoctor(spec); }}
                                                className={`px-4 py-3 cursor-pointer flex items-center gap-3 font-medium transition-colors border-b border-slate-50 last:border-0 ${doctorInput === spec ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                                                {doctorInput === spec ? <Check size={15} className="text-blue-500" /> : <Star size={15} className="text-yellow-400" />}
                                                {spec}
                                            </div>
                                        ))}
                                        {doctorInput.length > 0 && doctorSuggestions.length === 0 && (
                                            <div className="px-4 py-3 text-sm text-slate-400 text-center">No results for "{doctorInput}"</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleSearch}
                            className="bg-blue-600 text-white px-10 py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/30 active:scale-95 flex items-center justify-center gap-2 m-1"
                        >
                            {searchLoading ? <Loader2 size={18} className="animate-spin" /> : 'Search'}
                        </button>
                    </div>

                    <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm text-blue-200/80">
                        <span className="flex items-center gap-1"><CheckCircle2 size={14} /> Verified Doctors</span>
                        <span className="flex items-center gap-1"><CheckCircle2 size={14} /> Instant Booking</span>
                        <span className="flex items-center gap-1"><CheckCircle2 size={14} /> 24/7 Support</span>
                    </div>
                </div>
            </section>

            {/* ── SEARCH RESULTS (shown on same page after search) ── */}
            {hasSearched && (
                <section ref={resultsRef} className="py-16 bg-slate-50 border-t border-slate-100">
                    <div className="container mx-auto px-6">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800">
                                    {searchLoading ? 'Searching...' : `${searchResults.length} Doctor${searchResults.length !== 1 ? 's' : ''} Found`}
                                </h2>
                                {(locationInput || doctorInput) && (
                                    <p className="text-slate-500 text-sm mt-1">
                                        {doctorInput && <span className="font-semibold text-blue-600">{doctorInput}</span>}
                                        {doctorInput && locationInput && ' · '}
                                        {locationInput && <span>{locationInput}</span>}
                                    </p>
                                )}
                            </div>
                            {!user && (
                                <div className="hidden md:flex items-center gap-2 text-sm text-slate-500 bg-white px-4 py-2 rounded-xl border border-slate-100">
                                    <LogIn size={14} className="text-blue-500" />
                                    <span><Link to="/login" className="text-blue-600 font-bold hover:underline">Login</Link> to book appointments</span>
                                </div>
                            )}
                        </div>

                        {searchLoading && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[1, 2, 3, 4, 5, 6].map(i => (
                                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 animate-pulse">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-14 h-14 bg-slate-200 rounded-2xl flex-shrink-0"></div>
                                            <div className="flex-1 space-y-2">
                                                <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                                                <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                                            <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                                        </div>
                                        <div className="h-10 bg-slate-200 rounded-xl mt-5"></div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {!searchLoading && searchError && (
                            <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl text-center">
                                {searchError}
                            </div>
                        )}

                        {!searchLoading && !searchError && searchResults.length === 0 && (
                            <div className="bg-white p-16 rounded-3xl border border-dashed border-slate-200 text-center">
                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Search size={28} className="text-slate-300" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-700 mb-1">No doctors found</h3>
                                <p className="text-slate-400 text-sm">Try a different city or specialization.</p>
                            </div>
                        )}

                        {!searchLoading && !searchError && searchResults.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {searchResults.map(doctor => (
                                    <div key={doctor.id} className="bg-white rounded-2xl border border-slate-100 hover:border-blue-100 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300 overflow-hidden group">
                                        <div className="p-6">
                                            {/* Avatar + Name */}
                                            <div className="flex items-center gap-4 mb-5">
                                                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex-shrink-0 flex items-center justify-center text-blue-700 font-bold text-lg group-hover:bg-blue-100 transition-colors">
                                                    {doctor.firstName?.[0]}{doctor.lastName?.[0]}
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="font-bold text-slate-800 truncate">
                                                        Dr. {doctor.firstName} {doctor.lastName}
                                                    </h3>
                                                    <span className="text-blue-600 text-xs font-bold uppercase tracking-wide">
                                                        {doctor.specialization || 'General Physician'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Limited info only */}
                                            <div className="space-y-2.5">
                                                {doctor.hospitalName && (
                                                    <div className="flex items-center gap-2.5 text-sm text-slate-500">
                                                        <Building2 size={15} className="text-slate-350 flex-shrink-0" />
                                                        <span className="truncate font-medium">{doctor.hospitalName}</span>
                                                    </div>
                                                )}
                                                {(doctor.city || doctor.state) && (
                                                    <div className="flex items-center gap-2.5 text-sm text-slate-500">
                                                        <MapPin size={15} className="text-slate-350 flex-shrink-0" />
                                                        <span className="truncate font-medium">
                                                            {[doctor.city, doctor.state].filter(Boolean).join(', ')}
                                                        </span>
                                                    </div>
                                                )}
                                                {doctor.isAvailable && (
                                                    <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold">
                                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                                        Available
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Book button — login check */}
                                        <div className="px-6 pb-6">
                                            <button
                                                onClick={() => handleBookClick(doctor.id)}
                                                className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition active:scale-95 shadow-lg shadow-blue-600/15"
                                            >
                                                Book Appointment
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Features */}
            <section className="py-24 bg-white">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Choose MediCare+</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">We provide the best healthcare services with top-notch technology and experienced professionals.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { icon: Star, color: "text-blue-600", bg: "bg-blue-50", title: "Quality Healthcare", desc: "Connect with top-rated doctors and verified clinics for the best care." },
                            { icon: Shield, color: "text-emerald-600", bg: "bg-emerald-50", title: "Secure & Private", desc: "Your health records are encrypted and 100% secure with us." },
                            { icon: Clock, color: "text-violet-600", bg: "bg-violet-50", title: "24/7 Support", desc: "Round-the-clock support for all your medical needs and emergencies." }
                        ].map((feature, idx) => (
                            <div key={idx} className="p-8 rounded-3xl border border-slate-100 hover:border-blue-100 bg-white hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 group">
                                <div className={`w-16 h-16 ${feature.bg} ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                    <feature.icon size={32} strokeWidth={1.5} />
                                </div>
                                <h3 className="text-xl font-bold mb-3 text-slate-800">{feature.title}</h3>
                                <p className="text-slate-500 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Popular Specialties */}
            <section className="py-24 bg-slate-50">
                <div className="container mx-auto px-6">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900 mb-2">Popular Specialties</h2>
                            <p className="text-slate-500">Consult with experts in various fields</p>
                        </div>
                        <button onClick={() => { setDoctorInput(''); setHasSearched(false); }} className="text-blue-600 font-semibold flex items-center hover:underline">
                            View All <ArrowRight size={16} className="ml-2" />
                        </button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        {[
                            { name: 'Dentist', img: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&q=80&w=200' },
                            { name: 'Cardiologist', img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=200' },
                            { name: 'Dermatologist', img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=200' },
                            { name: 'Pediatrician', img: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&q=80&w=200' },
                            { name: 'Neurologist', img: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=200' },
                            { name: 'Orthopedic Surgeon', img: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=200' }
                        ].map((spec) => (
                            <div key={spec.name} onClick={() => { setDoctorInput(spec.name); setDoctorSelected(true); handleSearch(); }}
                                className="bg-white p-4 rounded-2xl shadow-sm hover:shadow-lg transition-all border border-slate-100 hover:-translate-y-1 cursor-pointer group text-center">
                                <div className="w-20 h-20 mx-auto rounded-full overflow-hidden mb-4 border-2 border-slate-100 group-hover:border-blue-500 transition-colors">
                                    <img src={spec.img} alt={spec.name} className="w-full h-full object-cover" />
                                </div>
                                <h4 className="font-bold text-slate-700 group-hover:text-blue-600 transition-colors text-sm">{spec.name}</h4>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-24 bg-white">
                <div className="container mx-auto px-6">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-12 md:p-20 text-center text-white overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                        <h2 className="text-3xl md:text-5xl font-bold mb-6 relative z-10">Ready to prioritize your health?</h2>
                        <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto relative z-10">
                            Join thousands of satisfied patients who trust MediCare+ for their healthcare needs.
                        </p>
                        <div className="relative z-10 flex justify-center gap-4">
                            <Link to="/register" className="bg-white text-blue-600 px-8 py-4 rounded-xl font-bold hover:bg-blue-50 transition shadow-lg active:scale-95">
                                Get Started Now
                            </Link>
                            <Link to="/login" className="bg-transparent border border-blue-400 text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-600/50 transition active:scale-95">
                                Login
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <style>{`
                @keyframes dropdownFade {
                    from { opacity: 0; transform: translateY(-6px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default Landing;
