import { Mail, Send, Facebook, Instagram, Phone, MapPin, Youtube, MessageCircle } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

export default function Contact() {
  const { settings } = useSettings();
  return (
    <div className="flex flex-col flex-grow bg-gray-50">
      {/* Page Header */}
      <div className="bg-blue-950 py-16 md:py-24 border-b-4 border-amber-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-4">
            Contact <span className="text-amber-500">Us</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto font-medium tracking-wide">
            Get in touch with the Rising Stars Football League.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Info */}
        <div>
          <h2 className="text-3xl font-bold text-blue-950 uppercase tracking-wide mb-6">Let's Connect</h2>
          <div className="w-16 h-1 bg-amber-500 mb-8"></div>
          <p className="text-lg text-gray-600 mb-10 leading-relaxed">
            Whether you're a team looking to join the league, a brand interested in sponsorship opportunities, or a fan with a question, we want to hear from you.
          </p>

          <div className="space-y-6 mb-12">
            <div className="flex items-start">
              <div className="bg-blue-100 p-3 rounded-full mr-4">
                <MapPin className="h-6 w-6 text-blue-700" />
              </div>
              <div>
                <h3 className="font-bold text-blue-950 uppercase tracking-wider mb-1">Headquarters</h3>
                <p className="text-gray-600">{settings.officeAddress || "Bashundhara, Dhaka - 1229, Bangladesh"}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="bg-blue-100 p-3 rounded-full mr-4">
                <Mail className="h-6 w-6 text-blue-700" />
              </div>
              <div>
                <h3 className="font-bold text-blue-950 uppercase tracking-wider mb-1">Email Us</h3>
                <p className="text-gray-600">{settings.email || "mdashequealahi@gmail.com"}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="bg-blue-100 p-3 rounded-full mr-4">
                <Phone className="h-6 w-6 text-blue-700" />
              </div>
              <div>
                <h3 className="font-bold text-blue-950 uppercase tracking-wider mb-1">Call Us</h3>
                <p className="text-gray-600">{settings.phoneNumber || "+880 1318-50108"}</p>
              </div>
            </div>
          </div>

          <h3 className="text-xl font-bold text-blue-950 uppercase tracking-wide mb-6">Social Media</h3>
          <div className="flex space-x-4">
                  {settings.facebookUrl && (
                     <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="bg-blue-950 text-white p-3 rounded-sm hover:bg-amber-500 transition-colors">
                        <Facebook className="h-6 w-6" />
                     </a>
                  )}
                  {settings.instagramUrl && (
                     <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="bg-blue-950 text-white p-3 rounded-sm hover:bg-amber-500 transition-colors">
                        <Instagram className="h-6 w-6" />
                     </a>
                  )}
                  {settings.youtubeUrl && (
                     <a href={settings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="bg-blue-950 text-white p-3 rounded-sm hover:bg-amber-500 transition-colors">
                        <Youtube className="h-6 w-6" />
                     </a>
                  )}
                  {settings.whatsappNumber && (
                     <a href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="bg-blue-950 text-white p-3 rounded-sm hover:bg-amber-500 transition-colors">
                        <MessageCircle className="h-6 w-6" />
                     </a>
                  )}
                </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white p-8 md:p-10 rounded-sm shadow-xl border-t-4 border-blue-950">
          <h3 className="text-2xl font-bold text-blue-950 uppercase tracking-wide mb-6">Send a Message</h3>
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="firstName" className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">First Name</label>
                <input 
                  type="text" 
                  id="firstName" 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow"
                  placeholder="John"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Last Name</label>
                <input 
                  type="text" 
                  id="lastName" 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow"
                  placeholder="Doe"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Email Address</label>
              <input 
                type="email" 
                id="email" 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow"
                placeholder="john@example.com"
              />
            </div>
            
            <div>
              <label htmlFor="subject" className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Subject</label>
              <select 
                id="subject" 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow"
              >
                <option>General Inquiry</option>
                <option>Team Registration</option>
                <option>Sponsorship</option>
                <option>Media/Press</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="message" className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Message</label>
              <textarea 
                id="message" 
                rows={5}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow resize-none"
                placeholder="How can we help you?"
              ></textarea>
            </div>
            
            <button 
              type="submit"
              className="w-full bg-blue-950 hover:bg-blue-900 text-white font-bold py-4 px-8 rounded-sm uppercase tracking-widest transition-colors shadow-md flex items-center justify-center group"
            >
              Send Message <Send className="ml-3 h-5 w-5 transform group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
