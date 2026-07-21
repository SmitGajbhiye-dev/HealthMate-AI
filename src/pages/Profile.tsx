import { useState, useEffect, FormEvent } from 'react';
import { useApp } from '../context/AppContext';
import { Save, User, ShieldCheck, HeartPulse, UserCircle2, Key, Info, Languages, Camera, Upload } from 'lucide-react';
import UserAvatar, { AVATAR_PRESETS } from '../components/UserAvatar';

export interface ProfileProps {
  onNavigate?: (pageId: string) => void;
}

export default function Profile({ onNavigate }: ProfileProps) {
  const { profile, updateProfile, t, language, setLanguage } = useApp();
  
  // State for form inputs
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [allergies, setAllergies] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactNumber, setEmergencyContactNumber] = useState('');
  const [customGeminiApiKey, setCustomGeminiApiKey] = useState('');
  const [profilePicUrl, setProfilePicUrl] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Hydrate state when profile loads
  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setAge(profile.age || '');
      setGender(profile.gender || '');
      setBloodGroup(profile.bloodGroup || '');
      setHeight(profile.height || '');
      setWeight(profile.weight || '');
      setMedicalConditions(profile.medicalConditions || '');
      setAllergies(profile.allergies || '');
      setEmergencyContactName(profile.emergencyContactName || '');
      setEmergencyContactNumber(profile.emergencyContactNumber || '');
      setCustomGeminiApiKey(profile.customGeminiApiKey || '');
      setProfilePicUrl(profile.profilePicUrl || '');
    }
  }, [profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    if (!fullName) {
      setError('Full Name is required.');
      setLoading(false);
      return;
    }

    try {
      await updateProfile({
        fullName,
        age,
        gender,
        bloodGroup,
        height,
        weight,
        medicalConditions,
        allergies,
        emergencyContactName,
        emergencyContactNumber,
        customGeminiApiKey,
        profilePicUrl
      });
      setSuccess(true);
      // Automatically clear success banner after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
      
      // Redirect to dashboard after 1 second so the user can see the success banner
      if (onNavigate) {
        setTimeout(() => {
          onNavigate('dashboard');
        }, 1000);
      }
    } catch (err: any) {
      console.error('Error saving profile:', err);
      setError('Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file. (कृपया फक्त फोटो निवडा)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 120;
        const MAX_HEIGHT = 120;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.85);
          setProfilePicUrl(compressedBase64);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const isProfileIncomplete = profile && (!profile.age || !profile.gender);

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-80px)] pb-20 dark:bg-zinc-950 dark:text-zinc-100">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white py-10 px-4 shadow-inner text-center">
        <div className="max-w-4xl mx-auto">
          <UserCircle2 className="w-14 h-14 mx-auto mb-2 text-emerald-200 fill-emerald-800" />
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight">{t('profile')}</h1>
          <p className="text-sm text-emerald-100 font-semibold mt-1 max-w-lg mx-auto leading-relaxed">
            Update your personal health details, preferred language, and custom API key.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-8">
        
        {/* Onboarding / Profile Required Notice */}
        {isProfileIncomplete && (
          <div className="mb-6 p-5 bg-amber-50 border-4 border-amber-500 text-amber-900 rounded-2xl font-bold text-sm md:text-base flex flex-col md:flex-row gap-4 items-center dark:bg-amber-950/20 dark:border-amber-900 dark:text-amber-400">
            <span className="text-3xl animate-bounce">👋</span>
            <div className="text-center md:text-left space-y-0.5">
              <h4 className="font-black uppercase tracking-wide text-amber-950 dark:text-amber-300">
                Welcome to HealthMate AI! (तुमचे स्वागत आहे!)
              </h4>
              <p className="text-xs md:text-sm text-amber-800 dark:text-amber-400">
                Please complete your basic details (Age & Gender) to customize your medical advice and activate your dashboard!
              </p>
            </div>
          </div>
        )}

        {/* Alerts */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border-2 border-emerald-500 text-emerald-800 rounded-2xl font-bold text-sm md:text-base flex gap-3 items-center dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-400">
            <span>✅</span>
            <p>Profile Saved Successfully! (प्रोफाइल सुरक्षित केली!)</p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-500 text-red-800 rounded-2xl font-bold text-sm md:text-base flex gap-3 items-center dark:bg-red-950/20 dark:border-red-900 dark:text-red-400">
            <span>⚠️</span>
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">

          {/* Profile Picture Card */}
          <div className="bg-white rounded-2xl p-5 md:p-6 border border-gray-200 shadow-sm dark:bg-zinc-900 dark:border-zinc-800 flex flex-col sm:flex-row gap-6 items-center">
            <div className="relative group shrink-0">
              <UserAvatar profilePicUrl={profilePicUrl} fullName={fullName} className="w-24 h-24 text-3xl" />
              <label htmlFor="custom-avatar-file" className="absolute inset-0 bg-black/40 text-white flex flex-col items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer text-xs font-bold text-center p-1">
                <Camera className="w-5 h-5 mb-0.5" />
                <span>Upload</span>
              </label>
              <input 
                id="custom-avatar-file"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
            
            <div className="flex-1 w-full text-center sm:text-left space-y-3.5">
              <div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white uppercase tracking-tight">
                  Choose your Profile Icon (प्रोफाइल चित्र निवडा)
                </h3>
                <p className="text-xs text-gray-500 font-semibold dark:text-zinc-400">
                  Select a health/wellness preset or upload your own photo!
                </p>
              </div>
              
              <div className="flex flex-wrap justify-center sm:justify-start gap-2.5 items-center">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setProfilePicUrl(preset.id)}
                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${preset.bg} flex items-center justify-center text-lg shadow-sm cursor-pointer transition-all hover:scale-110 active:scale-95 ${
                      profilePicUrl === preset.id ? 'ring-4 ring-emerald-500 ring-offset-2 dark:ring-offset-zinc-900' : ''
                    }`}
                    title={preset.label}
                  >
                    {preset.emoji}
                  </button>
                ))}
                
                <label
                  htmlFor="custom-avatar-file-btn"
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 flex items-center justify-center text-gray-600 dark:text-zinc-300 shadow-sm cursor-pointer transition-all hover:scale-110 active:scale-95 border border-dashed border-gray-300 dark:border-zinc-750"
                  title="Upload Custom Image"
                >
                  <Upload className="w-4 h-4" />
                </label>
                <input 
                  id="custom-avatar-file-btn"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                
                {profilePicUrl && (
                  <button
                    type="button"
                    onClick={() => setProfilePicUrl('')}
                    className="px-2.5 py-1 text-xs font-black text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg flex items-center justify-center cursor-pointer transition-colors border border-red-200/55 dark:border-red-950/30"
                  >
                    Reset Icon
                  </button>
                )}
              </div>
            </div>
          </div>
          
          {/* Preferred Language Settings Card */}
          <div className="bg-white rounded-2xl p-5 md:p-6 border border-gray-200 shadow-sm dark:bg-zinc-900 dark:border-zinc-800 space-y-4">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-3.5 dark:border-zinc-800">
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg dark:bg-indigo-950/30">
                <Languages className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-lg text-gray-900 dark:text-white uppercase tracking-tight">
                {t('preferredLanguageLabel')}
              </h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {[
                { code: 'en', label: 'English', sub: 'English Language' },
                { code: 'hi', label: 'हिन्दी', sub: 'Hindi Language' },
                { code: 'mr', label: 'मराठी', sub: 'Marathi Language' }
              ].map((langOpt) => {
                const isSelected = language === langOpt.code;
                return (
                  <button
                    key={langOpt.code}
                    id={`profile-lang-select-${langOpt.code}`}
                    type="button"
                    onClick={() => setLanguage(langOpt.code as 'en'|'hi'|'mr')}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-400 shadow-sm scale-[1.01]'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-700 dark:border-zinc-800 dark:hover:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    <div>
                      <span className="font-extrabold text-sm block">{langOpt.label}</span>
                      <span className="text-[11px] font-semibold text-gray-500 block dark:text-zinc-400">{langOpt.sub}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personal Medical Information Card */}
          <div className="bg-white rounded-2xl p-5 md:p-6 border border-gray-200 shadow-sm dark:bg-zinc-900 dark:border-zinc-800 space-y-5">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-3.5 dark:border-zinc-800">
              <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg dark:bg-emerald-950/30">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-lg text-gray-900 dark:text-white uppercase tracking-tight">
                {t('personalDetails')}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                  {t('authFullName')} *
                </label>
                <input
                  id="profile-name"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  required
                />
              </div>

              {/* Age */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                  {t('age')} *
                </label>
                <input
                  id="profile-age"
                  type="number"
                  placeholder="e.g. 62"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3.5 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  required
                />
              </div>

              {/* Gender */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                  {t('gender')} *
                </label>
                <select
                  id="profile-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3.5 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white cursor-pointer"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male / पुरुष / पुरुष</option>
                  <option value="Female">Female / महिला / स्त्री</option>
                  <option value="Other">Other / अन्य / इतर</option>
                </select>
              </div>

              {/* Blood Group */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                  {t('bloodGroup')}
                </label>
                <input
                  id="profile-blood"
                  type="text"
                  placeholder="e.g. O+"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3.5 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                />
              </div>

              {/* Height & Weight */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                  {t('height')} / {t('weight')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    id="profile-height"
                    type="text"
                    placeholder="Height (cm)"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full px-3 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  />
                  <input
                    id="profile-weight"
                    type="text"
                    placeholder="Weight (kg)"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full px-3 py-3 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  />
                </div>
              </div>

              {/* Existing Illnesses */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                  {t('medicalConditions')}
                </label>
                <textarea
                  id="profile-conditions"
                  rows={2}
                  placeholder="e.g. High Blood Pressure, Diabetes (शुगर, रक्तचाप)"
                  value={medicalConditions}
                  onChange={(e) => setMedicalConditions(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                />
              </div>

              {/* Allergies */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                  {t('allergies')}
                </label>
                <textarea
                  id="profile-allergies"
                  rows={2}
                  placeholder="e.g. Penicillin, Peanuts (दवा या खाने से एलर्जी)"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border-2 border-gray-200 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                />
              </div>

            </div>
          </div>

          {/* Emergency Contact Card */}
          <div className="bg-white rounded-2xl p-5 md:p-6 border-2 border-red-100 shadow-sm dark:bg-zinc-900 dark:border-red-950/20 space-y-5">
            <div className="flex items-center gap-3 border-b border-red-50 pb-3.5 dark:border-zinc-800">
              <div className="p-1.5 bg-red-50 text-red-600 rounded-lg dark:bg-red-950/30">
                <User className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-lg text-red-900 dark:text-red-400 uppercase tracking-tight">
                Emergency contact details (तात्काळ संपर्क माहिती)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Emergency Contact Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-red-800 dark:text-red-300 uppercase tracking-wider">
                  {t('emergencyContactName')}
                </label>
                <input
                  id="profile-emergency-name"
                  type="text"
                  placeholder="e.g. Son, Daughter, Spouse (नातेवाईक)"
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  className="w-full px-3.5 py-3 bg-gray-50 border-2 border-gray-200 focus:border-red-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                />
              </div>

              {/* Emergency Contact Phone */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-red-800 dark:text-red-300 uppercase tracking-wider">
                  {t('emergencyContactNumber')}
                </label>
                <input
                  id="profile-emergency-phone"
                  type="tel"
                  placeholder="e.g. +91 9876543210"
                  value={emergencyContactNumber}
                  onChange={(e) => setEmergencyContactNumber(e.target.value)}
                  className="w-full px-3.5 py-3 bg-gray-50 border-2 border-gray-200 focus:border-red-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                />
              </div>

            </div>
          </div>

          {/* AI Settings / Gemini Key Card */}
          <div className="bg-white rounded-2xl p-5 md:p-6 border border-gray-200 shadow-sm dark:bg-zinc-900 dark:border-zinc-800 space-y-4">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-3.5 dark:border-zinc-800">
              <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg dark:bg-amber-950/30">
                <Key className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-lg text-gray-900 dark:text-white uppercase tracking-tight">
                {t('geminiKeyTitle')}
              </h3>
            </div>

            <p className="text-xs font-semibold text-gray-500 dark:text-zinc-400 leading-relaxed">
              {t('geminiKeyDesc')}
            </p>

            <div className="pt-1">
              <input
                id="profile-gemini-key"
                type="password"
                placeholder="AIzaSy..."
                value={customGeminiApiKey}
                onChange={(e) => setCustomGeminiApiKey(e.target.value)}
                className="w-full px-3.5 py-3 bg-gray-50 border-2 border-gray-200 focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-800 rounded-xl outline-none font-bold text-gray-900 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
              />
            </div>
          </div>

          {/* Large Save Button */}
          <div className="pt-2">
            <button
              id="profile-save-btn"
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-base md:text-lg rounded-2xl shadow-lg transition-all duration-150 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:transform-none cursor-pointer flex items-center justify-center gap-2.5"
            >
              <Save className="w-5 h-5 shrink-0" />
              <span>{loading ? t('updating') : t('save')}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
