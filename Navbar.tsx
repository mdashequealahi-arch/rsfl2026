import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Facebook, Instagram, Youtube, MessageCircle, User, LogOut, Settings, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../lib/firebase';
import Image from './Image';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { currentUser, userProfile } = useAuth();

  const baseLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Tournaments', path: '/tournaments' },
    { name: 'Teams', path: '/teams' },
    { name: 'Fixtures', path: '/fixtures' },
    { name: 'Gallery', path: '/gallery' }
  ];

  if (settings.livePageEnabled) {
    baseLinks.push({ name: 'Live', path: '/live' });
  }

  baseLinks.push({ name: 'Contact', path: '/contact' });

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return location.pathname === path;
  };

  return (
    <nav className="bg-blue-950 text-white shadow-lg sticky top-0 z-[100]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center space-x-3 group">
              {settings.websiteLogo ? (
                <Image src={settings.websiteLogo} alt={`${settings.shortName} Logo`} className="h-12 w-auto object-contain transition-transform group-hover:scale-105" />
              ) : (
                <Image src="/(RSFL)%20Football%20League%20LOGO%20(2).png" alt="RSFL Logo" className="h-12 w-12 object-contain transition-transform group-hover:scale-105" />
              )}
              <div className="hidden sm:flex flex-col justify-center h-full">
                <span className="font-black text-xl leading-none uppercase tracking-tight tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">
                  {settings.shortName}
                </span>
              </div>
            </Link>
          </div>

          <div className="hidden lg:flex items-center space-x-1">
            {baseLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-3 py-2 rounded-sm text-sm font-bold uppercase tracking-wider transition-colors ${
                  isActive(link.path)
                    ? 'bg-amber-500 text-blue-950'
                    : 'text-gray-200 hover:bg-blue-900 hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex items-center space-x-3 ml-4 border-l border-blue-800 pl-4">
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-amber-500 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
            )}
            {settings.instagramUrl && (
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-amber-500 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
            )}
            {settings.youtubeUrl && (
              <a href={settings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-amber-500 transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
            )}
            {settings.whatsappNumber && (
              <a href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-amber-500 transition-colors">
                <MessageCircle className="h-5 w-5" />
              </a>
            )}
          </div>

          
          <div className="hidden lg:flex items-center ml-6 space-x-3">
            {currentUser && userProfile ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 focus:outline-none">
                  {userProfile.photo ? (
                    <img src={userProfile.photo} alt={userProfile.name} className="h-10 w-10 rounded-full border-2 border-amber-500 object-cover" loading="lazy" />
                  ) : (
                    <div className="h-10 w-10 rounded-full border-2 border-amber-500 bg-blue-900 flex items-center justify-center">
                      <User className="h-5 w-5 text-white" />
                    </div>
                  )}
                  <span className="font-bold text-sm uppercase tracking-wider hidden xl:block text-gray-200">{(userProfile?.name ?? "User").split(' ')[0]}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-sm shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right border-t-4 border-amber-500 z-50">
                  <div className="py-1">
                    {userProfile.role === 'admin' && (
                       <Link to="/admin" className="flex items-center px-4 py-3 text-sm text-blue-950 font-bold hover:bg-gray-50 transition-colors">
                          <LayoutDashboard className="h-4 w-4 mr-2 text-amber-500" />
                          Admin Panel
                       </Link>
                    )}
                    {userProfile.role === 'user' && (
                      <>
                        <Link to="/dashboard" className="flex items-center px-4 py-3 text-sm text-blue-950 font-bold hover:bg-gray-50 transition-colors">
                          <LayoutDashboard className="h-4 w-4 mr-2 text-amber-500" />
                          Dashboard
                        </Link>
                        <Link to="/dashboard" className="flex items-center px-4 py-3 text-sm text-blue-950 font-bold hover:bg-gray-50 transition-colors">
                          <User className="h-4 w-4 mr-2 text-amber-500" />
                          My Profile
                        </Link>
                        <Link to="/dashboard" className="flex items-center px-4 py-3 text-sm text-blue-950 font-bold hover:bg-gray-50 transition-colors">
                          <Settings className="h-4 w-4 mr-2 text-amber-500" />
                          Settings
                        </Link>
                      </>
                    )}
                    <button 
                      onClick={async () => {
                        await auth.signOut();
                        navigate('/');
                      }}
                      className="flex items-center w-full px-4 py-3 text-sm text-red-600 font-bold hover:bg-red-50 transition-colors text-left"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-5 py-2 rounded-sm text-sm font-bold uppercase tracking-wider text-white hover:text-amber-500 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 rounded-sm text-sm font-bold uppercase tracking-wider bg-amber-500 text-blue-950 hover:bg-amber-400 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-sm text-gray-200 hover:text-white hover:bg-blue-900 focus:outline-none transition-colors"
            >
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      <div className={`lg:hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
        <div className="px-2 pt-2 pb-3 space-y-1 bg-blue-900 border-t border-blue-800 shadow-inner">
          {baseLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`block px-3 py-2 rounded-sm text-base font-bold uppercase tracking-wider ${
                isActive(link.path)
                  ? 'bg-amber-500 text-blue-950'
                  : 'text-gray-200 hover:bg-blue-800 hover:text-white'
              }`}
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          <div className="flex space-x-4 px-3 py-4 mt-2 border-t border-blue-800">
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white">
                <Facebook className="h-6 w-6" />
              </a>
            )}
            {settings.instagramUrl && (
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white">
                <Instagram className="h-6 w-6" />
              </a>
            )}
            {settings.youtubeUrl && (
              <a href={settings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white">
                <Youtube className="h-6 w-6" />
              </a>
            )}
            {settings.whatsappNumber && (
              <a href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white">
                <MessageCircle className="h-6 w-6" />
              </a>
            )}
          </div>

          
          <div className="px-3 py-4 mt-2 border-t border-blue-800 space-y-2">
            {currentUser && userProfile ? (
              <>
                <div className="flex items-center space-x-3 px-3 py-2 mb-2">
                   {userProfile.photo ? (
                    <img src={userProfile.photo} alt={userProfile.name} className="h-10 w-10 rounded-full border-2 border-amber-500 object-cover" loading="lazy" />
                  ) : (
                    <div className="h-10 w-10 rounded-full border-2 border-amber-500 bg-blue-900 flex items-center justify-center">
                      <User className="h-5 w-5 text-white" />
                    </div>
                  )}
                  <span className="font-bold text-base uppercase tracking-wider text-gray-200">{userProfile.name}</span>
                </div>
                {userProfile.role === 'admin' && (
                   <Link to="/admin" className="flex items-center px-3 py-2 rounded-sm text-base font-bold uppercase tracking-wider text-gray-200 hover:bg-blue-800 hover:text-white" onClick={() => setIsOpen(false)}>
                      <LayoutDashboard className="h-5 w-5 mr-3 text-amber-500" />
                      Admin Panel
                   </Link>
                )}
                {userProfile.role === 'user' && (
                  <>
                    <Link to="/dashboard" className="flex items-center px-3 py-2 rounded-sm text-base font-bold uppercase tracking-wider text-gray-200 hover:bg-blue-800 hover:text-white" onClick={() => setIsOpen(false)}>
                      <LayoutDashboard className="h-5 w-5 mr-3 text-amber-500" />
                      Dashboard
                    </Link>
                    <Link to="/dashboard" className="flex items-center px-3 py-2 rounded-sm text-base font-bold uppercase tracking-wider text-gray-200 hover:bg-blue-800 hover:text-white" onClick={() => setIsOpen(false)}>
                      <User className="h-5 w-5 mr-3 text-amber-500" />
                      My Profile
                    </Link>
                    <Link to="/dashboard" className="flex items-center px-3 py-2 rounded-sm text-base font-bold uppercase tracking-wider text-gray-200 hover:bg-blue-800 hover:text-white" onClick={() => setIsOpen(false)}>
                      <Settings className="h-5 w-5 mr-3 text-amber-500" />
                      Settings
                    </Link>
                  </>
                )}
                <button 
                  onClick={async () => {
                    await auth.signOut();
                    setIsOpen(false);
                    navigate('/');
                  }}
                  className="flex items-center w-full px-3 py-2 rounded-sm text-base font-bold uppercase tracking-wider text-red-400 hover:bg-blue-800 hover:text-red-300 transition-colors text-left"
                >
                  <LogOut className="h-5 w-5 mr-3" />
                  Logout
                </button>
              </>
            ) : (
              <div className="flex flex-col space-y-3">
                <Link
                  to="/login"
                  className="flex justify-center px-4 py-3 rounded-sm text-base font-bold uppercase tracking-wider border-2 border-white text-white hover:bg-white hover:text-blue-950 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="flex justify-center px-4 py-3 rounded-sm text-base font-bold uppercase tracking-wider bg-amber-500 text-blue-950 hover:bg-amber-400 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
</div>
      </div>
    </nav>
  );
}
