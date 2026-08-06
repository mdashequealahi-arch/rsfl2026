import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Calendar as CalendarIcon, Clock, MapPin, Activity, ShieldAlert, Award } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc } from 'firebase/firestore';
import { Fixture, Team, Tournament } from '../types';
import Image from '../components/Image';
import { onSnapshotSafe as onSnapshot } from '../lib/firebase-safe';

export default function MatchDetail() {
  const { id } = useParams<{ id: string }>();
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [homeTeam, setHomeTeam] = useState<Team | null>(null);
  const [awayTeam, setAwayTeam] = useState<Team | null>(null);
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [localClock, setLocalClock] = useState(0);

  useEffect(() => {
    if (!id) return;
    
    const unsubFixture = onSnapshot(doc(db, 'fixtures', id), (docSnapshot) => {
      if (docSnapshot.exists()) {
        const fData = { id: docSnapshot.id, ...docSnapshot.data() } as Fixture;
        setFixture(fData);
        
        if (fData.homeTeamId) {
           onSnapshot(doc(db, 'teams', fData.homeTeamId), (ts) => {
             if (ts.exists()) setHomeTeam({ id: ts.id, ...ts.data() } as Team);
           });
        }
        if (fData.awayTeamId) {
           onSnapshot(doc(db, 'teams', fData.awayTeamId), (ts) => {
             if (ts.exists()) setAwayTeam({ id: ts.id, ...ts.data() } as Team);
           });
        }
        if (fData.tournamentId) {
           onSnapshot(doc(db, 'tournaments', fData.tournamentId), (ts) => {
             if (ts.exists()) setTournament({ id: ts.id, ...ts.data() } as Tournament);
           });
        }
      } else {
        setFixture(null);
      }
      setLoading(false);
    });

    return () => {
      unsubFixture();
    };
  }, [id]);

  
  useEffect(() => {
    if (!fixture) return;
    let interval: any;
    if (fixture.clockRunning && fixture.clockUpdatedAt) {
      const updateClock = () => {
        const now = Date.now();
        const diffSeconds = Math.floor((now - fixture.clockUpdatedAt) / 1000);
        setLocalClock((fixture.clockTime || 0) + diffSeconds);
      };
      updateClock();
      interval = setInterval(updateClock, 1000);
    } else {
      setLocalClock(fixture.clockTime || 0);
    }
    return () => clearInterval(interval);
  }, [fixture?.clockRunning, fixture?.clockTime, fixture?.clockUpdatedAt]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };
  
  if (loading) return <div className="p-12 text-center text-gray-500">Loading match details...</div>;
  if (!fixture || !fixture.published) return <Navigate to="/fixtures" replace />;

  return (
    <div className="flex flex-col flex-grow bg-gray-50 pb-16">
      
      {/* Top Banner */}
      <div className="bg-blue-950 pt-8 pb-32 border-t border-blue-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518605368461-1ee9c3c1266e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link to="/fixtures" className="inline-flex items-center text-gray-400 hover:text-white uppercase tracking-wider text-sm font-bold mb-8 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Fixtures
          </Link>
          
          <div className="text-center mb-8">
            <h2 className="text-amber-500 font-bold uppercase tracking-widest text-sm mb-2">{tournament?.name || 'Tournament'}</h2>
            <h3 className="text-white font-black text-xl md:text-2xl uppercase tracking-wider">
               {fixture.stage} {fixture.matchNumber ? `- Match ${fixture.matchNumber}` : ''}
            </h3>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-20 w-full">
         
         {/* Scoreboard Card */}
         <div className="bg-white rounded-sm shadow-xl border border-gray-200 overflow-hidden">
            
            <div className="p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
               
               {/* Home Team */}
               <div className="flex-1 flex flex-col items-center w-full">
                  <Link to={`/teams/${fixture.homeTeamId}`} className="group flex flex-col items-center">
                     <div className="w-32 h-32 md:w-40 md:h-40 bg-white border-4 border-gray-100 rounded-sm shadow-md p-2 mb-4 group-hover:border-amber-500 transition-colors flex items-center justify-center">
                        {homeTeam?.logo ? (
                           <Image src={homeTeam.logo} alt={homeTeam.name} className="w-full h-full object-contain" />
                        ) : (
                           <span className="text-gray-400 font-black text-3xl">{homeTeam?.shortName || homeTeam?.name.substring(0,3) || 'TBA'}</span>
                        )}
                     </div>
                     <h3 className="text-2xl md:text-3xl font-black text-blue-950 text-center group-hover:text-amber-600 transition-colors uppercase tracking-tight">{homeTeam?.name || 'TBA'}</h3>
                     {homeTeam?.shortName && <span className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">{homeTeam.shortName}</span>}
                  </Link>
               </div>

               {/* Score / Status */}
               <div className="flex flex-col items-center justify-center px-4 w-full md:w-auto shrink-0">
                  <div className="flex flex-col items-center mb-6">
                     <div className={`px-4 py-1.5 rounded-full text-sm font-black uppercase tracking-widest shadow-inner ${
                     fixture.status === 'Live' ? 'bg-red-600 text-white animate-pulse' :
                     fixture.status === 'Finished' ? 'bg-blue-950 text-white' :
                     fixture.status === 'Upcoming' ? 'bg-green-500 text-white' :
                     'bg-yellow-400 text-blue-950'
                  }`}>
                     {fixture.status}
                  </div>
                  {(fixture.status === 'Live' || fixture.period) && (
                     <div className="mt-3 flex flex-col items-center">
                        <span className="text-3xl font-black text-blue-950 font-mono tracking-tighter">{formatTime(localClock)}</span>
                        <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">{fixture.period}</span>
                     </div>
                  )}
                  </div>

                  {fixture.status === 'Live' || fixture.status === 'Finished' ? (
                     <div className="text-6xl md:text-8xl font-black text-blue-950 flex items-center space-x-6 tracking-tighter">
                        <span>{fixture.homeScore || 0}</span>
                        <span className="text-gray-300 font-light">-</span>
                        <span>{fixture.awayScore || 0}</span>
                     </div>
                  ) : (
                     <div className="text-5xl md:text-6xl font-black text-gray-200 tracking-tighter">VS</div>
                  )}
                  
                  {fixture.penaltyResult && fixture.status === 'Finished' && (
                     <div className="text-lg font-bold text-gray-600 mt-4 bg-gray-100 px-4 py-2 rounded-sm border border-gray-200">
                        Penalties: {fixture.penaltyResult}
                     </div>
                  )}
               </div>

               {/* Away Team */}
               <div className="flex-1 flex flex-col items-center w-full">
                  <Link to={`/teams/${fixture.awayTeamId}`} className="group flex flex-col items-center">
                     <div className="w-32 h-32 md:w-40 md:h-40 bg-white border-4 border-gray-100 rounded-sm shadow-md p-2 mb-4 group-hover:border-amber-500 transition-colors flex items-center justify-center">
                        {awayTeam?.logo ? (
                           <Image src={awayTeam.logo} alt={awayTeam.name} className="w-full h-full object-contain" />
                        ) : (
                           <span className="text-gray-400 font-black text-3xl">{awayTeam?.shortName || awayTeam?.name.substring(0,3) || 'TBA'}</span>
                        )}
                     </div>
                     <h3 className="text-2xl md:text-3xl font-black text-blue-950 text-center group-hover:text-amber-600 transition-colors uppercase tracking-tight">{awayTeam?.name || 'TBA'}</h3>
                     {awayTeam?.shortName && <span className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">{awayTeam.shortName}</span>}
                  </Link>
               </div>
            </div>

            <div className="bg-gray-50 px-8 py-6 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-6">
               <div className="flex items-center justify-center text-gray-700 bg-white p-4 rounded-sm border border-gray-200">
                  <CalendarIcon className="w-5 h-5 mr-3 text-amber-500" />
                  <span className="font-bold uppercase tracking-wider text-sm">{new Date(fixture.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
               </div>
               <div className="flex items-center justify-center text-gray-700 bg-white p-4 rounded-sm border border-gray-200">
                  <Clock className="w-5 h-5 mr-3 text-amber-500" />
                  <span className="font-bold uppercase tracking-wider text-sm">{fixture.time || 'Time TBD'} {fixture.matchDuration ? `(${fixture.matchDuration}')` : ''}</span>
               </div>
               <div className="flex items-center justify-center text-gray-700 bg-white p-4 rounded-sm border border-gray-200">
                  <MapPin className="w-5 h-5 mr-3 text-amber-500" />
                  <span className="font-bold uppercase tracking-wider text-sm">{fixture.venue || 'Venue TBD'}</span>
               </div>
            </div>

         </div>

         {/* Match Info Details */}
         <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200">
               <h3 className="text-xl font-bold text-blue-950 uppercase tracking-wide flex items-center mb-6">
                  <Activity className="w-5 h-5 mr-3 text-amber-500" /> Match Information
               </h3>
               <div className="w-12 h-1 bg-amber-500 mb-6"></div>
               
               <dl className="space-y-4">
                  <div className="flex justify-between py-3 border-b border-gray-100">
                     <dt className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tournament</dt>
                     <dd className="text-sm font-bold text-blue-950">{tournament?.name}</dd>
                  </div>
                  <div className="flex justify-between py-3 border-b border-gray-100">
                     <dt className="text-xs font-bold text-gray-500 uppercase tracking-wider">Stage</dt>
                     <dd className="text-sm font-bold text-blue-950">{fixture.stage}</dd>
                  </div>
                  <div className="flex justify-between py-3 border-b border-gray-100">
                     <dt className="text-xs font-bold text-gray-500 uppercase tracking-wider">Match Number</dt>
                     <dd className="text-sm font-bold text-blue-950">{fixture.matchNumber || '-'}</dd>
                  </div>
                  <div className="flex justify-between py-3 border-b border-gray-100">
                     <dt className="text-xs font-bold text-gray-500 uppercase tracking-wider">Duration</dt>
                     <dd className="text-sm font-bold text-blue-950">{fixture.matchDuration ? `${fixture.matchDuration} Minutes` : '-'}</dd>
                  </div>
               </dl>
            </div>

            <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200">
               <h3 className="text-xl font-bold text-blue-950 uppercase tracking-wide flex items-center mb-6">
                  <ShieldAlert className="w-5 h-5 mr-3 text-amber-500" /> Officials
               </h3>
               <div className="w-12 h-1 bg-amber-500 mb-6"></div>
               
               <dl className="space-y-4">
                  <div className="flex justify-between py-3 border-b border-gray-100">
                     <dt className="text-xs font-bold text-gray-500 uppercase tracking-wider">Main Referee</dt>
                     <dd className="text-sm font-bold text-blue-950">{fixture.referee || 'To be announced'}</dd>
                  </div>
               </dl>

               {fixture.status === 'Finished' && fixture.winnerId && (
                  <div className="mt-8 bg-amber-50 p-6 rounded-sm border border-amber-200 flex items-center">
                     <div className="bg-amber-100 p-3 rounded-full mr-4">
                        <Award className="w-8 h-8 text-amber-600" />
                     </div>
                     <div>
                        <span className="block text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Match Winner</span>
                        <span className="block text-lg font-black text-blue-950 uppercase tracking-tight">
                           {fixture.winnerId === homeTeam?.id ? homeTeam?.name : awayTeam?.name}
                        </span>
                     </div>
                  </div>
               )}
            </div>
         </div>

            {/* Match Events Timeline */}
            <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200 md:col-span-2 mt-8">
               <h3 className="text-xl font-bold text-blue-950 uppercase tracking-wide flex items-center mb-6">
                  <Activity className="w-5 h-5 mr-3 text-amber-500" /> Match Events
               </h3>
               <div className="w-12 h-1 bg-amber-500 mb-8"></div>
               
               {(!fixture.events || fixture.events.length === 0) ? (
                  <div className="text-center py-12 text-gray-400 font-bold uppercase tracking-wider text-sm bg-gray-50 rounded-sm border border-gray-100">
                     No events recorded yet.
                  </div>
               ) : (
                  <div className="space-y-4">
                     {[...fixture.events].sort((a, b) => b.minute - a.minute).map((ev) => {
                        const isHome = ev.teamId === fixture.homeTeamId;
                        return (
                           <div key={ev.id} className={`flex items-center ${isHome ? 'flex-row' : 'flex-row-reverse'} p-4 bg-gray-50 border border-gray-100 rounded-sm hover:border-amber-200 transition-colors`}>
                              <div className={`w-12 h-12 flex-shrink-0 flex items-center justify-center font-black text-xl bg-white shadow-sm border border-gray-200 rounded-sm text-blue-950 ${isHome ? 'mr-6' : 'ml-6'}`}>
                                 {ev.minute}'
                              </div>
                              <div className={`flex-1 flex flex-col ${isHome ? 'items-start text-left' : 'items-end text-right'}`}>
                                 <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm mb-2 text-white ${
                                    ev.type === 'Goal' ? 'bg-green-600' :
                                    ev.type === 'Yellow Card' ? 'bg-yellow-500' :
                                    ev.type === 'Red Card' ? 'bg-red-600' :
                                    'bg-blue-500'
                                 }`}>
                                    {ev.type}
                                 </span>
                                 <div className="text-lg font-bold text-blue-950">
                                    {ev.type === 'Substitution' ? (
                                       <div className="flex flex-col">
                                          <span className="text-green-600">In: {ev.playerId}</span>
                                          <span className="text-red-500 text-sm">Out: {ev.playerOutId}</span>
                                       </div>
                                    ) : (
                                       ev.playerId || 'Unknown Player'
                                    )}
                                 </div>
                                 <div className="text-xs font-bold text-gray-500 uppercase mt-1">
                                    {isHome ? homeTeam?.name : awayTeam?.name}
                                 </div>
                              </div>
                           </div>
                        );
                     })}
                  </div>
               )}
            </div>

      </div>
    </div>
  );
}
