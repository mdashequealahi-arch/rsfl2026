import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, User, Activity, Award, Calendar, Hash, MapPin } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc } from 'firebase/firestore';
import { Player, Team } from '../types';
import Image from '../components/Image';
import { onSnapshotSafe as onSnapshot } from '../lib/firebase-safe';

export default function PlayerDetail() {
  const { id } = useParams<{ id: string }>();
  const [player, setPlayer] = useState<Player | null>(null);
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    
    const unsubPlayer = onSnapshot(doc(db, 'players', id), (docSnapshot) => {
      if (docSnapshot.exists()) {
        const pData = { id: docSnapshot.id, ...docSnapshot.data() } as Player;
        setPlayer(pData);
        
        // Fetch team
        if (pData.teamId) {
           onSnapshot(doc(db, 'teams', pData.teamId), (teamSnap) => {
             if (teamSnap.exists()) {
               setTeam({ id: teamSnap.id, ...teamSnap.data() } as Team);
             }
           });
        }
      } else {
        setPlayer(null);
      }
      setLoading(false);
    });

    return () => {
      unsubPlayer();
    };
  }, [id]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading player details...</div>;
  }

  if (!player) {
    return <Navigate to="/teams" replace />;
  }

  return (
    <div className="flex flex-col flex-grow bg-gray-50">
      
      {/* Player Hero */}
      <div className="relative bg-blue-950 pt-20 pb-32">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-900/50 blur-3xl"></div>
          <div className="absolute top-1/2 -left-24 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl"></div>
        </div>
        
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
           {team ? (
             <Link to={`/teams/${team.id}`} className="inline-flex items-center text-gray-400 hover:text-white uppercase tracking-wider text-sm font-bold mb-8 transition-colors">
               <ArrowLeft className="mr-2 h-4 w-4" /> Back to {team.name}
             </Link>
           ) : (
             <Link to="/teams" className="inline-flex items-center text-gray-400 hover:text-white uppercase tracking-wider text-sm font-bold mb-8 transition-colors">
               <ArrowLeft className="mr-2 h-4 w-4" /> Back to Teams
             </Link>
           )}

           <div className="flex flex-col md:flex-row items-center md:items-end md:space-x-8">
             <div className="w-48 h-48 md:w-64 md:h-64 rounded-sm overflow-hidden border-4 border-amber-500 shadow-2xl bg-white flex-shrink-0 relative z-20 md:-mb-24 mb-6">
                {player.photo ? (
                  <Image src={player.photo} alt={player.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-300">
                    <User className="w-32 h-32" />
                  </div>
                )}
             </div>
             
             <div className="text-center md:text-left flex-grow pb-4">
                <div className="flex items-center justify-center md:justify-start space-x-4 mb-2">
                   <span className="text-amber-500 text-5xl md:text-7xl font-black">{player.jerseyNumber}</span>
                   <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight">{player.name}</h1>
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-4">
                   <span className="bg-blue-900 text-blue-200 text-sm font-bold px-3 py-1 rounded-sm uppercase tracking-wider border border-blue-800">
                     {player.position}
                   </span>
                   {team && (
                     <Link to={`/teams/${team.id}`} className="bg-amber-500 text-blue-950 text-sm font-bold px-3 py-1 rounded-sm uppercase tracking-wider hover:bg-amber-400 transition-colors">
                       {team.name}
                     </Link>
                   )}
                   {player.status === 'Archived' && (
                     <span className="bg-gray-600 text-white text-sm font-bold px-3 py-1 rounded-sm uppercase tracking-wider">
                       Archived
                     </span>
                   )}
                </div>
             </div>
           </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-32 pb-16 w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Sidebar Info */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200">
              <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wide flex items-center mb-4">
                <User className="mr-2 h-5 w-5 text-amber-500" /> Personal Info
              </h3>
              <div className="w-12 h-1 bg-amber-500 mb-6"></div>
              
              <dl className="space-y-4">
                <div>
                  <dt className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nationality</dt>
                  <dd className="text-sm font-bold text-gray-900 mt-1 flex items-center">
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" /> {player.nationality || 'Not specified'}
                  </dd>
                </div>
                <div className="pt-3 border-t border-gray-100">
                  <dt className="text-xs font-bold text-gray-400 uppercase tracking-wider">Date of Birth</dt>
                  <dd className="text-sm font-bold text-gray-900 mt-1 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-gray-400" /> {player.dob ? new Date(player.dob).toLocaleDateString() : 'Not specified'}
                  </dd>
                </div>
                <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-xs font-bold text-gray-400 uppercase tracking-wider">Height</dt>
                    <dd className="text-sm font-bold text-gray-900 mt-1">{player.height || 'N/A'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold text-gray-400 uppercase tracking-wider">Weight</dt>
                    <dd className="text-sm font-bold text-gray-900 mt-1">{player.weight || 'N/A'}</dd>
                  </div>
                </div>
                <div className="pt-3 border-t border-gray-100">
                  <dt className="text-xs font-bold text-gray-400 uppercase tracking-wider">Preferred Foot</dt>
                  <dd className="text-sm font-bold text-gray-900 mt-1">{player.preferredFoot || 'Right'}</dd>
                </div>
              </dl>
           </div>
        </div>

        {/* Main Stats Area */}
        <div className="lg:col-span-2 space-y-8">
           <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200">
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wide flex items-center mb-6">
                <Activity className="mr-3 h-6 w-6 text-amber-500" /> Career Statistics
              </h2>
              <div className="w-16 h-1 bg-amber-500 mb-8"></div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                 
                 <div className="bg-gray-50 p-6 rounded-sm border border-gray-100 text-center flex flex-col justify-center items-center">
                   <span className="block text-4xl font-black text-blue-950 mb-2">{player.matchesPlayed || 0}</span>
                   <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Matches</span>
                 </div>
                 
                 <div className="bg-gray-50 p-6 rounded-sm border border-gray-100 text-center flex flex-col justify-center items-center">
                   <span className="block text-4xl font-black text-blue-950 mb-2">{player.goals || 0}</span>
                   <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Goals</span>
                 </div>
                 
                 <div className="bg-gray-50 p-6 rounded-sm border border-gray-100 text-center flex flex-col justify-center items-center">
                   <span className="block text-4xl font-black text-blue-950 mb-2">{player.assists || 0}</span>
                   <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Assists</span>
                 </div>
                 
                 {player.position?.includes('GK') || player.position?.includes('Goalkeeper') ? (
                   <div className="bg-gray-50 p-6 rounded-sm border border-gray-100 text-center flex flex-col justify-center items-center">
                     <span className="block text-4xl font-black text-blue-950 mb-2">{player.cleanSheets || 0}</span>
                     <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Clean Sheets</span>
                   </div>
                 ) : null}

                 <div className="bg-gray-50 p-6 rounded-sm border border-gray-100 text-center flex flex-col justify-center items-center relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-8 h-8 bg-yellow-400 transform translate-x-4 -translate-y-4 rotate-45"></div>
                   <span className="block text-4xl font-black text-blue-950 mb-2">{player.yellowCards || 0}</span>
                   <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Yellow Cards</span>
                 </div>
                 
                 <div className="bg-gray-50 p-6 rounded-sm border border-gray-100 text-center flex flex-col justify-center items-center relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-8 h-8 bg-red-600 transform translate-x-4 -translate-y-4 rotate-45"></div>
                   <span className="block text-4xl font-black text-blue-950 mb-2">{player.redCards || 0}</span>
                   <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Red Cards</span>
                 </div>

              </div>
           </div>
        </div>

      </div>
    </div>
  );
}
