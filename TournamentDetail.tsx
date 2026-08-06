import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Calendar, MapPin, Users, Info, ShieldAlert, DollarSign } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, collection, query, where, orderBy } from 'firebase/firestore';
import { Tournament, Fixture, Team } from '../types';
import Image from '../components/Image';
import { onSnapshotSafe as onSnapshot } from '../lib/firebase-safe';

export default function TournamentDetail() {
  const { id } = useParams<{ id: string }>();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, fixtures, teams, rules

  useEffect(() => {
    if (!id) return;

    const unsubTournament = onSnapshot(doc(db, 'tournaments', id), (docSnapshot) => {
      if (docSnapshot.exists()) {
        setTournament({ id: docSnapshot.id, ...docSnapshot.data() } as Tournament);
      } else {
        setTournament(null);
      }
      setLoading(false);
    });

    const qFixtures = query(collection(db, 'fixtures'), where('tournamentId', '==', id));
    const unsubFixtures = onSnapshot(qFixtures, (querySnapshot) => {
      const fs: Fixture[] = [];
      querySnapshot.forEach((d) => {
        fs.push({ id: d.id, ...d.data() } as Fixture);
      });
      // Sort fixtures by date/time (simple sort by date string then time)
      fs.sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time || '00:00'}`).getTime();
        const dateB = new Date(`${b.date} ${b.time || '00:00'}`).getTime();
        return dateA - dateB;
      });
      setFixtures(fs);
    });

    const unsubTeams = onSnapshot(collection(db, 'teams'), (snapshot) => {
      const ts: Team[] = [];
      snapshot.forEach(d => ts.push({ id: d.id, ...d.data() } as Team));
      setTeams(ts);
    });

    return () => {
      unsubTournament();
      unsubFixtures();
      unsubTeams();
    };
  }, [id]);

  if (loading) {
    return <div className="flex-grow flex items-center justify-center min-h-[50vh] text-gray-500 font-bold uppercase tracking-widest">Loading Tournament...</div>;
  }

  if (!tournament) {
    return <Navigate to="/tournaments" replace />;
  }

  const getTeam = (teamId: string) => teams.find(t => t.id === teamId);

  // Derive participating teams from fixtures if participatingTeamIds is empty
  const participatingTeamIds = tournament.participatingTeamIds?.length > 0 
    ? tournament.participatingTeamIds 
    : Array.from(new Set(fixtures.flatMap(f => [f.homeTeamId, f.awayTeamId])));
  
  const participatingTeams = participatingTeamIds.map(getTeam).filter(Boolean) as Team[];

  return (
    <div className="flex flex-col flex-grow bg-gray-50">
      {/* Tournament Hero */}
      <div className="relative h-64 md:h-96 bg-blue-950">
        {tournament.banner && (
          <div 
            className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-50"
            style={{ backgroundImage: `url(${tournament.banner})` }}
          />
        )}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-12">
          <Link to="/tournaments" className="inline-flex items-center text-gray-300 hover:text-white uppercase tracking-wider text-sm font-bold mb-8 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Tournaments
          </Link>
          
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <span className="bg-amber-500 text-blue-950 text-xs font-black px-3 py-1 uppercase tracking-widest rounded-sm">{tournament.type}</span>
                <span className="bg-blue-800 text-white text-xs font-black px-3 py-1 uppercase tracking-widest rounded-sm">{tournament.season}</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight mb-2">{tournament.name}</h1>
              <div className="flex items-center text-blue-200 font-medium space-x-6">
                <span className="flex items-center"><Trophy className="h-4 w-4 mr-2 text-amber-500" /> {tournament.format}</span>
                <span className="flex items-center"><MapPin className="h-4 w-4 mr-2 text-amber-500" /> {tournament.venue}</span>
              </div>
            </div>
            
            <div className="hidden md:block text-right">
              <div className="mb-4">
                <span className={`inline-block px-4 py-2 text-sm font-black uppercase tracking-widest rounded-sm shadow-lg
                  ${tournament.status === 'Ongoing' ? 'bg-green-500 text-white' :
                    tournament.status === 'Registration Open' ? 'bg-blue-500 text-white' :
                    tournament.status === 'Completed' ? 'bg-gray-200 text-gray-800' :
                    'bg-amber-500 text-blue-950'}`}>
                  {tournament.status}
                </span>
              </div>
              {tournament.status === 'Registration Open' && (
                <Link to={`/tournaments/${tournament.id}/register`} className="inline-block px-6 py-3 bg-amber-500 hover:bg-amber-400 text-blue-950 font-black uppercase tracking-widest rounded-sm shadow-lg transition-colors">
                  Register Now
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            {['overview', 'fixtures', 'teams', 'rules'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-4 font-bold text-sm uppercase tracking-wider whitespace-nowrap transition-colors
                  ${activeTab === tab ? 'border-amber-500 text-blue-950' : 'border-transparent text-gray-500 hover:text-blue-900'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
              <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200">
                <h2 className="text-xl font-black text-blue-950 uppercase tracking-widest mb-6 flex items-center">
                  <Info className="h-5 w-5 mr-3 text-amber-500" /> About Tournament
                </h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{tournament.description}</p>
              </div>

              {tournament.prizeDetails && (
                <div className="bg-amber-50 p-8 rounded-sm border border-amber-200">
                  <h2 className="text-xl font-black text-blue-950 uppercase tracking-widest mb-6 flex items-center">
                    <Trophy className="h-5 w-5 mr-3 text-amber-500" /> Prize Details
                  </h2>
                  <p className="text-gray-800 font-medium whitespace-pre-wrap">{tournament.prizeDetails}</p>
                </div>
              )}
            </div>
            
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200">
                <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Key Dates</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <span className="text-gray-500 text-sm font-medium">Start Date</span>
                    <span className="font-bold text-blue-950">{tournament.startDate ? new Date(tournament.startDate).toLocaleDateString() : 'TBA'}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <span className="text-gray-500 text-sm font-medium">End Date</span>
                    <span className="font-bold text-blue-950">{tournament.endDate ? new Date(tournament.endDate).toLocaleDateString() : 'TBA'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 text-sm font-medium">Reg. Deadline</span>
                    <span className="font-bold text-red-600">{tournament.registrationDeadline ? new Date(tournament.registrationDeadline).toLocaleDateString() : 'TBA'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200">
                <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Format</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <span className="text-gray-500 text-sm font-medium">Teams Limit</span>
                    <span className="font-bold text-blue-950">{tournament.numberOfTeams} Teams</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <span className="text-gray-500 text-sm font-medium">Squad Size</span>
                    <span className="font-bold text-blue-950">{tournament.playersPerTeam} Players</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <span className="text-gray-500 text-sm font-medium">Match Time</span>
                    <span className="font-bold text-blue-950">{tournament.matchDuration} Mins</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 text-sm font-medium">Reg. Fee</span>
                    <span className="font-bold text-green-600">{tournament.registrationFee ? `৳${tournament.registrationFee.toLocaleString('en-IN')}` : 'Free'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Fixtures Tab */}
        {activeTab === 'fixtures' && (
          <div className="bg-white rounded-sm shadow-sm border border-gray-200 overflow-hidden">
            {fixtures.length === 0 ? (
              <div className="p-12 text-center text-gray-500 font-bold uppercase tracking-widest">
                No fixtures scheduled yet.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {fixtures.map(f => {
                  const home = getTeam(f.homeTeamId);
                  const away = getTeam(f.awayTeamId);
                  return (
                    <div key={f.id} className="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row items-center justify-between group">
                      <div className="flex-1 text-center md:text-left mb-4 md:mb-0">
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                          {f.date} {f.time && `• ${f.time}`} {f.venue && `• ${f.venue}`} {f.round && `• ${f.round}`}
                        </div>
                        <div className="flex items-center justify-center md:justify-start space-x-6">
                          <div className="flex items-center space-x-3 w-1/3 justify-end">
                            <span className="font-bold text-blue-950 text-lg">{home?.name || 'TBD'}</span>
                            {home?.logo && <Image src={home.logo} alt="" className="w-8 h-8 object-cover rounded-full border border-gray-200" />}
                          </div>
                          
                          <div className="px-4 py-2 bg-gray-100 rounded-sm font-black text-xl text-blue-950 min-w-[5rem] text-center">
                            {f.status === 'Upcoming' ? 'VS' : `${f.homeScore} - ${f.awayScore}`}
                          </div>

                          <div className="flex items-center space-x-3 w-1/3 justify-start">
                            {away?.logo && <Image src={away.logo} alt="" className="w-8 h-8 object-cover rounded-full border border-gray-200" />}
                            <span className="font-bold text-blue-950 text-lg">{away?.name || 'TBD'}</span>
                          </div>
                        </div>
                        {f.penaltyResult && (
                          <div className="text-center md:text-left text-sm font-bold text-gray-500 mt-2">
                            {f.penaltyResult}
                          </div>
                        )}
                      </div>
                      <div className="shrink-0">
                        <span className={`px-3 py-1 text-[0.65rem] font-black uppercase tracking-widest rounded-sm
                          ${f.status === 'Live' ? 'bg-red-100 text-red-800' :
                            f.status === 'Finished' ? 'bg-gray-100 text-gray-800' :
                            'bg-blue-100 text-blue-800'}`}>
                          {f.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Teams Tab */}
        {activeTab === 'teams' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {participatingTeams.length === 0 ? (
              <div className="col-span-full py-12 text-center text-gray-500 font-bold uppercase tracking-widest bg-white border border-gray-200 rounded-sm">
                No teams registered yet.
              </div>
            ) : (
              participatingTeams.map(team => (
                <Link key={team.id} to={`/teams/${team.id}`} className="bg-white border border-gray-200 rounded-sm p-6 text-center hover:shadow-md transition-shadow group">
                  <div className="w-20 h-20 mx-auto mb-4 relative overflow-hidden rounded-full border border-gray-100">
                    <Image src={team.logo} alt={team.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  </div>
                  <h3 className="font-bold text-blue-950 uppercase tracking-wider">{team.name}</h3>
                </Link>
              ))
            )}
          </div>
        )}

        {/* Rules Tab */}
        {activeTab === 'rules' && (
          <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200">
             <h2 className="text-xl font-black text-blue-950 uppercase tracking-widest mb-6 flex items-center">
              <ShieldAlert className="h-5 w-5 mr-3 text-amber-500" /> Rules & Regulations
            </h2>
            {tournament.rules ? (
              <div className="prose max-w-none text-gray-600 whitespace-pre-wrap">
                {tournament.rules}
              </div>
            ) : (
              <p className="text-gray-500 italic">No specific rules have been provided for this tournament.</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
