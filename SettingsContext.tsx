import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc } from 'firebase/firestore';
import { WebsiteSettings } from '../types';
import { onSnapshotSafe as onSnapshot } from '../lib/firebase-safe';

const defaultSettings: WebsiteSettings = {
  websiteName: 'Rising Stars Football League',
  shortName: 'RSFL',
  tagline: 'Where Future Champions Rise.',
  organizationDescription: 'The Rising Stars Football League is dedicated to nurturing young talent and providing a platform for competitive football.',
  copyrightText: '© 2026 Rising Stars Football League. All Rights Reserved.',
  footerText: 'Fostering the next generation of football excellence.',
  favicon: '',
  websiteLogo: '',
  websiteLoaderLogo: '',
  heroTitle: 'Rising Stars Football League',
  heroSubtitle: 'Experience the passion, skill, and dedication of tomorrow\'s football stars today.',
  heroBackgroundImage: 'https://images.unsplash.com/photo-1518605368461-1e1e12722238?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
  heroButtons: [
    { label: 'View Matches', url: '/matches' },
    { label: 'Join League', url: '/contact' }
  ],
  aboutTitle: 'About Rising Stars',
  aboutDescription: 'Founded with the vision of elevating youth football...',
  mission: 'To provide a competitive, fair, and professional environment for young football players to showcase and develop their skills.',
  vision: 'To become the premier youth football league in the region, recognized for excellence in player development and sporting integrity.',
  values: 'Integrity, Teamwork, Excellence, Respect, Passion',
  facebookUrl: 'https://www.facebook.com/risingstars1league',
  instagramUrl: 'https://www.instagram.com/rsleague_26/',
  youtubeUrl: '',
  tiktokUrl: '',
  whatsappNumber: '',
  email: 'mdashequealahi@gmail.com',
  phoneNumber: '+880 1318-50108',
  officeAddress: 'Bashundhara, Dhaka - 1229, Bangladesh',
  googleMapsEmbedCode: '',
  livePageEnabled: true,
  facebookLiveEmbedCode: '',
  primaryColor: '#172554',
  secondaryColor: '#f59e0b',
  accentColor: '#fbbf24',
  backgroundColor: '#f9fafb',
  textColor: '#1f2937',
  themeMode: 'light',
  seoTitle: 'Rising Stars Football League - Future Champions',
  seoDescription: 'Follow the Rising Stars Football League matches, teams, and players.',
  seoKeywords: 'football, youth league, rsfl, rising stars, soccer',
  seoOpenGraphImage: '',
  announcementEnabled: false,
  announcementText: 'Welcome to the new season of RSFL!',
  announcementColor: '#f59e0b',
  maintenanceMode: false,
  maintenanceMessage: 'We are currently performing maintenance. Please check back later.'
};

interface SettingsContextType {
  settings: WebsiteSettings;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextType>({ settings: defaultSettings, loading: true });

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Optimistic loading from cache
    const cached = localStorage.getItem('rsfl_settings');
    let hasLoadedFromCache = false;
    if (cached) {
      try {
        setSettings({ ...defaultSettings, ...JSON.parse(cached) });
        setLoading(false); // Instantly ready from cache
        hasLoadedFromCache = true;
      } catch (e) {}
    }

    // Failsafe timeout to prevent infinite loading screens
    const timeoutId = setTimeout(() => {
      if (loading) {
        console.warn("Settings fetch timed out. Forcing load completion.");
        setLoading(false);
      }
    }, 5000);

    let unsub = () => {};
    try {
      unsub = onSnapshot(
        doc(db, 'settings', 'website'), 
        (docSnap) => {
          clearTimeout(timeoutId);
          if (docSnap.exists()) {
            const newSettings = { ...defaultSettings, ...docSnap.data() };
            setSettings(newSettings as WebsiteSettings);
            localStorage.setItem('rsfl_settings', JSON.stringify(newSettings));
          }
          setLoading(false);
        },
        (error) => {
          clearTimeout(timeoutId);
          console.warn("Failed to fetch settings from Firestore:", error.message);
          setLoading(false);
        }
      );
    } catch (err) {
      clearTimeout(timeoutId);
      console.warn("Error initializing settings listener:", err);
      setLoading(false);
    }

    return () => {
      clearTimeout(timeoutId);
      unsub();
    };
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
