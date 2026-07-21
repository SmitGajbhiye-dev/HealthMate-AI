import { useApp } from '../context/AppContext';
import { Language } from '../types';
import { Globe } from 'lucide-react';

export default function LanguageSelector() {
  const { language, setLanguage } = useApp();

  const options: { code: Language; label: string; subLabel: string }[] = [
    { code: 'en', label: 'English', subLabel: 'English' },
    { code: 'hi', label: 'हिन्दी', subLabel: 'Hindi' },
    { code: 'mr', label: 'मराठी', subLabel: 'Marathi' },
  ];

  return (
    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl border border-gray-200/60 dark:border-zinc-850 dark:bg-zinc-900 shadow-sm shrink-0">
      <div className="pl-2 pr-1 text-gray-400 dark:text-zinc-500 flex items-center justify-center">
        <Globe className="w-4 h-4" />
      </div>
      {options.map((opt) => {
        const isSelected = language === opt.code;
        return (
          <button
            key={opt.code}
            id={`lang-btn-${opt.code}`}
            type="button"
            onClick={() => setLanguage(opt.code)}
            className={`flex items-center px-3 py-1.5 rounded-lg text-xs md:text-sm font-black tracking-tight transition-all duration-150 cursor-pointer ${
              isSelected
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-250 dark:text-zinc-350 dark:hover:text-white dark:hover:bg-zinc-800'
            }`}
          >
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

