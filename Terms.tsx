import { Shield, AlertCircle, Scale, Gavel, Handshake, Users, FileText } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

export default function Terms() {
  const { settings } = useSettings();

  return (
    <div className="flex flex-col flex-grow bg-white">
      {/* Page Header */}
      <div className="bg-blue-950 py-16 md:py-24 border-b-4 border-amber-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-4">
            Terms & <span className="text-amber-500">Conditions</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto font-medium tracking-wide">
            Rules and guidelines for participating in the RSFL
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="prose prose-lg max-w-none text-gray-600 space-y-12">
          
          <section>
            <div className="flex items-center mb-6">
              <Handshake className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Acceptance of Terms</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              By accessing and using the {settings.websiteName} ({settings.shortName}) website, registering for an account, or participating in our tournaments, you agree to comply with and be bound by these Terms & Conditions. If you do not agree with any part of these terms, you must not use our website or services.
            </p>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Users className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Eligibility & User Accounts</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              <strong>Eligibility:</strong> Participation in RSFL tournaments is subject to specific age and registration requirements detailed on individual tournament pages.
            </p>
            <p className="mt-4">
              <strong>User Accounts:</strong> When you create an account, you must provide accurate, complete, and current information. You are responsible for safeguarding your password (managed securely via Firebase) and for all activities that occur under your account. You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account.
            </p>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <FileText className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Tournament Registration</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              Registering a team for an RSFL tournament indicates a commitment to participate. Registration fees, where applicable, are non-refundable unless a tournament is canceled by RSFL organizers. Teams must submit accurate rosters and comply with all specific tournament rules regarding player eligibility.
            </p>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Shield className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Code of Conduct & Fair Play</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              The RSFL enforces a strict Fair Play Policy. We have zero tolerance for:
            </p>
            <ul className="list-disc pl-6 space-y-2 marker:text-amber-500 mt-4">
              <li>Physical or verbal abuse towards referees, opposing players, staff, or fans.</li>
              <li>Discrimination, racism, or hate speech of any kind.</li>
              <li>Match-fixing or deliberately underperforming.</li>
              <li>Falsifying player identities or using unregistered players.</li>
            </ul>
            <p className="mt-4 text-red-600 font-bold">
              Violations of this Code of Conduct may result in immediate match forfeiture, point deductions, player suspension, or permanent expulsion from the league.
            </p>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <AlertCircle className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Account Suspension</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              We reserve the right to suspend or terminate your account and refuse any and all current or future use of the Service for any reason at any time. Such termination will result in the deactivation or deletion of your Account or your access to your Account.
            </p>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Scale className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Limitation of Liability & IP</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              <strong>Intellectual Property:</strong> The Service and its original content, features, and functionality are and will remain the exclusive property of RSFL and its licensors.
            </p>
            <p className="mt-4">
              <strong>Website Availability:</strong> We do not guarantee that our site, or any content on it, will always be available or be uninterrupted. We may suspend, withdraw, or restrict the availability of all or any part of our site for business and operational reasons.
            </p>
            <p className="mt-4">
              <strong>Limitation of Liability:</strong> In no event shall RSFL, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
            </p>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <Gavel className="w-8 h-8 text-amber-500 mr-4" />
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wider m-0">Governing Law & Changes</h2>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-6"></div>
            <p>
              These Terms shall be governed and construed in accordance with the laws of the jurisdiction where RSFL operates, without regard to its conflict of law provisions.
            </p>
            <p className="mt-4">
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will try to provide at least 30 days notice prior to any new terms taking effect.
            </p>
          </section>

          <section className="bg-gray-50 p-6 rounded-sm border border-gray-200 mt-6">
             <p className="font-bold text-blue-950 uppercase tracking-wider mb-2">Contact Information</p>
             <p>If you have any questions about these Terms, please contact us at:</p>
             <p className="mt-4 font-bold text-amber-600">{settings.email || 'contactus.webcode@gmail.com'}</p>
          </section>

        </div>
      </div>
    </div>
  );
}
