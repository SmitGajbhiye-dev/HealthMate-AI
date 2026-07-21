import { useApp } from '../context/AppContext';
import { ShieldAlert } from 'lucide-react';

export default function MedicalDisclaimer() {
  const { t } = useApp();

  return (
    <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 md:p-6 shadow-sm flex gap-4 items-start text-left max-w-4xl mx-auto my-6 animate-fade-in dark:bg-amber-950/20 dark:border-amber-900/50">
      <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5 animate-bounce-subtle dark:text-amber-500" />
      <div>
        <h4 className="font-extrabold text-amber-900 text-base leading-snug mb-1 dark:text-amber-400">
          {t('disclaimerTitle')}
        </h4>
        <p className="text-amber-800 text-sm font-semibold leading-relaxed dark:text-amber-300">
          {t('disclaimerText')}
        </p>
      </div>
    </div>
  );
}
