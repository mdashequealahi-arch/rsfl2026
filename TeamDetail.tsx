import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, User, Shield, Info, Activity, Camera, Users, Award, Target, Hash } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { db } from '../lib/firebase';
import { doc, collection, query, where, orderBy } from 'firebase/firestore';
import { Team, Player, Fixture, GalleryMedia } from '../types';
import Image from '../components/Image';
import { onSnapshotSafe as onSnapshot } from '../lib/firebase-safe';

export default function TeamDetail() {
  const { id } = useParams<{ id: string }>();
  const [team, setTeam] = useState<Team | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [gallery, setGallery] = useState<GalleryMedia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const unsubTeam = onSnapshot(doc(db, 'teams', id), (docSnapshot) => {
      if (docSnapshot.exists()) {
        setTeam({ id: docSnapshot.id, ...docSnapshot.data() } as Team);
      } else {
        setTeam(null);
      }
      setLoading(false);
    });

    const qPlayers = query(collection(db, 'players'), where('teamId', '==', id));
    const unsubPlayers = onSnapshot(qPlayers, (querySnapshot) => {
      const ps: Player[] = [];
      querySnapshot.forEach((doc) => {
        ps.push({ id: doc.id, ...doc.data() } as Player);
      });
      // Sort by jersey number if available, else name
      ps.sort((a, b) => {
         if (a.jerseyNumber && b.jerseyNumber) return a.jerseyNumber - b.jerseyNumber;
         return a.name.localeCompare(b.name);
      });
      setPlayers(ps);
    });

    // We fetch all fixtures and filter client-side for simplicity
    const unsubFixtures = onSnapshot(collection(db, 'fixtures'), (querySnapshot) => {
      const fs: Fixture[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data() as Fixture;
        if (data.homeTeamId === id || data.awayTeamId === id) {
          fs.push({ id: doc.id, ...data });
        }
      });
      setFixtures(fs);
    });

    const qGallery = query(collection(db, 'gallery'), where('teamId', '==', id));
    const unsubGallery = onSnapshot(qGallery, (querySnapshot) => {
      const gs: GalleryMedia[] = [];
      querySnapshot.forEach((doc) => {
        gs.push({ id: doc.id, ...doc.data() } as GalleryMedia);
      });
      setGallery(gs);
    });

    return () => {
      unsubTeam();
      unsubPlayers();
      unsubFixtures();
      unsubGallery();
    };
  }, [id]);

  const stats = useMemo(() => {
    let played = 0, wins = 0, draws = 0, losses = 0, goalsFor = 0, goalsAgainst = 0;
    
    fixtures.forEach(f => {
      if (f.status === 'Finished' || f.status === 'Completed') {
        const isHome = f.homeTeamId === id;
        const scoreFor = isHome ? (f.homeScore || 0) : (f.awayScore || 0);
        const scoreAgainst = isHome ? (f.awayScore || 0) : (f.homeScore || 0);
        
        played++;
        goalsFor += scoreFor;
        goalsAgainst += scoreAgainst;
        
        if (f.winnerId) {
          if (f.winnerId === id) wins++;
          else losses++;
        } else {
          if (scoreFor > scoreAgainst) wins++;
          else if (scoreFor < scoreAgainst) losses++;
          else draws++;
        }
      }
    });

    return {
      played,
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst,
      goalDifference: goalsFor - goalsAgainst,
      points: (wins * 3) + (draws * 1)
    };
  }, [fixtures, id]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading team details...</div>;
  }

  if (!team) {
    return <Navigate to="/teams" replace />;
  }

  const bgStyle = team.banner ? { backgroundImage: `url(${team.banner})` } : { backgroundColor: team.color || '#1e3a8a' };

  return (
    <div className="flex flex-col flex-grow bg-gray-50">
      {/* Team Hero */}
      <div className="relative h-64 md:h-96">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={bgStyle}
        >
          <div className="absolute inset-0 bg-blue-950/80"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-12">
          <Link to="/teams" className="inline-flex items-center text-gray-300 hover:text-white uppercase tracking-wider text-sm font-medium mb-8 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Teams
          </Link>
          <div className="flex items-end">
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-sm overflow-hidden border-4 border-white shadow-2xl bg-white flex-shrink-0 relative -mb-20">
              {team.logo ? (
                <Image src={team.logo} alt={`${team.name} Logo`} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400 font-black text-4xl">
                  {team.shortName || team.name.substring(0, 3).toUpperCase()}
                </div>
              )}
            </div>
            <div className="ml-6 md:ml-8 mb-4">
              <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight flex items-center">
                {team.name}
                {team.status === 'Archived' && <span className="ml-4 text-sm font-bold bg-gray-600 text-white px-2 py-1 rounded-sm uppercase tracking-widest align-middle">Archived</span>}
              </h1>
              <div className="flex flex-wrap items-center mt-3 text-amber-500 font-medium gap-4">
                {team.shortName && (
                   <div className="flex items-center">
                     <Hash className="h-5 w-5 mr-1" /> 
                     <span className="uppercase tracking-wider">{team.shortName}</span>
                   </div>
                )}
                {team.foundedYear && (
                   <div className="flex items-center">
                     <span className="text-gray-300 mr-2 text-sm">EST.</span> 
                     <span className="uppercase tracking-wider">{team.foundedYear}</span>
                   </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          
          {/* Squad Section */}
          <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200">
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wide flex items-center">
                <Users className="mr-3 h-6 w-6 text-amber-500" /> Squad List
              </h2>
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">{players.length} / {team.maxPlayers || 25} Players</span>
            </div>
            <div className="w-16 h-1 bg-amber-500 mb-8"></div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {players.length === 0 ? (
                <div className="col-span-full py-8 text-center text-gray-500">No players listed yet.</div>
              ) : (
                players.map((player) => {
                  const isCaptain = player.name === team.captain;
                  const isVice = player.name === team.viceCaptain;
                  return (
                    <Link key={player.id} to={`/players/${player.id}`} className={`p-4 border ${isCaptain || isVice ? 'border-amber-500 bg-amber-50 hover:bg-amber-100' : 'border-gray-100 bg-gray-50 hover:bg-gray-100'} rounded-sm flex items-center transition-colors group cursor-pointer`}>
                      {player.photo ? (
                         <Image src={player.photo} alt={player.name} className="w-12 h-12 rounded-full object-cover mr-4 border border-gray-200" />
                      ) : (
                         <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 font-bold mr-4 border border-gray-300">
                           <User className="h-6 w-6" />
                         </div>
                      )}
                      <div className="flex-grow flex flex-col justify-center">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-blue-950 truncate max-w-[150px] group-hover:text-amber-600 transition-colors" title={player.name}>{player.name}</span>
                          <span className="text-sm font-black text-gray-400 bg-gray-200 px-2 rounded-sm ml-2">#{player.jerseyNumber || '-'}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{player.position || 'Unknown'}</span>
                          {isCaptain && <span className="bg-amber-500 text-white text-[0.6rem] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">C</span>}
                          {isVice && <span className="bg-amber-500/80 text-white text-[0.6rem] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">VC</span>}
                        </div>
                      </div>
                    </Link>
                  )
                })
              )}
            </div>
          </div>

          {/* Statistics Section */}
          <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200">
            <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wide flex items-center mb-6">
              <Activity className="mr-3 h-6 w-6 text-amber-500" /> Team Statistics
            </h2>
            <div className="w-16 h-1 bg-amber-500 mb-8"></div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               <div className="bg-gray-50 p-4 rounded-sm border border-gray-100 text-center">
                 <span className="block text-3xl font-black text-blue-950 mb-1">{stats.played}</span>
                 <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Matches</span>
               </div>
               <div className="bg-green-50 p-4 rounded-sm border border-green-100 text-center">
                 <span className="block text-3xl font-black text-green-700 mb-1">{stats.wins}</span>
                 <span className="block text-xs font-bold text-green-600 uppercase tracking-wider">Wins</span>
               </div>
               <div className="bg-gray-100 p-4 rounded-sm border border-gray-200 text-center">
                 <span className="block text-3xl font-black text-gray-600 mb-1">{stats.draws}</span>
                 <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Draws</span>
               </div>
               <div className="bg-red-50 p-4 rounded-sm border border-red-100 text-center">
                 <span className="block text-3xl font-black text-red-700 mb-1">{stats.losses}</span>
                 <span className="block text-xs font-bold text-red-600 uppercase tracking-wider">Losses</span>
               </div>
               
               <div className="bg-blue-50 p-4 rounded-sm border border-blue-100 text-center md:col-span-2">
                 <div className="flex justify-between px-4">
                   <div>
                     <span className="block text-2xl font-black text-blue-900 mb-1">{stats.goalsFor}</span>
                     <span className="block text-xs font-bold text-blue-700 uppercase tracking-wider">GF</span>
                   </div>
                   <div>
                     <span className="block text-2xl font-black text-blue-900 mb-1">{stats.goalsAgainst}</span>
                     <span className="block text-xs font-bold text-blue-700 uppercase tracking-wider">GA</span>
                   </div>
                   <div>
                     <span className="block text-2xl font-black text-blue-900 mb-1">{stats.goalDifference > 0 ? `+${stats.goalDifference}` : stats.goalDifference}</span>
                     <span className="block text-xs font-bold text-blue-700 uppercase tracking-wider">GD</span>
                   </div>
                 </div>
               </div>

               <div className="bg-amber-50 p-4 rounded-sm border border-amber-200 text-center md:col-span-2">
                 <span className="block text-3xl font-black text-amber-600 mb-1">{stats.points}</span>
                 <span className="block text-xs font-bold text-amber-600 uppercase tracking-wider">Total Points</span>
               </div>
            </div>
          </div>
          
          {/* Gallery Section */}
          {gallery.length > 0 && (
            <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200">
              <h2 className="text-2xl font-bold text-blue-950 uppercase tracking-wide flex items-center mb-6">
                <Camera className="mr-3 h-6 w-6 text-amber-500" /> Team Gallery
              </h2>
              <div className="w-16 h-1 bg-amber-500 mb-8"></div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {gallery.map(img => (
                  <div key={img.id} className="aspect-square rounded-sm overflow-hidden border border-gray-200 group relative">
                    <Image src={img.url} alt={img.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-blue-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                      <span className="text-white font-bold text-sm truncate">{img.title}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-blue-950 text-white p-8 rounded-sm shadow-xl">
            <h3 className="text-xl font-bold uppercase tracking-wide flex items-center mb-4">
              <Info className="mr-3 h-5 w-5 text-amber-500" /> Team Info
            </h3>
            <div className="w-12 h-1 bg-amber-500 mb-6"></div>
            
            <p className="text-gray-300 leading-relaxed mb-8 text-sm">
              {team.info || 'No description available for this team.'}
            </p>
            
            <div className="space-y-4">
              <div className="bg-blue-900 p-4 rounded-sm border-l-4 border-amber-500">
                <span className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Club Captain</span>
                <span className="block font-bold text-lg">{team.captain || 'N/A'}</span>
              </div>
              
              {team.viceCaptain && (
                <div className="bg-blue-900 p-4 rounded-sm border-l-4 border-amber-500/70">
                  <span className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Vice Captain</span>
                  <span className="block font-bold text-lg">{team.viceCaptain}</span>
                </div>
              )}
              
              <div className="bg-blue-900 p-4 rounded-sm border-l-4 border-gray-500">
                <span className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Head Coach</span>
                <span className="block font-bold text-lg">{team.coach || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
