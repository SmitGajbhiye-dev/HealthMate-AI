import { useMemo } from 'react';

export const AVATAR_PRESETS = [
  { id: 'preset_stethoscope', emoji: '🩺', label: 'Stethoscope', bg: 'from-teal-400 to-emerald-600' },
  { id: 'preset_apple', emoji: '🍏', label: 'Healthy Apple', bg: 'from-emerald-400 to-green-600' },
  { id: 'preset_meditation', emoji: '🧘', label: 'Wellness Zen', bg: 'from-indigo-400 to-purple-600' },
  { id: 'preset_heart', emoji: '❤️', label: 'Pulse Heart', bg: 'from-rose-400 to-pink-600' },
  { id: 'preset_runner', emoji: '🏃', label: 'Active Life', bg: 'from-amber-400 to-orange-600' },
  { id: 'preset_hydration', emoji: '💧', label: 'Hydration', bg: 'from-sky-400 to-blue-600' },
  { id: 'preset_energy', emoji: '⚡', label: 'Vitality', bg: 'from-yellow-400 to-amber-600' },
  { id: 'preset_sleep', emoji: '😴', label: 'Rest & Sleep', bg: 'from-violet-400 to-indigo-600' },
];

interface UserAvatarProps {
  profilePicUrl?: string;
  fullName?: string;
  className?: string;
  textClassName?: string;
}

export default function UserAvatar({
  profilePicUrl,
  fullName = 'User',
  className = 'w-12 h-12',
  textClassName = 'text-sm'
}: UserAvatarProps) {
  
  const initials = useMemo(() => {
    if (!fullName) return 'U';
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, [fullName]);

  const preset = useMemo(() => {
    if (!profilePicUrl) return null;
    return AVATAR_PRESETS.find(p => p.id === profilePicUrl) || null;
  }, [profilePicUrl]);

  // Case 1: Custom base64 or external image
  if (profilePicUrl && profilePicUrl.startsWith('data:')) {
    return (
      <div className={`${className} rounded-full overflow-hidden border-2 border-white dark:border-zinc-800 shadow-sm shrink-0 flex items-center justify-center bg-gray-100 dark:bg-zinc-800`}>
        <img
          src={profilePicUrl}
          alt={fullName}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  // Case 2: Preset emoji avatar
  if (preset) {
    return (
      <div className={`${className} rounded-full bg-gradient-to-br ${preset.bg} border-2 border-white dark:border-zinc-800 shadow-sm shrink-0 flex items-center justify-center select-none`}>
        <span className="text-xl md:text-2xl transform hover:scale-110 transition-transform duration-200" role="img" aria-label={preset.label}>
          {preset.emoji}
        </span>
      </div>
    );
  }

  // Case 3: Initials fallback (Elegant default green/emerald gradient)
  return (
    <div className={`${className} rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 border-2 border-white dark:border-zinc-800 shadow-sm shrink-0 flex items-center justify-center text-white font-black tracking-wider uppercase select-none ${textClassName}`}>
      {initials}
    </div>
  );
}
