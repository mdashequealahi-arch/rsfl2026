import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { logAction } from '../../lib/audit';
import { useState, useEffect, FormEvent } from 'react';
import { db } from '../../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { WebsiteSettings } from '../../types';
import { 
  Save, AlertCircle, CheckCircle, RefreshCcw, Download, Upload, 
  Monitor, Phone, FileText, Globe, Layout, Brush, 
  Image as ImageIcon, MessageSquare, ShieldAlert, Settings, Info, Share2, Palette, Search, Megaphone, Activity
} from 'lucide-react';

const defaultSettings: WebsiteSettings = {
  websiteName: 'Rising Stars Football League',
  shortName: 'RSFL',
  tagline: 'Where Future Champions Rise.',
  organizationDescription: 'The Rising Stars Football League is dedicated to nurturing young talent and providing a platform for competitive football.',
  copyrightText: '© {year} Rising Stars Football League. All Rights Reserved.',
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

export default function AdminSettings() {
  const { userProfile, hasPermission } = useAuth();
  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'website');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings({ ...defaultSettings, ...docSnap.data() } as WebsiteSettings);
        } else {
          // Initialize with default
          await setDoc(docRef, defaultSettings);
          setSettings(defaultSettings);
        }
      } catch (err) {
        console.error("Error fetching settings", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setSettings(prev => ({ ...prev, [name]: checked }));
    } else {
      setSettings(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSaveStatus('idle');
    try {
      await setDoc(doc(db, 'settings', 'website'), settings);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      console.error('Error saving settings', err);

      setSaveStatus('error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (window.confirm('Are you sure you want to reset all settings to their default values? This cannot be undone.')) {
      setSettings(defaultSettings);
      // Wait for state to update, then save
      setTimeout(() => {
         handleSave();
      }, 100);
    }
  };
  
  const exportData = () => {
     const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
     const downloadAnchorNode = document.createElement('a');
     downloadAnchorNode.setAttribute("href",     dataStr);
     downloadAnchorNode.setAttribute("download", "rsfl_settings_backup.json");
     document.body.appendChild(downloadAnchorNode); // required for firefox
     downloadAnchorNode.click();
     downloadAnchorNode.remove();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
         try {
            const importedSettings = JSON.parse(event.target?.result as string);
            setSettings({ ...defaultSettings, ...importedSettings });
            alert("Settings imported successfully. Please click Save Changes to apply.");
         } catch(e) {
            alert("Error parsing JSON file.");
         }
      };
      reader.readAsText(file);
  };

  if (!hasPermission('settings')) return <div className="p-8 text-red-500 font-bold">Access Denied</div>;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'homepage', label: 'Homepage', icon: Layout },
    { id: 'about', label: 'About', icon: Info },
    { id: 'social', label: 'Social Media', icon: Share2 },
    { id: 'contact', label: 'Contact', icon: Phone },
    { id: 'live', label: 'Live Stream', icon: Activity },
    { id: 'theme', label: 'Theme', icon: Palette },
    { id: 'seo', label: 'SEO', icon: Search },
    { id: 'announcement', label: 'Announcement', icon: Megaphone },
    { id: 'maintenance', label: 'Maintenance', icon: ShieldAlert },
    { id: 'backup', label: 'Backup & Restore', icon: Download },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      <div className="flex justify-between items-center bg-white p-6 rounded-sm shadow-sm border border-gray-200">
        <div>
          <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">Website Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Manage global configuration for the RSFL platform.</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => window.open('/', '_blank')} 
            className="px-4 py-2 bg-gray-100 text-gray-700 font-bold text-sm uppercase tracking-wider rounded-sm hover:bg-gray-200 transition-colors flex items-center"
          >
            <Monitor className="w-4 h-4 mr-2" /> Preview
          </button>
          <button 
            onClick={() => handleSave()} 
            disabled={saving}
            className="px-4 py-2 bg-blue-950 text-white font-bold text-sm uppercase tracking-wider rounded-sm hover:bg-blue-900 transition-colors flex items-center disabled:opacity-50"
          >
            {saving ? <RefreshCcw className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {saveStatus === 'success' && (
        <div className="bg-green-50 text-green-700 p-4 rounded-sm border border-green-200 flex items-center">
          <CheckCircle className="w-5 h-5 mr-3" />
          <span className="font-medium">Settings saved successfully. Changes will be reflected immediately.</span>
        </div>
      )}
      
      {saveStatus === 'error' && (
        <div className="bg-red-50 text-red-700 p-4 rounded-sm border border-red-200 flex items-center">
          <AlertCircle className="w-5 h-5 mr-3" />
          <span className="font-medium">Failed to save settings. Please try again.</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white rounded-sm shadow-sm border border-gray-200 overflow-hidden sticky top-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 text-sm font-bold uppercase tracking-wider transition-colors border-l-4 ${
                    activeTab === tab.id 
                      ? 'bg-blue-50 text-blue-950 border-amber-500' 
                      : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-blue-950'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-3" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <div className="bg-white rounded-sm shadow-sm border border-gray-200 p-6">
            <form onSubmit={handleSave} className="space-y-6">
              
              {/* GENERAL SETTINGS */}
              {activeTab === 'general' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">General Settings</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Website Name</label>
                      <input type="text" name="websiteName" value={settings.websiteName} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Short Name</label>
                      <input type="text" name="shortName" value={settings.shortName} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Tagline</label>
                    <input type="text" name="tagline" value={settings.tagline} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Organization Description</label>
                    <textarea name="organizationDescription" value={settings.organizationDescription} onChange={handleChange} rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50"></textarea>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Copyright Text</label>
                      <input type="text" name="copyrightText" value={settings.copyrightText} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Footer Text</label>
                      <input type="text" name="footerText" value={settings.footerText} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Favicon URL</label>
                      <input type="text" name="favicon" value={settings.favicon} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="https://" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Website Logo URL</label>
                      <input type="text" name="websiteLogo" value={settings.websiteLogo} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="https://" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Loader Logo URL</label>
                      <input type="text" name="websiteLoaderLogo" value={settings.websiteLoaderLogo} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="https://" />
                    </div>
                  </div>
                </div>
              )}

              {/* HOMEPAGE SETTINGS */}
              {activeTab === 'homepage' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">Homepage Settings</h2>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Hero Title</label>
                    <input type="text" name="heroTitle" value={settings.heroTitle} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Hero Subtitle</label>
                    <input type="text" name="heroSubtitle" value={settings.heroSubtitle} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Hero Background Image URL</label>
                    <div className="flex space-x-2">
                       <input type="text" name="heroBackgroundImage" value={settings.heroBackgroundImage} onChange={handleChange} className="flex-1 px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                       <button type="button" onClick={() => window.open(settings.heroBackgroundImage, '_blank')} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-sm font-bold uppercase text-xs hover:bg-gray-300">Preview</button>
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 p-4 border border-blue-100 rounded-sm">
                     <p className="text-sm text-blue-900 font-medium"><AlertCircle className="w-4 h-4 inline mr-1"/> Currently, hero buttons are configured via JSON. Advanced button editor coming soon.</p>
                  </div>
                </div>
              )}

              {/* ABOUT SETTINGS */}
              {activeTab === 'about' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">About Settings</h2>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">About Title</label>
                    <input type="text" name="aboutTitle" value={settings.aboutTitle} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">About Description</label>
                    <textarea name="aboutDescription" value={settings.aboutDescription} onChange={handleChange} rows={5} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50"></textarea>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Mission</label>
                      <textarea name="mission" value={settings.mission} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50"></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Vision</label>
                      <textarea name="vision" value={settings.vision} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50"></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Values</label>
                      <textarea name="values" value={settings.values} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50"></textarea>
                    </div>
                  </div>
                </div>
              )}

              {/* SOCIAL MEDIA */}
              {activeTab === 'social' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">Social Media</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Facebook URL</label>
                      <input type="text" name="facebookUrl" value={settings.facebookUrl} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="https://facebook.com/..." />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Instagram URL</label>
                      <input type="text" name="instagramUrl" value={settings.instagramUrl} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="https://instagram.com/..." />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">YouTube URL</label>
                      <input type="text" name="youtubeUrl" value={settings.youtubeUrl} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="https://youtube.com/..." />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">TikTok URL</label>
                      <input type="text" name="tiktokUrl" value={settings.tiktokUrl} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="https://tiktok.com/..." />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">WhatsApp Number</label>
                      <input type="text" name="whatsappNumber" value={settings.whatsappNumber} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="+123456789" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Email Address (Public)</label>
                      <input type="email" name="email" value={settings.email} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="hello@example.com" />
                    </div>
                  </div>
                </div>
              )}

              {/* CONTACT SETTINGS */}
              {activeTab === 'contact' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">Contact Settings</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Phone Number</label>
                      <input type="text" name="phoneNumber" value={settings.phoneNumber} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Office Address</label>
                      <input type="text" name="officeAddress" value={settings.officeAddress} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Google Maps Embed Code / URL</label>
                    <textarea name="googleMapsEmbedCode" value={settings.googleMapsEmbedCode} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="<iframe src=..."></textarea>
                  </div>
                </div>
              )}

              {/* LIVE SETTINGS */}
              {activeTab === 'live' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">Live Stream Settings</h2>
                  
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input 
                      type="checkbox" 
                      name="livePageEnabled" 
                      checked={settings.livePageEnabled} 
                      onChange={handleChange}
                      className="w-5 h-5 text-amber-500 border-gray-300 rounded focus:ring-amber-500"
                    />
                    <span className="text-sm font-bold text-gray-900 uppercase tracking-wider">Enable Live Page Feature</span>
                  </label>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Facebook Live Embed Code / Video URL</label>
                    <textarea 
                      name="facebookLiveEmbedCode" 
                      value={settings.facebookLiveEmbedCode} 
                      onChange={handleChange} 
                      rows={4} 
                      className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" 
                      placeholder="Paste embed code or URL here"
                      disabled={!settings.livePageEnabled}
                    ></textarea>
                    <p className="text-xs text-gray-500 mt-2">Paste the iframe code provided by Facebook/YouTube to display the live stream on the Live page.</p>
                  </div>
                </div>
              )}

              {/* THEME SETTINGS */}
              {activeTab === 'theme' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">Theme Settings</h2>
                  
                  <div className="bg-yellow-50 p-4 border border-yellow-200 rounded-sm mb-6">
                    <p className="text-sm text-yellow-800 font-medium flex items-center"><Info className="w-4 h-4 mr-2" /> Theme settings currently store values in the database. Dynamic tailwind injection will be fully applied in a future major update.</p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Primary Color</label>
                      <div className="flex items-center space-x-2">
                        <input type="color" name="primaryColor" value={settings.primaryColor} onChange={handleChange} className="w-10 h-10 p-1 bg-white border border-gray-300 rounded-sm" />
                        <input type="text" name="primaryColor" value={settings.primaryColor} onChange={handleChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 bg-gray-50 font-mono text-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Secondary</label>
                      <div className="flex items-center space-x-2">
                        <input type="color" name="secondaryColor" value={settings.secondaryColor} onChange={handleChange} className="w-10 h-10 p-1 bg-white border border-gray-300 rounded-sm" />
                        <input type="text" name="secondaryColor" value={settings.secondaryColor} onChange={handleChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 bg-gray-50 font-mono text-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Accent</label>
                      <div className="flex items-center space-x-2">
                        <input type="color" name="accentColor" value={settings.accentColor} onChange={handleChange} className="w-10 h-10 p-1 bg-white border border-gray-300 rounded-sm" />
                        <input type="text" name="accentColor" value={settings.accentColor} onChange={handleChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 bg-gray-50 font-mono text-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Background</label>
                      <div className="flex items-center space-x-2">
                        <input type="color" name="backgroundColor" value={settings.backgroundColor} onChange={handleChange} className="w-10 h-10 p-1 bg-white border border-gray-300 rounded-sm" />
                        <input type="text" name="backgroundColor" value={settings.backgroundColor} onChange={handleChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 bg-gray-50 font-mono text-sm" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Default Theme Mode</label>
                    <div className="flex space-x-4">
                       <label className="flex items-center space-x-2 cursor-pointer">
                          <input type="radio" name="themeMode" value="light" checked={settings.themeMode === 'light'} onChange={handleChange} className="text-amber-500 focus:ring-amber-500" />
                          <span className="font-bold text-sm uppercase tracking-wider">Light Mode</span>
                       </label>
                       <label className="flex items-center space-x-2 cursor-pointer">
                          <input type="radio" name="themeMode" value="dark" checked={settings.themeMode === 'dark'} onChange={handleChange} className="text-amber-500 focus:ring-amber-500" />
                          <span className="font-bold text-sm uppercase tracking-wider">Dark Mode</span>
                       </label>
                    </div>
                  </div>
                </div>
              )}

              {/* SEO SETTINGS */}
              {activeTab === 'seo' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">SEO Settings</h2>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Website Title (Meta)</label>
                    <input type="text" name="seoTitle" value={settings.seoTitle} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Meta Description</label>
                    <textarea name="seoDescription" value={settings.seoDescription} onChange={handleChange} rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50"></textarea>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Keywords (Comma separated)</label>
                    <input type="text" name="seoKeywords" value={settings.seoKeywords} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Open Graph Image URL (For social sharing)</label>
                    <input type="text" name="seoOpenGraphImage" value={settings.seoOpenGraphImage} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50" placeholder="https://" />
                  </div>
                </div>
              )}

              {/* ANNOUNCEMENT BAR */}
              {activeTab === 'announcement' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">Announcement Bar</h2>
                  
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input 
                      type="checkbox" 
                      name="announcementEnabled" 
                      checked={settings.announcementEnabled} 
                      onChange={handleChange}
                      className="w-5 h-5 text-amber-500 border-gray-300 rounded focus:ring-amber-500"
                    />
                    <span className="text-sm font-bold text-gray-900 uppercase tracking-wider">Enable Top Announcement Bar</span>
                  </label>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Announcement Text</label>
                    <input 
                       type="text" 
                       name="announcementText" 
                       value={settings.announcementText} 
                       onChange={handleChange} 
                       disabled={!settings.announcementEnabled}
                       className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 focus:border-amber-500 bg-gray-50 disabled:opacity-50" 
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Background Color</label>
                    <div className="flex items-center space-x-2">
                       <input 
                          type="color" 
                          name="announcementColor" 
                          value={settings.announcementColor} 
                          onChange={handleChange} 
                          disabled={!settings.announcementEnabled}
                          className="w-10 h-10 p-1 bg-white border border-gray-300 rounded-sm disabled:opacity-50" 
                       />
                       <input 
                          type="text" 
                          name="announcementColor" 
                          value={settings.announcementColor} 
                          onChange={handleChange} 
                          disabled={!settings.announcementEnabled}
                          className="flex-1 max-w-[150px] px-3 py-2 border border-gray-300 rounded-sm focus:ring-amber-500 bg-gray-50 font-mono text-sm disabled:opacity-50" 
                       />
                    </div>
                  </div>
                </div>
              )}

              {/* MAINTENANCE MODE */}
              {activeTab === 'maintenance' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-red-600 uppercase tracking-wider border-b pb-2 flex items-center">
                    <ShieldAlert className="w-5 h-5 mr-2" /> Maintenance Mode
                  </h2>
                  
                  <div className="bg-red-50 p-4 border border-red-200 rounded-sm">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input 
                        type="checkbox" 
                        name="maintenanceMode" 
                        checked={settings.maintenanceMode} 
                        onChange={handleChange}
                        className="w-5 h-5 text-red-600 border-red-300 rounded focus:ring-red-500"
                      />
                      <span className="text-base font-black text-red-900 uppercase tracking-wider">Enable Maintenance Mode (Website Offline)</span>
                    </label>
                    <p className="mt-2 text-sm text-red-700 font-medium">When enabled, regular visitors will see a maintenance screen. Only admins can access the site.</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Maintenance Message</label>
                    <textarea 
                       name="maintenanceMessage" 
                       value={settings.maintenanceMessage} 
                       onChange={handleChange} 
                       rows={4}
                       disabled={!settings.maintenanceMode}
                       className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-red-500 focus:border-red-500 bg-gray-50 disabled:opacity-50"
                    ></textarea>
                  </div>
                </div>
              )}

              {/* BACKUP */}
              {activeTab === 'backup' && (
                <div className="space-y-6 animate-in fade-in">
                  <h2 className="text-lg font-black text-blue-950 uppercase tracking-wider border-b pb-2">Backup & Restore</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="border border-gray-200 rounded-sm p-6 bg-gray-50 text-center">
                        <Download className="w-12 h-12 text-blue-900 mx-auto mb-4" />
                        <h3 className="font-bold text-lg mb-2 uppercase tracking-wider">Export Settings</h3>
                        <p className="text-sm text-gray-600 mb-4 h-10">Download a JSON copy of all website settings for backup.</p>
                        <button type="button" onClick={exportData} className="w-full py-2 bg-white border border-blue-900 text-blue-900 font-bold uppercase tracking-wider rounded-sm hover:bg-blue-50 transition-colors">
                           Export JSON
                        </button>
                     </div>
                     
                     <div className="border border-gray-200 rounded-sm p-6 bg-gray-50 text-center">
                        <Upload className="w-12 h-12 text-blue-900 mx-auto mb-4" />
                        <h3 className="font-bold text-lg mb-2 uppercase tracking-wider">Import Settings</h3>
                        <p className="text-sm text-gray-600 mb-4 h-10">Upload a JSON backup to overwrite current settings.</p>
                        <label className="w-full py-2 bg-blue-950 text-white font-bold uppercase tracking-wider rounded-sm hover:bg-blue-900 transition-colors cursor-pointer block text-center">
                           Select File
                           <input type="file" accept=".json" onChange={importData} className="hidden" />
                        </label>
                     </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-red-100">
                     <h3 className="font-black text-red-600 uppercase tracking-wider mb-2">Danger Zone</h3>
                     <div className="flex items-center justify-between bg-red-50 p-4 border border-red-200 rounded-sm">
                        <div>
                           <p className="font-bold text-red-900">Reset to Defaults</p>
                           <p className="text-sm text-red-700">This will erase all custom settings and cannot be undone.</p>
                        </div>
                        <button type="button" onClick={handleReset} className="px-4 py-2 bg-red-600 text-white font-bold uppercase tracking-wider text-sm rounded-sm hover:bg-red-700">
                           Reset Settings
                        </button>
                     </div>
                  </div>
                </div>
              )}

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
