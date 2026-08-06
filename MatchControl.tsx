import { logAction } from '../../lib/audit';
import { useAuth } from '../../contexts/AuthContext';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, Pause, Square, RotateCcw, Plus, Minus, X, Activity, UserPlus, StopCircle, Check } from 'lucide-react';
import { db } from '../../lib/firebase';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { Fixture, Team, MatchEvent, MatchEventType } from '../../types';
import { onSnapshotSafe as onSnapshot } from '../../lib/firebase-safe';

export default function AdminMatchControl() {
  const { userProfile, hasPermission } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [homeTeam, setHomeTeam] = useState<Team | null>(null);
  const [awayTeam, setAwayTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);

  // Local Clock State
  const [localClock, setLocalClock] = useState(0);

  // Event Modal
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventType, setEventType] = useState<MatchEventType>('Goal');
  const [eventTeamId, setEventTeamId] = useState('');
  const [eventPlayerId, setEventPlayerId] = useState(''); // Text input for player name for simplicity since we don't have players explicitly fetched or could just use a string
  const [eventPlayerOutId, setEventPlayerOutId] = useState('');
  const [eventMinute, setEventMinute] = useState('');

  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(doc(db, 'fixtures', id), (docSnap) => {
      if (docSnap.exists()) {
        const f = { id: docSnap.id, ...docSnap.data() } as Fixture;
        setFixture(f);
        
        // Fetch teams
        if (f.homeTeamId) onSnapshot(doc(db, 'teams', f.homeTeamId), s => setHomeTeam({ id: s.id, ...s.data() } as Team));
        if (f.awayTeamId) onSnapshot(doc(db, 'teams', f.awayTeamId), s => setAwayTeam({ id: s.id, ...s.data() } as Team));
      }
      setLoading(false);
    });
    return () => unsub();
  }, [id]);

  if (!hasPermission('matches') && !hasPermission('fixtures')) return <div className="p-8 text-red-500 font-bold">Access Denied</div>;

  // Clock sync
  useEffect(() => {
    if (!fixture) return;
    
    let interval: any;
    if (fixture.clockRunning && fixture.clockUpdatedAt) {
      const updateClock = () => {
        const now = Date.now();
        const diffSeconds = Math.floor((now - fixture.clockUpdatedAt!) / 1000);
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

  const updateFixture = async (data: Partial<Fixture>) => {
    if (!id) return;
    try {
      await updateDoc(doc(db, 'fixtures', id), data);
    } catch (error) {
      console.error("Error updating fixture:", error);
    }
  };

  const handleStartResume = () => {
    updateFixture({
      status: 'Live',
      clockRunning: true,
      clockUpdatedAt: Date.now()
    });
  };

  const handlePause = () => {
    updateFixture({
      clockRunning: false,
      clockTime: localClock
    });
  };

  const handleCancelMatch = () => {
    if(window.confirm('Cancel this match?')){
      updateFixture({
        status: 'Cancelled',
        clockRunning: false,
        clockTime: localClock
      });
    }
  };

  const handleEnd = () => {
    updateFixture({
      status: 'Finished',
      clockRunning: false,
      clockTime: localClock,
      period: 'Full Time'
    });
  };

  const handleReset = () => {
    if(window.confirm('Reset match entirely? This clears clock, scores and events.')){
      updateFixture({
        status: 'Upcoming',
        clockRunning: false,
        clockTime: 0,
        homeScore: 0,
        awayScore: 0,
        events: [],
        period: '',
        isPenaltyShootout: false,
        penaltyResult: '',
        winnerId: ''
      });
    }
  };

  const updateScore = (team: 'home' | 'away', delta: number) => {
    if (!fixture) return;
    const current = team === 'home' ? (fixture.homeScore || 0) : (fixture.awayScore || 0);
    const newVal = Math.max(0, current + delta);
    updateFixture({
      [`${team}Score`]: newVal
    });
  };

  const setPeriod = (period: any) => {
    updateFixture({ period });
  };

  const handleAddEvent = async (e: any) => {
    e.preventDefault();
    if (!id || !fixture) return;

    const newEvent: MatchEvent = {
      id: Date.now().toString(),
      type: eventType,
      minute: parseInt(eventMinute) || Math.floor(localClock / 60),
      teamId: eventTeamId,
      playerId: eventPlayerId,
      playerOutId: eventType === 'Substitution' ? eventPlayerOutId : undefined
    };

    try {
      await updateDoc(doc(db, 'fixtures', id), {
        events: arrayUnion(newEvent)
      });
      setEventModalOpen(false);
      setEventPlayerId('');
      setEventPlayerOutId('');
    } catch (err) {
      console.error(err);
    }
  };

  const removeEvent = async (event: MatchEvent) => {
    if (!id || !fixture) return;
    if(window.confirm('Remove this event?')){
       const newEvents = fixture.events?.filter(ev => ev.id !== event.id) || [];
       await updateFixture({ events: newEvents });
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (!fixture) return <div className="p-8">Match not found.</div>;

  return (
    <div className="pb-12">
      <div className="flex items-center mb-6">
        <Link to="/admin/fixtures" className="mr-4 p-2 text-gray-500 hover:text-blue-950 bg-white rounded-sm border shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
           <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">Match Control</h1>
           <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">{homeTeam?.name} vs {awayTeam?.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         
         {/* Live Match Center */}
         <div className="lg:col-span-2 space-y-6">
            
            {/* Scoreboard */}
            <div className="bg-white rounded-sm shadow-sm border border-gray-200 p-8">
               <div className="flex flex-col md:flex-row items-center justify-between">
                  {/* Home */}
                  <div className="flex-1 flex flex-col items-center">
                     <span className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Home</span>
                     <h3 className="text-xl font-black text-blue-950 mb-4">{homeTeam?.name || 'Home Team'}</h3>
                     <div className="flex items-center space-x-4">
                        <button onClick={() => updateScore('home', -1)} className="w-10 h-10 rounded-sm bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200">
                           <Minus className="w-5 h-5" />
                        </button>
                        <input type="number" className="text-6xl font-black text-blue-950 w-24 text-center bg-transparent border-b-2 border-transparent hover:border-gray-300 focus:border-amber-500 focus:outline-none" value={fixture.homeScore || 0} onChange={e => updateFixture({ homeScore: parseInt(e.target.value) || 0 })} />
                        <button onClick={() => updateScore('home', 1)} className="w-10 h-10 rounded-sm bg-amber-500 flex items-center justify-center text-blue-950 hover:bg-amber-400">
                           <Plus className="w-5 h-5" />
                        </button>
                     </div>
                  </div>

                  {/* Status & Clock */}
                  <div className="flex flex-col items-center my-8 md:my-0 px-8">
                     <div className={`px-4 py-1 rounded-sm text-xs font-bold uppercase tracking-wider mb-4 ${
                         fixture.status === 'Live' ? 'bg-red-100 text-red-800 animate-pulse' :
                         fixture.status === 'Finished' ? 'bg-gray-200 text-gray-800' :
                         'bg-yellow-100 text-yellow-800'
                     }`}>
                        {fixture.status}
                     </div>
                     <div className="text-5xl font-black text-blue-950 mb-2 font-mono tracking-tighter">
                        {formatTime(localClock)}
                     </div>
                     <div className="text-sm font-bold text-gray-500 uppercase tracking-widest text-center">
                        {fixture.period || 'Not Started'}
                     </div>
                  </div>

                  {/* Away */}
                  <div className="flex-1 flex flex-col items-center">
                     <span className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Away</span>
                     <h3 className="text-xl font-black text-blue-950 mb-4">{awayTeam?.name || 'Away Team'}</h3>
                     <div className="flex items-center space-x-4">
                        <button onClick={() => updateScore('away', -1)} className="w-10 h-10 rounded-sm bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200">
                           <Minus className="w-5 h-5" />
                        </button>
                        <input type="number" className="text-6xl font-black text-blue-950 w-24 text-center bg-transparent border-b-2 border-transparent hover:border-gray-300 focus:border-amber-500 focus:outline-none" value={fixture.awayScore || 0} onChange={e => updateFixture({ awayScore: parseInt(e.target.value) || 0 })} />
                        <button onClick={() => updateScore('away', 1)} className="w-10 h-10 rounded-sm bg-amber-500 flex items-center justify-center text-blue-950 hover:bg-amber-400">
                           <Plus className="w-5 h-5" />
                        </button>
                     </div>
                  </div>
               </div>
            </div>

            {/* Match Clock Controls */}
            <div className="bg-white rounded-sm shadow-sm border border-gray-200 p-6">
               <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wider mb-4">Clock Controls</h3>
               <div className="flex flex-wrap gap-4">
                  {!fixture.clockRunning ? (
                     <button onClick={handleStartResume} className="flex items-center px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-sm uppercase tracking-wider text-sm transition-colors">
                        <Play className="w-4 h-4 mr-2" /> {fixture.clockTime && fixture.clockTime > 0 ? 'Resume Clock' : 'Start Match'}
                     </button>
                  ) : (
                     <button onClick={handlePause} className="flex items-center px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-sm uppercase tracking-wider text-sm transition-colors">
                        <Pause className="w-4 h-4 mr-2" /> Pause Clock
                     </button>
                  )}
                  
                  <button onClick={handleCancelMatch} className="flex items-center px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white font-bold rounded-sm uppercase tracking-wider text-sm transition-colors">
                     <X className="w-4 h-4 mr-2" /> Cancel
                  </button>

                  <button onClick={handleEnd} className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-sm uppercase tracking-wider text-sm transition-colors">
                     <StopCircle className="w-4 h-4 mr-2" /> End Match
                  </button>

                  <button onClick={handleReset} className="flex items-center px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-sm uppercase tracking-wider text-sm transition-colors">
                     <RotateCcw className="w-4 h-4 mr-2" /> Reset All
                  </button>
               </div>

               <div className="mt-6">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Set Period</h4>
                  <div className="flex flex-wrap gap-2">
                     {['First Half', 'Half Time', 'Second Half', 'Full Time', 'Extra Time', 'Penalties'].map(p => (
                        <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-sm border ${fixture.period === p ? 'bg-blue-950 text-white border-blue-950' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}>
                           {p}
                        </button>
                     ))}
                  </div>
               </div>
               
               <div className="mt-6 flex items-center space-x-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Manual Set Clock (Minutes):</label>
                  <input type="number" className="w-20 px-2 py-1 border rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" placeholder="Min" 
                     onBlur={(e) => {
                        const m = parseInt(e.target.value);
                        if (!isNaN(m)) updateFixture({ clockTime: m * 60, clockUpdatedAt: fixture.clockRunning ? Date.now() : undefined });
                     }}
                  />
               </div>
            </div>

            {/* Penalties */}
            <div className="bg-white rounded-sm shadow-sm border border-gray-200 p-6">
               <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wider">Penalty Shootout</h3>
                  <label className="flex items-center space-x-2 cursor-pointer">
                     <input type="checkbox" className="form-checkbox h-4 w-4 text-amber-500 rounded-sm focus:ring-amber-500 border-gray-300" checked={fixture.isPenaltyShootout || false} onChange={e => updateFixture({ isPenaltyShootout: e.target.checked })} />
                     <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Enable Penalties</span>
                  </label>
               </div>
               
               {fixture.isPenaltyShootout && (
                  <div className="flex items-center space-x-6">
                     <div className="flex-1">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{homeTeam?.shortName || 'Home'} Penalties</label>
                        <input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 font-bold" value={fixture.homePenaltyScore || 0} onChange={e => updateFixture({ homePenaltyScore: parseInt(e.target.value) || 0 })} />
                     </div>
                     <div className="flex-1">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{awayTeam?.shortName || 'Away'} Penalties</label>
                        <input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 font-bold" value={fixture.awayPenaltyScore || 0} onChange={e => updateFixture({ awayPenaltyScore: parseInt(e.target.value) || 0 })} />
                     </div>
                     <div className="flex-1">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Set Match Winner</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 font-bold text-sm" value={fixture.winnerId || ''} onChange={e => updateFixture({ winnerId: e.target.value })}>
                           <option value="">None</option>
                           <option value={fixture.homeTeamId}>{homeTeam?.name}</option>
                           <option value={fixture.awayTeamId}>{awayTeam?.name}</option>
                        </select>
                     </div>
                  </div>
               )}
            </div>

         </div>

         {/* Match Events Column */}
         <div className="space-y-6">
            <div className="bg-white rounded-sm shadow-sm border border-gray-200 p-6 flex flex-col h-[calc(100vh-140px)]">
               <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                  <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wider">Match Events</h3>
                  <button onClick={() => { setEventModalOpen(true); setEventTeamId(fixture.homeTeamId); }} className="flex items-center px-3 py-1.5 bg-blue-950 hover:bg-blue-900 text-amber-500 font-bold rounded-sm uppercase tracking-wider text-xs transition-colors">
                     <Plus className="w-3 h-3 mr-1" /> Add Event
                  </button>
               </div>
               
               <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                  {(!fixture.events || fixture.events.length === 0) ? (
                     <div className="text-center py-8 text-gray-400 text-sm font-bold uppercase tracking-wider">No events recorded</div>
                  ) : (
                     [...fixture.events].sort((a, b) => b.minute - a.minute).map(ev => {
                        const isHome = ev.teamId === fixture.homeTeamId;
                        return (
                           <div key={ev.id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-sm">
                              <div className="flex items-center">
                                 <div className="w-8 font-black text-amber-500 text-sm">{ev.minute}'</div>
                                 <div className="ml-3">
                                    <div className="flex items-center space-x-2">
                                       <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm text-white ${
                                          ev.type === 'Goal' ? 'bg-green-600' :
                                          ev.type === 'Yellow Card' ? 'bg-yellow-500' :
                                          ev.type === 'Red Card' ? 'bg-red-600' :
                                          'bg-blue-500'
                                       }`}>
                                          {ev.type}
                                       </span>
                                       <span className="text-xs font-bold text-gray-500 uppercase">{isHome ? homeTeam?.shortName || 'H' : awayTeam?.shortName || 'A'}</span>
                                    </div>
                                    <div className="text-sm font-bold text-blue-950 mt-1">
                                       {ev.type === 'Substitution' ? (
                                          <span><span className="text-red-500">↓ {ev.playerOutId}</span> <span className="text-green-600 ml-2">↑ {ev.playerId}</span></span>
                                       ) : (
                                          ev.playerId || 'Unknown Player'
                                       )}
                                    </div>
                                 </div>
                              </div>
                              <button onClick={() => removeEvent(ev)} className="text-gray-400 hover:text-red-500 transition-colors">
                                 <X className="w-4 h-4" />
                              </button>
                           </div>
                        );
                     })
                  )}
               </div>
            </div>
         </div>
      </div>

      {/* Event Modal */}
      {eventModalOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-sm shadow-xl w-full max-w-md">
               <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-lg font-bold text-blue-950 uppercase tracking-wider">Record Event</h2>
                  <button onClick={() => setEventModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5"/></button>
               </div>
               <form onSubmit={handleAddEvent} className="p-6 space-y-4">
                  <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Event Type</label>
                     <select className="w-full px-3 py-2 border rounded-sm font-bold" value={eventType} onChange={e => setEventType(e.target.value as MatchEventType)}>
                        <option value="Goal">Goal ⚽</option>
                        <option value="Yellow Card">Yellow Card 🟨</option>
                        <option value="Red Card">Red Card 🟥</option>
                        <option value="Substitution">Substitution 🔄</option>
                     </select>
                  </div>
                  <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Team</label>
                     <select className="w-full px-3 py-2 border rounded-sm font-bold" value={eventTeamId} onChange={e => setEventTeamId(e.target.value)}>
                        <option value={fixture.homeTeamId}>{homeTeam?.name}</option>
                        <option value={fixture.awayTeamId}>{awayTeam?.name}</option>
                     </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Minute</label>
                        <input type="number" required className="w-full px-3 py-2 border rounded-sm font-bold" value={eventMinute} onChange={e => setEventMinute(e.target.value)} placeholder="e.g. 45" />
                     </div>
                  </div>
                  <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Player Name</label>
                     <input type="text" required className="w-full px-3 py-2 border rounded-sm font-bold" value={eventPlayerId} onChange={e => setEventPlayerId(e.target.value)} placeholder={eventType === 'Substitution' ? 'Player In...' : 'Player Name...'} />
                  </div>
                  {eventType === 'Substitution' && (
                     <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Player Out</label>
                        <input type="text" required className="w-full px-3 py-2 border rounded-sm font-bold" value={eventPlayerOutId} onChange={e => setEventPlayerOutId(e.target.value)} placeholder="Player Out Name..." />
                     </div>
                  )}
                  <div className="pt-4 flex justify-end space-x-3">
                     <button type="button" onClick={() => setEventModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-600 bg-gray-100 rounded-sm uppercase tracking-wider hover:bg-gray-200">Cancel</button>
                     <button type="submit" className="px-4 py-2 text-sm font-bold text-blue-950 bg-amber-500 rounded-sm uppercase tracking-wider hover:bg-amber-400">Save Event</button>
                  </div>
               </form>
            </div>
         </div>
      )}

    </div>
  );
}
