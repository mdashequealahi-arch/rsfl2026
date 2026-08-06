import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../contexts/SettingsContext';

export default function GlobalLoader() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFading, setIsFading] = useState(false);
  const location = useLocation();
  const { settings } = useSettings();

  useEffect(() => {
    setIsLoading(true);
    setIsFading(false);
    
    // Fast route transition (max 300ms)
    const timer = setTimeout(() => {
      setIsFading(true);
      setTimeout(() => {
        setIsLoading(false);
      }, 150); // fast fade out duration
    }, 150); // quick loading duration

    return () => {
      clearTimeout(timer);
    };
  }, [location.pathname]);

  if (!isLoading) return null;

  return (
    <div 
      className={`fixed inset-0 z-[9999] bg-blue-950 flex flex-col items-center justify-center transition-opacity duration-150 ease-in-out pointer-events-none ${isFading ? 'opacity-0' : 'opacity-100'}`}
    >
      <div className="relative flex flex-col items-center">
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-blue-900 border-t-amber-500 rounded-full animate-spin mb-4 shadow-lg"></div>
        </div>
      </div>
    </div>
  );
}
