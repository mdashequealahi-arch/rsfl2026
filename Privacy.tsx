import { Shield, Lock, FileText, Settings, Database, Activity, Mail } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

export default function Privacy() {
  const { settings } = useSettings();

  return (
    <div className="flex flex-col flex-grow bg-white">
      {/* Page Header */}
      <div className="bg-blue-950 py-16 md:py-24 border-b-4 border-amber-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-4">
            Privacy <span className="text-amber-500">Policy</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto font-medium tracking-wide">
            How we collect, use, and protect your information
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="prose prose-lg max-w-none text-gray-600 space-y-12">
          
          <section>
            <div className="flex items-center mb-6">
              <FileText className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Introduction</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              Welcome to the {settings.websiteName} ({settings.shortName}). We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you as to how we look after your personal data when you visit our website and tell you about your privacy rights and how the law protects you.
            </p>
            <p>
              We only collect information necessary for account creation, tournament participation, and website functionality.
            </p>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Database className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Information We Collect</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              Personal data, or personal information, means any information about an individual from which that person can be identified. We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:
            </p>
            <ul className="list-disc pl-6 space-y-2 marker:text-amber-500">
              <li><strong>Identity Data</strong> includes first name, last name, username or similar identifier, and title.</li>
              <li><strong>Contact Data</strong> includes email address and telephone numbers.</li>
              <li><strong>Technical Data</strong> includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location, browser plug-in types and versions, operating system and platform, and other technology on the devices you use to access this website.</li>
              <li><strong>Profile Data</strong> includes your username and password, your interests, preferences, feedback and survey responses.</li>
              <li><strong>Usage Data</strong> includes information about how you use our website, products and services.</li>
            </ul>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Activity className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">How We Use Your Information</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2 marker:text-amber-500">
              <li>Where we need to perform the contract we are about to enter into or have entered into with you (e.g., tournament registration).</li>
              <li>Where it is necessary for our legitimate interests (or those of a third party) and your interests and fundamental rights do not override those interests.</li>
              <li>Where we need to comply with a legal obligation.</li>
              <li>To manage your account, support teams, and provide live updates of league fixtures.</li>
            </ul>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Settings className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Cookies & Local Storage</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              You can set your browser to refuse all or some browser cookies, or to alert you when websites set or access cookies. If you disable or refuse cookies, please note that some parts of this website may become inaccessible or not function properly. We use local storage primarily to maintain your session securely and store necessary application state.
            </p>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Shield className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Third-Party Services</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              Our website utilizes trusted third-party services to ensure functionality and performance:
            </p>
            <ul className="list-disc pl-6 space-y-2 marker:text-amber-500">
              <li><strong>Firebase:</strong> We use Firebase (by Google) for database hosting and secure authentication. User passwords are securely hashed and managed by Firebase Authentication and are <strong>never</strong> visible to RSFL administrators or staff.</li>
              <li><strong>Google Analytics:</strong> We may use Analytics to understand website traffic and improve user experience.</li>
              <li><strong>Facebook Live:</strong> Our Live Stream page may embed the Facebook Live player, which is subject to Meta's privacy policies.</li>
            </ul>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Lock className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Data Security</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorised way, altered or disclosed. In addition, we limit access to your personal data to those employees, agents, contractors and other third parties who have a business need to know.
            </p>
          </section>
          
          <section>
            <div className="flex items-center mb-6">
              <FileText className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">User Rights & Children's Privacy</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              Under certain circumstances, you have rights under data protection laws in relation to your personal data, including the right to request access, correction, erasure, or restriction of processing.
            </p>
            <p className="mt-4">
              <strong>Children's Privacy:</strong> Our website and tournaments are primarily directed to individuals of legal playing age. We do not knowingly collect data relating to children without parental consent.
            </p>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Mail className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Changes to This Policy & Contact</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              We keep our privacy policy under regular review. This version was last updated in August 2026.
            </p>
            <div className="bg-gray-50 p-6 rounded-sm border border-gray-200 mt-6">
              <p className="font-bold text-blue-950 uppercase tracking-wider mb-2">Contact Information</p>
              <p>If you have any questions about this privacy policy or our privacy practices, please contact us at:</p>
              <p className="mt-4 font-bold text-amber-600">{settings.email || 'contactus.webcode@gmail.com'}</p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
