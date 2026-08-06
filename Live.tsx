import { Play, Calendar, MapPin, Users, Activity, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { Fixture, Team } from '../types';

import { useSettings } from '../contexts/SettingsContext';
import Image from '../components/Image';
import { onSnapshotSafe as onSnapshot } from '../lib/firebase-safe';

export default function Live() {
  const [activeTab, setActiveTab] = useState<'stream' | 'updates'>('stream');
  const [upcomingMatch, setUpcomingMatch] = useState<Fixture | null>(null);
  const [teams, setTeams] = useState<Record<string, Team>>({});
  const { settings } = useSettings();

  useEffect(() => {
    // Fetch teams for reference
    const unsubTeams = onSnapshot(collection(db, 'teams'), (snap) => {
      const teamsMap: Record<string, Team> = {};
      snap.forEach(doc => {
        teamsMap[doc.id] = { id: doc.id, ...doc.data() } as Team;
      });
      setTeams(teamsMap);
    });

    // Fetch next upcoming match
    const today = new Date().toISOString().split('T')[0];
    const qMatch = query(
      collection(db, 'fixtures'), 
      where('status', 'in', ['Scheduled', 'In Progress']),
      orderBy('status', 'asc'), // In progress first
      orderBy('date', 'asc'),
      limit(1)
    );
    
    const unsubMatch = onSnapshot(qMatch, (snap) => {
      if (!snap.empty) {
        setUpcomingMatch({ id: snap.docs[0].id, ...snap.docs[0].data() } as Fixture);
      } else {
        setUpcomingMatch(null);
      }
    });

    return () => { unsubTeams(); unsubMatch(); };
  }, []);

  if (!settings.livePageEnabled) {
     return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] bg-gray-50 text-center px-4">
           <Activity className="w-20 h-20 text-gray-300 mb-6" />
           <h1 className="text-3xl font-black text-blue-950 uppercase tracking-wider mb-4">Live Feature Disabled</h1>
           <p className="text-gray-500 max-w-lg">The live streaming feature is currently disabled by the administrators. Please check back later for live broadcasts.</p>
        </div>
     );
  }

  const renderEmbed = () => {
     if (!settings.facebookLiveEmbedCode) {
        return (
           <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 text-white">
              <Play className="h-20 w-20 text-gray-700 mb-4" />
              <p className="text-xl font-bold uppercase tracking-wider text-gray-500">Stream Offline</p>
              <p className="text-sm text-gray-600 mt-2">No live stream is currently available.</p>
           </div>
        );
     }
     
     // If it's a raw URL instead of iframe code
     if (settings.facebookLiveEmbedCode.startsWith('http')) {
        if (settings.facebookLiveEmbedCode.includes('youtube.com') || settings.facebookLiveEmbedCode.includes('youtu.be')) {
           const videoId = (settings.facebookLiveEmbedCode ?? "").split('v=')[1] || (settings.facebookLiveEmbedCode ?? "").split('youtu.be/')[1];
           const ampersandPosition = videoId?.indexOf('&');
           const cleanId = ampersandPosition !== -1 ? videoId?.substring(0, ampersandPosition) : videoId;
           return <iframe src={`https://www.youtube.com/embed/${cleanId}?autoplay=1`} className="absolute inset-0 w-full h-full border-0" allowFullScreen allow="autoplay; encrypted-media"></iframe>;
        } else {
           return <iframe src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(settings.facebookLiveEmbedCode)}&show_text=false`} className="absolute inset-0 w-full h-full border-0" scrolling="no" allowFullScreen allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>;
        }
     }
     
     // If it's HTML iframe code
     return (
        <div 
           className="absolute inset-0 w-full h-full bg-black flex items-center justify-center"
           dangerouslySetInnerHTML={{ __html: settings.facebookLiveEmbedCode.replace(/<iframe/g, '<iframe class="w-full h-full border-0"') }}
        />
     );
  };

  return (
    <div className="flex flex-col flex-grow bg-gray-50">
      {/* Page Header */}
      <div className="bg-blue-950 py-16 border-b-4 border-amber-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
          <div className="inline-flex items-center justify-center px-4 py-1 bg-red-600 rounded-full mb-6 animate-pulse">
            <div className="w-2.5 h-2.5 bg-white rounded-full mr-2"></div>
            <span className="text-white font-bold text-xs uppercase tracking-widest">Live Now</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-4 flex items-center">
             RSFL <span className="text-amber-500 ml-3">Matchday</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto font-medium tracking-wide">
            Experience the action as it happens.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
         <div className="bg-white p-2 rounded-sm shadow-sm border border-gray-200 mb-8 inline-flex">
            <button 
               onClick={() => setActiveTab('stream')}
               className={`px-6 py-2 rounded-sm font-bold uppercase tracking-wider text-sm transition-colors ${activeTab === 'stream' ? 'bg-blue-950 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
               Live Stream
            </button>
            <button 
               onClick={() => setActiveTab('updates')}
               className={`px-6 py-2 rounded-sm font-bold uppercase tracking-wider text-sm transition-colors ${activeTab === 'updates' ? 'bg-blue-950 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
               Match Updates
            </button>
         </div>

         {activeTab === 'stream' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2">
                  <div className="bg-black rounded-sm overflow-hidden shadow-2xl relative aspect-video border-2 border-gray-800">
                     {renderEmbed()}
                  </div>
               </div>
               
               <div className="lg:col-span-1 space-y-6">
                  {/* Current / Next Match Card */}
                  <div className="bg-white rounded-sm shadow-md border-t-4 border-amber-500 overflow-hidden">
                     <div className="bg-blue-950 p-4 text-center">
                        <h3 className="font-bold text-white uppercase tracking-wider">
                           {upcomingMatch?.status === 'In Progress' ? 'Currently Playing' : 'Up Next'}
                        </h3>
                     </div>
                     
                     {upcomingMatch ? (
                        <div className="p-6">
                           <div className="flex justify-between items-center mb-6">
                              <div className="text-center flex-1">
                                 <Image src={teams[upcomingMatch.homeTeamId]?.logo || 'https://via.placeholder.com/64'} alt="Home Team" className="w-16 h-16 object-contain mx-auto mb-2" />
                                 <span className="font-bold text-sm text-blue-950 uppercase">{teams[upcomingMatch.homeTeamId]?.shortName || 'Home'}</span>
                              </div>
                              <div className="px-4 text-center">
                                 <span className="text-2xl font-black text-gray-800 bg-gray-100 px-3 py-1 rounded-sm border border-gray-200">
                                    {upcomingMatch.status === 'In Progress' || upcomingMatch.status === 'Completed' ? `${upcomingMatch.homeScore} - ${upcomingMatch.awayScore}` : 'VS'}
                                 </span>
                              </div>
                              <div className="text-center flex-1">
                                 <Image src={teams[upcomingMatch.awayTeamId]?.logo || 'https://via.placeholder.com/64'} alt="Away Team" className="w-16 h-16 object-contain mx-auto mb-2" />
                                 <span className="font-bold text-sm text-blue-950 uppercase">{teams[upcomingMatch.awayTeamId]?.shortName || 'Away'}</span>
                              </div>
                           </div>
                           
                           <div className="space-y-3 pt-4 border-t border-gray-100">
                              <div className="flex items-center text-sm text-gray-600">
                                 <Calendar className="w-4 h-4 mr-3 text-amber-500" />
                                 {new Date(upcomingMatch.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                              </div>
                              <div className="flex items-center text-sm text-gray-600">
                                 <Clock className="w-4 h-4 mr-3 text-amber-500" />
                                 {upcomingMatch.time}
                              </div>
                              <div className="flex items-center text-sm text-gray-600">
                                 <MapPin className="w-4 h-4 mr-3 text-amber-500" />
                                 {upcomingMatch.venue || 'Main Stadium'}
                              </div>
                           </div>
                        </div>
                     ) : (
                        <div className="p-8 text-center text-gray-500">
                           <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                           <p className="font-medium">No upcoming matches scheduled at the moment.</p>
                        </div>
                     )}
                  </div>
                  
                  {/* Chat placeholder */}
                  <div className="bg-white rounded-sm shadow-md border border-gray-200 h-96 flex flex-col">
                     <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-blue-950 uppercase tracking-wider flex items-center">
                           <Users className="w-4 h-4 mr-2 text-amber-500" /> Live Chat
                        </h3>
                     </div>
                     <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-500">
                        <Activity className="w-12 h-12 text-gray-300 mb-3" />
                        <p className="font-medium text-sm">Chat is currently disabled for this broadcast.</p>
                     </div>
                  </div>
               </div>
            </div>
         ) : (
            <div className="bg-white rounded-sm shadow-md border border-gray-200 p-12 text-center text-gray-500 min-h-[400px] flex flex-col items-center justify-center">
               <Activity className="w-16 h-16 text-gray-300 mb-4" />
               <h3 className="text-xl font-bold text-blue-950 uppercase tracking-wider mb-2">Match Updates</h3>
               <p className="max-w-md mx-auto">Live text commentary and minute-by-minute updates are not available for this session.</p>
            </div>
         )}
      </div>
    </div>
  );
}
