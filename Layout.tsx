import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import GlobalLoader from './GlobalLoader';
import Footer from './Footer';
import { useSettings } from '../contexts/SettingsContext';
import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';

export default function Layout() {
  const { settings, loading } = useSettings();
  const [showFailsafeLoading, setShowFailsafeLoading] = useState(true);

  // Failsafe to ensure loading screen absolutely disappears after a short time
  // even if context is somehow stuck
  useEffect(() => {
    if (!loading) {
      setShowFailsafeLoading(false);
      return;
    }
    const timer = setTimeout(() => setShowFailsafeLoading(false), 800); // maximum time for initial layout load
    return () => clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    if (settings) {
      document.title = settings.seoTitle || settings.websiteName;
      if (settings.favicon) {
        let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        link.href = settings.favicon;
      }
    }
  }, [settings]);

  if (showFailsafeLoading) {
    return (
      <div className="fixed inset-0 z-[9999] bg-blue-950 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-900 border-t-amber-500 rounded-full animate-spin mb-4 shadow-lg"></div>
      </div>
    );
  }

  if (settings.maintenanceMode) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
        <ShieldAlert className="w-24 h-24 text-red-600 mb-6" />
        <h1 className="text-4xl font-black text-blue-950 uppercase tracking-tight mb-4">We'll be back soon!</h1>
        <p className="text-xl text-gray-600 max-w-2xl">{settings.maintenanceMessage}</p>
        <div className="mt-8">
           <a href="/admin/login" className="text-sm font-bold text-amber-500 hover:text-amber-600 uppercase tracking-wider">Admin Login</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      <GlobalLoader />
      {settings.announcementEnabled && settings.announcementText && (
        <div 
          className="text-white text-center py-2 px-4 text-sm font-bold tracking-wide z-50"
          style={{ backgroundColor: settings.announcementColor || '#f59e0b' }}
        >
          {settings.announcementText}
        </div>
      )}
      <Navbar />
      <main className="flex-grow flex flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
