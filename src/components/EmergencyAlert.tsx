import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Phone, AlertOctagon, Heart, LifeBuoy, ShieldAlert, Crosshair, X } from 'lucide-react';

interface EmergencyAlertProps {
  showButton?: boolean;
  compact?: boolean;
}

export default function EmergencyAlert({ showButton = true, compact = false }: EmergencyAlertProps) {
  const { t } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  const emergencyNumbers = [
    { name: 'Ambulance (एम्बुलेंस / रुग्णवाहिका)', number: '108', icon: '🚑', desc: 'Call for immediate medical transport' },
    { name: 'National Emergency (राष्ट्रीय आपातकाल)', number: '112', icon: '🚨', desc: 'All-in-one emergency helpline' },
    { name: 'Health Helpline (स्वास्थ्य हेल्पलाइन)', number: '104', icon: '☎', desc: 'Medical advice and queries' },
    { name: 'Mental Health - Tele-MANAS', number: '14416', icon: '🧠', desc: 'Toll-free mental wellness helpline' },
    { name: 'Police (पुलिस)', number: '100', icon: '👮', desc: 'Security or law enforcement help' },
    { name: 'Fire Brigade (दमकल)', number: '101', icon: '🔥', desc: 'Fire or rescue emergency' },
    { name: 'Women Helpline (महिला हेल्पलाइन)', number: '1091', icon: '👩', desc: 'Emergency help for women' },
    { name: 'Child Helpline (चाइल्ड हेल्पलाइन)', number: '1098', icon: '👶', desc: 'Care and protection for children' },
  ];

  return (
    <>
      {showButton && (
        <button
          id="global-emergency-btn"
          type="button"
          onClick={() => setIsOpen(true)}
          className={
            compact
              ? "relative overflow-hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-extrabold text-sm rounded-xl shadow-md hover:shadow-red-500/20 transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 border border-red-500 group cursor-pointer shrink-0"
              : "relative overflow-hidden flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-extrabold text-lg md:text-xl shadow-lg hover:shadow-red-500/30 transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 border-2 border-red-500 group cursor-pointer"
          }
        >
          {/* Pulsing glow ring */}
          <span className={compact ? "absolute inset-0 bg-red-500 animate-ping opacity-20 rounded-xl pointer-events-none" : "absolute inset-0 bg-red-500 animate-ping opacity-20 rounded-2xl pointer-events-none"}></span>
          <AlertOctagon className={compact ? "w-4.5 h-4.5 animate-bounce" : "w-6 h-6 md:w-7 md:h-7 animate-bounce"} />
          <span className="tracking-wide select-none uppercase">{t('emergencyHelp')}</span>
        </button>
      )}

      {/* Emergency Helpline Numbers Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-red-600 max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-red-600 px-6 py-5 flex items-center justify-between text-white border-b-2 border-red-700">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-8 h-8 text-white animate-pulse" />
                <div>
                  <h2 className="text-xl md:text-2xl font-black tracking-tight">{t('emergencyHelp')}</h2>
                  <p className="text-xs md:text-sm font-semibold text-red-100 uppercase">{t('emergencyTitle')}</p>
                </div>
              </div>
              <button
                id="close-emergency-modal"
                onClick={() => setIsOpen(false)}
                className="p-2 bg-red-700 hover:bg-red-800 rounded-xl text-white transition-colors duration-150 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Warning Box */}
            <div className="bg-red-50 border-b border-red-100 p-4 flex items-start gap-3">
              <AlertOctagon className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              <div className="text-sm">
                <span className="font-extrabold text-red-900 block mb-0.5">{t('disclaimerTitle')}</span>
                <p className="text-red-800 leading-relaxed font-medium">{t('emergencyText')}</p>
              </div>
            </div>

            {/* List of Numbers */}
            <div className="overflow-y-auto p-4 md:p-6 space-y-3 bg-gray-50 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {emergencyNumbers.map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-col justify-between bg-white p-4 rounded-2xl border border-gray-200 hover:border-red-400 hover:shadow-md transition-all duration-150 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-3xl select-none">{item.icon}</span>
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm md:text-base leading-snug">{item.name}</h4>
                        <p className="text-xs text-gray-500 font-medium leading-tight mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                    
                    <div className="mt-3.5 flex items-center justify-between">
                      <a
                        href={`tel:${item.number}`}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-black text-lg rounded-xl hover:bg-red-700 transition-all duration-150 shadow-sm shadow-red-200 w-full justify-center active:scale-95"
                      >
                        <Phone className="w-4 h-4 fill-white" />
                        <span>{item.number}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-100 border-t border-gray-200 flex items-center justify-center gap-4 text-center">
              <span className="text-xs md:text-sm font-bold text-gray-600 flex items-center gap-1">
                <Heart className="w-4 h-4 text-red-600 fill-red-600 inline shrink-0" />
                Stay Safe. Go directly to a hospital in case of serious issues.
              </span>
            </div>

          </div>
        </div>
      )}
    </>
  );
}

// Inline alert card used when an emergency is detected inside chat
export function EmergencyAlertCard() {
  const { t } = useApp();
  
  return (
    <div className="bg-gradient-to-br from-red-50 to-red-100 border-4 border-red-600 rounded-3xl p-6 md:p-8 shadow-xl max-w-xl mx-auto my-6 text-center animate-bounce-subtle">
      <div className="flex justify-center mb-4">
        <div className="bg-red-600 text-white p-4 rounded-full shadow-lg shadow-red-500/20">
          <ShieldAlert className="w-12 h-12 animate-pulse" />
        </div>
      </div>
      
      <h3 className="text-2xl md:text-3xl font-black text-red-900 leading-tight tracking-tight uppercase mb-3">
        {t('emergencyAlertTitle')}
      </h3>
      
      <p className="text-base md:text-lg text-red-800 font-bold leading-relaxed mb-6">
        {t('emergencyAlertText')}
      </p>

      <div className="bg-white rounded-2xl p-4 border-2 border-red-200 mb-6 shadow-inner">
        <span className="text-xs font-black text-red-600 uppercase tracking-widest block mb-2">HELPLINES (INDIA)</span>
        <div className="grid grid-cols-2 gap-4">
          <a
            href="tel:108"
            className="flex flex-col items-center justify-center p-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all duration-150 transform hover:scale-105"
          >
            <span className="text-2xl">🚑</span>
            <span className="text-xs font-bold mt-1">Ambulance</span>
            <span className="text-2xl font-black">108</span>
          </a>
          <a
            href="tel:112"
            className="flex flex-col items-center justify-center p-3 bg-red-900 text-white rounded-xl hover:bg-red-700 transition-all duration-150 transform hover:scale-105"
          >
            <span className="text-2xl">🚨</span>
            <span className="text-xs font-bold mt-1">National Help</span>
            <span className="text-2xl font-black">112</span>
          </a>
        </div>
      </div>

      <div className="flex justify-center gap-4 text-xs font-semibold text-red-700">
        <span>☎ Health Helpline: 104</span>
        <span>•</span>
        <span>🧠 Tele-MANAS: 14416</span>
      </div>
    </div>
  );
}
