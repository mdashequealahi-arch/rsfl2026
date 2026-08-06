import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube, MessageCircle, Mail, MapPin, Phone } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import Image from './Image';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { settings } = useSettings();

  return (
    <footer className="bg-gray-900 text-white pt-12 pb-6 border-t-[6px] border-blue-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center space-x-3 mb-4 group">
              {settings.websiteLogo ? (
                <Image src={settings.websiteLogo} alt={`${settings.shortName} Logo`} className="h-10 w-auto object-contain" />
              ) : (
                <Image src="/(RSFL)%20Football%20League%20LOGO%20(2).png" alt="RSFL Logo" className="h-10 w-10 object-contain" />
              )}
              <div className="flex flex-col">
                <span className="font-bold text-lg uppercase tracking-wider text-white">{settings.shortName}</span>
              </div>
            </Link>
            <p className="text-gray-400 text-sm mb-4 max-w-xs">
              {settings.footerText || settings.organizationDescription}
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-bold uppercase tracking-wider mb-4 border-b border-gray-700 pb-2 inline-block">Quick Links</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/about" className="hover:text-amber-500 transition-colors">About {settings.shortName}</Link></li>
              <li><Link to="/tournaments" className="hover:text-amber-500 transition-colors">Tournaments</Link></li>
              <li><Link to="/teams" className="hover:text-amber-500 transition-colors">Teams</Link></li>
              <li><Link to="/gallery" className="hover:text-amber-500 transition-colors">Gallery</Link></li>
              <li><Link to="/contact" className="hover:text-amber-500 transition-colors">Contact</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-bold uppercase tracking-wider mb-4 border-b border-gray-700 pb-2 inline-block">Contact</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              {settings.email && (
                <li className="flex items-start">
                  <Mail className="h-4 w-4 mr-2 mt-0.5 text-amber-500" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white transition-colors">{settings.email}</a>
                </li>
              )}
              {settings.phoneNumber && (
                 <li className="flex items-start">
                  <Phone className="h-4 w-4 mr-2 mt-0.5 text-amber-500" />
                  <span>{settings.phoneNumber}</span>
                </li>
              )}
              {settings.officeAddress && (
                <li className="flex items-start">
                  <MapPin className="h-4 w-4 mr-2 mt-0.5 text-amber-500" />
                  <span>{settings.officeAddress}</span>
                </li>
              )}
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-bold uppercase tracking-wider mb-4 border-b border-gray-700 pb-2 inline-block">Follow Us</h3>
            <div className="flex space-x-4">
              {settings.facebookUrl && (
                <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white hover:scale-110 transition-all bg-gray-800 p-2 rounded-full">
                  <Facebook className="h-5 w-5" />
                </a>
              )}
              {settings.instagramUrl && (
                <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white hover:scale-110 transition-all bg-gray-800 p-2 rounded-full">
                  <Instagram className="h-5 w-5" />
                </a>
              )}
              {settings.youtubeUrl && (
                <a href={settings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white hover:scale-110 transition-all bg-gray-800 p-2 rounded-full">
                  <Youtube className="h-5 w-5" />
                </a>
              )}
              {settings.whatsappNumber && (
                <a href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white hover:scale-110 transition-all bg-gray-800 p-2 rounded-full">
                  <MessageCircle className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>{settings.copyrightText.replace('{year}', currentYear.toString())}</p>
          <div className="mt-4 md:mt-0 space-x-4 flex items-center">
            <Link to="/privacy" className="hover:text-white transition-colors uppercase tracking-wider font-bold">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors uppercase tracking-wider font-bold">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
