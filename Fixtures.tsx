import { useAuth } from '../../contexts/AuthContext';
import { logAction } from '../../lib/audit';
import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, X, Search, Copy, CheckCircle, Circle, Eye, EyeOff, Calendar as CalendarIcon, Clock, MapPin, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Fixture, Team, Tournament } from '../../types';
import { db } from '../../lib/firebase';
import { collection, doc, setDoc, deleteDoc, query, orderBy, updateDoc } from 'firebase/firestore';
import { generateKnockoutBracket, processKnockoutWinner } from '../../utils/bracket';
import Image from '../../components/Image';
import { onSnapshotSafe as onSnapshot } from '../../lib/firebase-safe';

const STAGES = [
  'Group Stage',
  'Round of 16',
  'Quarter Finals',
  'Semi Finals',
  'Third Place Match',
  'Final'
];

const STATUSES = ['Upcoming', 'Live', 'Half Time', 'Finished', 'Postponed', 'Cancelled'];

export default function AdminFixtures() {
  const { userProfile, hasPermission } = useAuth();
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Partial<Fixture>>({
    tournamentId: '', stage: 'Group Stage', matchNumber: '', homeTeamId: '', awayTeamId: '',
    date: '', time: '', venue: '', matchDuration: 90, referee: '', status: 'Upcoming',
    homeScore: 0, awayScore: 0, penaltyResult: '', published: true
  });
  
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [generatingBracket, setGeneratingBracket] = useState(false);
  const [bracketTournamentId, setBracketTournamentId] = useState('');
  const [bracketModalOpen, setBracketModalOpen] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTournament, setFilterTournament] = useState('');
  const [filterStage, setFilterStage] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'asc' });

  useEffect(() => {
    const unsubFixtures = onSnapshot(collection(db, 'fixtures'), (querySnapshot) => {
      const f: Fixture[] = [];
      querySnapshot.forEach((doc) => {
        f.push({ id: doc.id, ...doc.data() } as Fixture);
      });
      setFixtures(f);
      setLoading(false);
    });

    const unsubTeams = onSnapshot(collection(db, 'teams'), (querySnapshot) => {
      const t: Team[] = [];
      querySnapshot.forEach((doc) => {
        t.push({ id: doc.id, ...doc.data() } as Team);
      });
      setTeams(t);
    });

    const unsubTournaments = onSnapshot(collection(db, 'tournaments'), (querySnapshot) => {
      const tr: Tournament[] = [];
      querySnapshot.forEach((doc) => {
        tr.push({ id: doc.id, ...doc.data() } as Tournament);
      });
      setTournaments(tr);
    });

    return () => {
      unsubFixtures();
      unsubTeams();
      unsubTournaments();
    };
  }, []);

  if (!hasPermission('fixtures')) return <div className="p-8 text-red-500 font-bold">Access Denied</div>;

  const handleOpenModal = (fixture?: Fixture) => {
    if (fixture) {
      setEditingId(fixture.id);
      setFormData(fixture);
    } else {
      setEditingId(null);
      setFormData({ 
        tournamentId: filterTournament || (tournaments.length > 0 ? tournaments[0].id : ''), 
        stage: filterStage || 'Group Stage', 
        matchNumber: '', homeTeamId: '', awayTeamId: '',
        date: new Date().toISOString().split('T')[0], time: '15:00', venue: '', matchDuration: 90, referee: '', status: 'Upcoming',
        homeScore: 0, awayScore: 0, penaltyResult: '', published: true
      });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this fixture?')) {
      try {
        await deleteDoc(doc(db, 'fixtures', id));
      } catch (error) {
        console.error('Error deleting fixture', error);

      }
    }
  };

  const handleDuplicate = async (fixture: Fixture) => {
    try {
      const newFixture = {
        ...fixture,
        id: Date.now().toString(),
        status: 'Upcoming' as const,
        homeScore: 0,
        awayScore: 0,
        published: false
      };
      await setDoc(doc(db, 'fixtures', newFixture.id), newFixture);
    } catch (error) {
      console.error('Error duplicating fixture', error);

    }
  };

  const togglePublish = async (fixture: Fixture) => {
    try {
      await updateDoc(doc(db, 'fixtures', fixture.id), {
        published: !fixture.published
      });
    } catch (error) {
      console.error('Error toggling publish', error);

    }
  };

  const handleSubmit = async (e: import('react').FormEvent) => {
    e.preventDefault();
    
    if (formData.homeTeamId === formData.awayTeamId) {
       alert("Home and Away teams cannot be the same.");
       return;
    }

    setUploading(true);
    try {
      const id = editingId || Date.now().toString();
      
      // Determine winner if finished
      let winnerId = '';
      if (formData.status === 'Finished') {
         const hs = formData.homeScore || 0;
         const as = formData.awayScore || 0;
         if (hs > as) winnerId = formData.homeTeamId || '';
         else if (as > hs) winnerId = formData.awayTeamId || '';
         else if (formData.penaltyResult) {
             // In real app, might have explicit winner field, here just leave blank or parse
         }
      }

      const newFixture = {
        ...formData,
        id,
        winnerId
      };

      await setDoc(doc(db, 'fixtures', id), newFixture);
      if (winnerId) await processKnockoutWinner(newFixture as Fixture, winnerId);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving fixture', error);

    } finally {
      setUploading(false);
    }
  };

  const handleGenerateBracket = async () => {
    if (!bracketTournamentId) return alert('Select tournament');
    const t = tournaments.find(x => x.id === bracketTournamentId);
    if (!t || !t.participatingTeamIds || t.participatingTeamIds.length === 0) return alert('No teams in tournament');
    setGeneratingBracket(true);
    try {
      await generateKnockoutBracket(bracketTournamentId, t.participatingTeamIds, t.startDate);
      setBracketModalOpen(false);
      alert('Bracket generated successfully!');
    } catch (e) {
      console.error(e);

    } finally {
      setGeneratingBracket(false);
    }
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getTeam = (id: string) => teams.find(t => t.id === id);
  const getTournament = (id: string) => tournaments.find(t => t.id === id);

  const filteredAndSortedFixtures = useMemo(() => {
    let result = [...fixtures];

    if (filterTournament) {
      result = result.filter(f => f.tournamentId === filterTournament);
    }
    if (filterStage) {
      result = result.filter(f => f.stage === filterStage);
    }
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(f => {
         const hTeam = getTeam(f.homeTeamId)?.name.toLowerCase() || '';
         const aTeam = getTeam(f.awayTeamId)?.name.toLowerCase() || '';
         const venue = f.venue?.toLowerCase() || '';
         return hTeam.includes(lowerSearch) || aTeam.includes(lowerSearch) || venue.includes(lowerSearch);
      });
    }

    result.sort((a, b) => {
      let aVal: any = a[sortConfig.key as keyof Fixture];
      let bVal: any = b[sortConfig.key as keyof Fixture];
      
      if (sortConfig.key === 'date') {
         aVal = new Date(`${a.date}T${a.time || '00:00'}`).getTime();
         bVal = new Date(`${b.date}T${b.time || '00:00'}`).getTime();
      } else if (sortConfig.key === 'matchNumber') {
         aVal = Number(aVal) || 0;
         bVal = Number(bVal) || 0;
      } else if (typeof aVal === 'string' && typeof bVal === 'string') {
         aVal = aVal.toLowerCase();
         bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [fixtures, filterTournament, filterStage, searchTerm, sortConfig, teams]);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading fixtures...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">Fixture Management</h1>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center bg-amber-500 hover:bg-amber-400 text-blue-950 font-bold py-2 px-4 rounded-sm uppercase tracking-wider transition-colors text-sm"
        >
          <Plus className="h-4 w-4 mr-2" /> Create Fixture
        </button>
        <button
          onClick={() => setBracketModalOpen(true)}
          className="flex items-center ml-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-sm uppercase tracking-wider transition-colors text-sm"
        >
          Generate Bracket
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative md:col-span-2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-sm leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-950 sm:text-sm"
            placeholder="Search by team or venue..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
           <select
             className="block w-full px-3 py-2 text-base border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-950 sm:text-sm rounded-sm"
             value={filterTournament}
             onChange={(e) => setFilterTournament(e.target.value)}
           >
             <option value="">All Tournaments</option>
             {tournaments.map(t => (
               <option key={t.id} value={t.id}>{t.name}</option>
             ))}
           </select>
        </div>
        <div>
           <select
             className="block w-full px-3 py-2 text-base border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-950 sm:text-sm rounded-sm"
             value={filterStage}
             onChange={(e) => setFilterStage(e.target.value)}
           >
             <option value="">All Stages</option>
             {STAGES.map(s => (
               <option key={s} value={s}>{s}</option>
             ))}
           </select>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-blue-950" onClick={() => handleSort('date')}>
                  Date & Time {sortConfig.key === 'date' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tournament / Stage</th>
                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Match</th>
                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Score</th>
                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Visibility</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAndSortedFixtures.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">No fixtures found.</td>
                </tr>
              ) : (
                filteredAndSortedFixtures.map((f) => {
                   const hTeam = getTeam(f.homeTeamId);
                   const aTeam = getTeam(f.awayTeamId);
                   const tourn = getTournament(f.tournamentId);
                   return (
                     <tr key={f.id} className="hover:bg-gray-50">
                       <td className="px-6 py-4 whitespace-nowrap">
                         <div className="flex items-center text-sm font-bold text-blue-950">
                           <CalendarIcon className="w-4 h-4 mr-2 text-gray-400" />
                           {new Date(f.date).toLocaleDateString()}
                         </div>
                         <div className="flex items-center text-xs font-medium text-gray-500 mt-1">
                           <Clock className="w-3 h-3 mr-1" />
                           {f.time || 'TBD'}
                         </div>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap">
                         <div className="text-sm font-bold text-blue-950">{tourn?.name || 'Unknown'}</div>
                         <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">{f.stage} {f.matchNumber ? `(M${f.matchNumber})` : ''}</div>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-center">
                         <div className="flex items-center justify-center space-x-3">
                           <div className="flex items-center w-32 justify-end">
                             <span className="text-sm font-bold truncate" title={hTeam?.name}>{hTeam?.shortName || hTeam?.name.substring(0,3) || 'TBD'}</span>
                             {hTeam?.logo ? <Image src={hTeam.logo} className="w-6 h-6 ml-2 object-contain" /> : <div className="w-6 h-6 ml-2 bg-gray-200 rounded-full"></div>}
                           </div>
                           <span className="text-gray-400 font-bold text-xs uppercase">VS</span>
                           <div className="flex items-center w-32 justify-start">
                             {aTeam?.logo ? <Image src={aTeam.logo} className="w-6 h-6 mr-2 object-contain" /> : <div className="w-6 h-6 mr-2 bg-gray-200 rounded-full"></div>}
                             <span className="text-sm font-bold truncate" title={aTeam?.name}>{aTeam?.shortName || aTeam?.name.substring(0,3) || 'TBD'}</span>
                           </div>
                         </div>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-center">
                         {f.status === 'Finished' || f.status === 'Live' ? (
                            <div className="text-lg font-black text-blue-950 bg-gray-100 px-3 py-1 rounded-sm inline-block">
                              {f.homeScore} - {f.awayScore}
                            </div>
                         ) : (
                            <span className="text-gray-400">-</span>
                         )}
                         {f.penaltyResult && <div className="text-[0.65rem] font-bold text-gray-500 mt-1 uppercase">Pen: {f.penaltyResult}</div>}
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-center">
                         <span className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-bold uppercase tracking-wider ${
                           f.status === 'Live' ? 'bg-red-100 text-red-800' :
                           f.status === 'Finished' ? 'bg-gray-200 text-gray-800' :
                           f.status === 'Upcoming' ? 'bg-green-100 text-green-800' :
                           'bg-yellow-100 text-yellow-800'
                         }`}>
                           {f.status}
                         </span>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-center">
                         <button onClick={() => togglePublish(f)} className={`p-1.5 rounded-sm flex items-center justify-center w-full transition-colors ${f.published ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'}`} title={f.published ? "Unpublish" : "Publish"}>
                           {f.published ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                         </button>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                         <Link to={`/admin/match-control/${f.id}`} className="text-amber-600 hover:text-amber-800 mr-3 inline-block" title="Match Control">
                           <Activity className="h-4 w-4" />
                         </Link>
                         <button onClick={() => handleDuplicate(f)} className="text-gray-500 hover:text-gray-900 mr-3" title="Duplicate">
                           <Copy className="h-4 w-4" />
                         </button>
                         <button onClick={() => handleOpenModal(f)} className="text-blue-600 hover:text-blue-900 mr-3" title="Edit">
                           <Edit2 className="h-4 w-4" />
                         </button>
                         <button onClick={() => handleDelete(f.id)} className="text-red-600 hover:text-red-900" title="Delete">
                           <Trash2 className="h-4 w-4" />
                         </button>
                       </td>
                     </tr>
                   )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {bracketModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-sm shadow-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 uppercase tracking-wider">Generate Bracket</h2>
            <p className="text-sm text-gray-500 mb-4">Select a tournament. This will auto-generate first-round fixtures for all participating teams.</p>
            <select className="w-full px-3 py-2 border rounded-sm mb-4" value={bracketTournamentId} onChange={e => setBracketTournamentId(e.target.value)}>
              <option value="">Select Tournament</option>
              {tournaments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <div className="flex justify-end space-x-2">
              <button onClick={() => setBracketModalOpen(false)} className="px-4 py-2 bg-gray-100 rounded-sm font-bold">Cancel</button>
              <button onClick={handleGenerateBracket} disabled={generatingBracket} className="px-4 py-2 bg-amber-500 text-blue-950 rounded-sm font-bold">{generatingBracket ? 'Generating...' : 'Generate'}</button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-sm shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-blue-950 uppercase tracking-wider">
                {editingId ? 'Edit Fixture' : 'Create Fixture'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="fixture-form" onSubmit={handleSubmit} className="space-y-8">
                
                {/* Match Context */}
                <div>
                   <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wider mb-4 border-b pb-2">Match Context</h3>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Tournament</label>
                        <select required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.tournamentId || ''} onChange={e => setFormData({...formData, tournamentId: e.target.value})}>
                          <option value="" disabled>Select Tournament</option>
                          {tournaments.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Stage</label>
                        <select required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.stage || 'Group Stage'} onChange={e => setFormData({...formData, stage: e.target.value})}>
                          {STAGES.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Match Number</label>
                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.matchNumber || ''} onChange={e => setFormData({...formData, matchNumber: e.target.value})} placeholder="e.g. 1 or QF1" />
                      </div>
                   </div>
                </div>

                {/* Teams & Score */}
                <div>
                   <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wider mb-4 border-b pb-2">Teams & Score</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-gray-50 p-4 rounded-sm border border-gray-200">
                      <div className="space-y-4">
                         <div>
                           <label className="block text-sm font-bold text-blue-900 uppercase tracking-wider mb-1">Home Team</label>
                           <select required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-900 font-bold" value={formData.homeTeamId || ''} onChange={e => setFormData({...formData, homeTeamId: e.target.value})}>
                             <option value="" disabled>Select Home Team</option>
                             {teams.map(t => (
                               <option key={t.id} value={t.id}>{t.name}</option>
                             ))}
                           </select>
                         </div>
                         {(formData.status === 'Finished' || formData.status === 'Live') && (
                           <div>
                             <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Home Score</label>
                             <input type="number" min="0" className="w-full px-3 py-3 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-2xl font-black text-center" value={formData.homeScore} onChange={e => setFormData({...formData, homeScore: parseInt(e.target.value) || 0})} />
                           </div>
                         )}
                      </div>

                      <div className="space-y-4">
                         <div>
                           <label className="block text-sm font-bold text-blue-900 uppercase tracking-wider mb-1">Away Team</label>
                           <select required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-900 font-bold" value={formData.awayTeamId || ''} onChange={e => setFormData({...formData, awayTeamId: e.target.value})}>
                             <option value="" disabled>Select Away Team</option>
                             {teams.map(t => (
                               <option key={t.id} value={t.id}>{t.name}</option>
                             ))}
                           </select>
                         </div>
                         {(formData.status === 'Finished' || formData.status === 'Live') && (
                           <div>
                             <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Away Score</label>
                             <input type="number" min="0" className="w-full px-3 py-3 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-2xl font-black text-center" value={formData.awayScore} onChange={e => setFormData({...formData, awayScore: parseInt(e.target.value) || 0})} />
                           </div>
                         )}
                      </div>
                   </div>

                   {(formData.status === 'Finished' || formData.status === 'Live') && (
                      <div className="mt-4">
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Penalty Result (Optional)</label>
                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.penaltyResult || ''} onChange={e => setFormData({...formData, penaltyResult: e.target.value})} placeholder="e.g. 5-4" />
                      </div>
                   )}
                </div>

                {/* Logistics */}
                <div>
                   <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wider mb-4 border-b pb-2">Logistics & Status</h3>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Date</label>
                        <input type="date" required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.date || ''} onChange={e => setFormData({...formData, date: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Time</label>
                        <input type="time" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.time || ''} onChange={e => setFormData({...formData, time: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Venue</label>
                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.venue || ''} onChange={e => setFormData({...formData, venue: e.target.value})} placeholder="Stadium Name" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Duration (Mins)</label>
                        <input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.matchDuration || 90} onChange={e => setFormData({...formData, matchDuration: parseInt(e.target.value) || 90})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Referee</label>
                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.referee || ''} onChange={e => setFormData({...formData, referee: e.target.value})} placeholder="Referee Name" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Match Status</label>
                        <select required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 font-bold" value={formData.status || 'Upcoming'} onChange={e => setFormData({...formData, status: e.target.value})}>
                          {STATUSES.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                   </div>
                </div>

                {/* Visibility */}
                <div>
                   <label className="flex items-center space-x-3 cursor-pointer">
                     <input type="checkbox" className="form-checkbox h-5 w-5 text-amber-500 rounded-sm focus:ring-amber-500 border-gray-300" checked={formData.published !== false} onChange={e => setFormData({...formData, published: e.target.checked})} />
                     <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">Publish Fixture (Visible on public site)</span>
                   </label>
                </div>

              </form>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3 bg-gray-50">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-sm uppercase tracking-wider hover:bg-gray-50">Cancel</button>
              <button type="submit" form="fixture-form" disabled={uploading} className="px-4 py-2 text-sm font-bold text-blue-950 bg-amber-500 rounded-sm uppercase tracking-wider hover:bg-amber-400 disabled:opacity-50">{uploading ? 'Saving...' : 'Save Fixture'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
