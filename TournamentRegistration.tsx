import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { Tournament } from '../types';
import { ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';

export default function TournamentRegistration() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [participantName, setParticipantName] = useState(userProfile?.name || '');
  const [teamName, setTeamName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [existingRegistration, setExistingRegistration] = useState(false);

  useEffect(() => {
    if (!id || !userProfile) return;

    const fetchTournamentAndCheckRegistration = async () => {
      try {
        const docRef = doc(db, 'tournaments', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const tData = { id: docSnap.id, ...docSnap.data() } as Tournament;
          setTournament(tData);
          
          if (tData.status !== 'Registration Open') {
            setError('Registration is not open for this tournament.');
          }

          // Check if already registered
          const q = query(
            collection(db, 'registrations'), 
            where('tournamentId', '==', id),
            where('userId', '==', userProfile.id)
          );
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            setExistingRegistration(true);
          }
        } else {
          setError('Tournament not found.');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load tournament details.');
      } finally {
        setLoading(false);
      }
    };

    fetchTournamentAndCheckRegistration();
  }, [id, userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || !tournament || !id) return;
    
    setSubmitting(true);
    setError('');

    try {
      await addDoc(collection(db, 'registrations'), {
        userId: userProfile.id,
        participantName,
        teamName,
        tournamentId: id,
        tournamentName: tournament.name,
        registrationFee: tournament.registrationFee || 0,
        paymentMethod: 'Cash',
        paymentStatus: 'Unpaid',
        registrationStatus: 'Pending',
        dateRegistered: new Date().toISOString(),
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to submit registration.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex-grow flex items-center justify-center min-h-[50vh] text-gray-500 font-bold uppercase tracking-widest">Loading...</div>;
  }

  if (error && !tournament) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[50vh] p-4 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">Error</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link to="/tournaments" className="px-6 py-2 bg-blue-950 text-white font-bold rounded-sm">Back to Tournaments</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-grow bg-gray-50 p-6 md:p-12">
      <div className="max-w-3xl mx-auto w-full">
        <Link to={`/tournaments/${id}`} className="inline-flex items-center text-blue-900 hover:text-amber-500 font-bold uppercase tracking-wider text-sm mb-6 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Tournament
        </Link>
        
        <div className="bg-white p-8 rounded-sm shadow-md border-t-4 border-amber-500">
          <h1 className="text-3xl font-black text-blue-950 uppercase tracking-tight mb-2">
            Tournament Registration
          </h1>
          <p className="text-gray-600 mb-8 font-medium">{tournament?.name}</p>
          
          {success ? (
            <div className="bg-green-50 border border-green-200 text-green-800 p-6 rounded-sm mb-6 text-center">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold uppercase tracking-wider mb-2">Registration Submitted</h3>
              <p className="mb-4 font-medium">Please pay the registration fee in cash to an RSFL organizer. Your registration will be approved after the payment is verified.</p>
              <Link to="/dashboard" className="inline-block px-6 py-3 bg-blue-950 text-white font-bold uppercase tracking-wider rounded-sm hover:bg-blue-900 transition-colors">
                Go to Dashboard
              </Link>
            </div>
          ) : existingRegistration ? (
             <div className="bg-blue-50 border border-blue-200 text-blue-800 p-6 rounded-sm mb-6 text-center">
              <AlertCircle className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold uppercase tracking-wider mb-2">Already Registered</h3>
              <p className="mb-4 font-medium">You have already submitted a registration for this tournament. Please check your dashboard for status.</p>
              <Link to="/dashboard" className="inline-block px-6 py-3 bg-blue-950 text-white font-bold uppercase tracking-wider rounded-sm hover:bg-blue-900 transition-colors">
                Go to Dashboard
              </Link>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-sm mb-6">
              {error}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Participant Name</label>
                <input
                  type="text"
                  required
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Your full name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Team Name</label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="E.g., Dhaka Strikers"
                />
              </div>
              
              <div className="bg-gray-50 p-4 border border-gray-200 rounded-sm">
                <h3 className="font-bold text-blue-950 uppercase tracking-wider mb-2">Payment Details</h3>
                <div className="flex justify-between items-center border-b border-gray-200 pb-2 mb-2">
                  <span className="text-gray-600">Registration Fee:</span>
                  <span className="font-black text-lg text-green-600">৳{tournament?.registrationFee?.toLocaleString('en-IN') || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Payment Method:</span>
                  <span className="font-bold text-blue-950">Cash</span>
                </div>
                <p className="text-sm text-gray-500 mt-4 italic">
                  Note: The only accepted payment method is Cash (BDT). Registration is not confirmed until the organizer verifies the cash payment.
                </p>
              </div>
              
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-amber-500 hover:bg-amber-400 text-blue-950 font-black uppercase tracking-widest py-4 px-6 rounded-sm shadow-md transition-colors disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Confirm Registration'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
