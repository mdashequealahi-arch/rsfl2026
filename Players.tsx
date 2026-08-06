import { useAuth } from '../../contexts/AuthContext';
import { logAction } from '../../lib/audit';
import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, X, Search, Filter } from 'lucide-react';
import { Player, Team } from '../../types';
import { db } from '../../lib/firebase';
import { collection, doc, setDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { uploadFile } from '../../lib/upload';
import Image from '../../components/Image';
import { onSnapshotSafe as onSnapshot } from '../../lib/firebase-safe';

const POSITIONS = [
  'Goalkeeper (GK)',
  'Defender (DF)',
  'Midfielder (MF)',
  'Forward (FW)'
];

export default function AdminPlayers() {
  const { userProfile, hasPermission } = useAuth();
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Partial<Player>>({
    name: '', jerseyNumber: 0, position: 'Forward (FW)', teamId: '',
    dob: '', height: '', weight: '', preferredFoot: 'Right',
    nationality: '', phoneNumber: '', status: 'Active',
    matchesPlayed: 0, goals: 0, assists: 0, cleanSheets: 0, yellowCards: 0, redCards: 0
  });
  
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'name', direction: 'asc' });

  useEffect(() => {
    const unsubPlayers = onSnapshot(collection(db, 'players'), (querySnapshot) => {
      const p: Player[] = [];
      querySnapshot.forEach((doc) => {
        p.push({ id: doc.id, ...doc.data() } as Player);
      });
      setPlayers(p);
      setLoading(false);
    });

    const unsubTeams = onSnapshot(collection(db, 'teams'), (querySnapshot) => {
      const t: Team[] = [];
      querySnapshot.forEach((doc) => {
        t.push({ id: doc.id, ...doc.data() } as Team);
      });
      setTeams(t);
    });

    return () => {
      unsubPlayers();
      unsubTeams();
    };
  }, []);

  if (!hasPermission('players')) return <div className="p-8 text-red-500 font-bold">Access Denied</div>;

  const handleOpenModal = (player?: Player) => {
    if (player) {
      setEditingId(player.id);
      setFormData(player);
    } else {
      setEditingId(null);
      setFormData({ 
        name: '', jerseyNumber: 0, position: 'Forward (FW)', teamId: '',
        dob: '', height: '', weight: '', preferredFoot: 'Right',
        nationality: '', phoneNumber: '', status: 'Active',
        matchesPlayed: 0, goals: 0, assists: 0, cleanSheets: 0, yellowCards: 0, redCards: 0
      });
    }
    setPhotoFile(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this player?')) {
      try {
        await deleteDoc(doc(db, 'players', id));
      } catch (error) {
        console.error('Error deleting player', error);

      }
    }
  };

  const handleSubmit = async (e: import('react').FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      let photoUrl = formData.photo;
      if (photoFile) {
        photoUrl = await uploadFile(photoFile, 'players');
      }

      const id = editingId || Date.now().toString();
      const newPlayer = {
        ...formData,
        photo: photoUrl,
        id,
      };

      await setDoc(doc(db, 'players', id), newPlayer);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving player', error);

    } finally {
      setUploading(false);
    }
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredAndSortedPlayers = useMemo(() => {
    let result = [...players];

    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(lowerSearch) || p.jerseyNumber.toString().includes(lowerSearch));
    }

    if (filterTeam) {
      result = result.filter(p => p.teamId === filterTeam);
    }

    result.sort((a, b) => {
      let aVal = a[sortConfig.key as keyof Player] || '';
      let bVal = b[sortConfig.key as keyof Player] || '';
      
      if (sortConfig.key === 'jerseyNumber') {
         aVal = Number(aVal);
         bVal = Number(bVal);
      } else if (typeof aVal === 'string' && typeof bVal === 'string') {
         aVal = aVal.toLowerCase();
         bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [players, searchTerm, filterTeam, sortConfig]);

  const getTeamName = (teamId?: string) => {
    if (!teamId) return 'Unknown';
    return teams.find(t => t.id === teamId)?.name || 'Unknown Team';
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading players...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">Players</h1>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center bg-amber-500 hover:bg-amber-400 text-blue-950 font-bold py-2 px-4 rounded-sm uppercase tracking-wider transition-colors text-sm"
        >
          <Plus className="h-4 w-4 mr-2" /> Add Player
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-sm leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-950 sm:text-sm"
            placeholder="Search players by name or number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
           <select
             className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-950 sm:text-sm rounded-sm"
             value={filterTeam}
             onChange={(e) => setFilterTeam(e.target.value)}
           >
             <option value="">All Teams</option>
             {teams.map(t => (
               <option key={t.id} value={t.id}>{t.name}</option>
             ))}
           </select>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Photo</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-blue-950" onClick={() => handleSort('name')}>
                  Name {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Team</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Position</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-blue-950" onClick={() => handleSort('jerseyNumber')}>
                  No. {sortConfig.key === 'jerseyNumber' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAndSortedPlayers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">No players found.</td>
                </tr>
              ) : (
                filteredAndSortedPlayers.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Image src={p.photo || 'https://via.placeholder.com/150'} alt={p.name} className="h-10 w-10 rounded-full object-cover border border-gray-200" />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{p.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getTeamName(p.teamId)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.position}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-700">{p.jerseyNumber}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                       {p.status === 'Archived' ? 
                         <span className="bg-gray-100 text-gray-800 text-xs font-bold px-2 py-1 rounded-sm uppercase tracking-wider">Archived</span> : 
                         <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded-sm uppercase tracking-wider">Active</span>
                       }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleOpenModal(p)} className="text-blue-600 hover:text-blue-900 mr-4">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-900">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-sm shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-blue-950 uppercase tracking-wider">
                {editingId ? 'Edit Player' : 'Add Player'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="player-form" onSubmit={handleSubmit} className="space-y-8">
                
                {/* Personal Info Section */}
                <div>
                   <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wider mb-4 border-b pb-2">Personal Information</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Full Name</label>
                        <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Team</label>
                        <select required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.teamId || ''} onChange={e => setFormData({...formData, teamId: e.target.value})}>
                          <option value="" disabled>Select a team</option>
                          {teams.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Jersey Number</label>
                        <input type="number" required min="0" max="99" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.jerseyNumber || ''} onChange={e => setFormData({...formData, jerseyNumber: parseInt(e.target.value)})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Position</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.position || 'Forward (FW)'} onChange={e => setFormData({...formData, position: e.target.value})}>
                          {POSITIONS.map(pos => (
                            <option key={pos} value={pos}>{pos}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Date of Birth</label>
                        <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.dob || ''} onChange={e => setFormData({...formData, dob: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Nationality</label>
                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.nationality || ''} onChange={e => setFormData({...formData, nationality: e.target.value})} placeholder="e.g. Brazilian" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Height</label>
                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.height || ''} onChange={e => setFormData({...formData, height: e.target.value})} placeholder="e.g. 180cm" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Weight</label>
                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.weight || ''} onChange={e => setFormData({...formData, weight: e.target.value})} placeholder="e.g. 75kg" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Preferred Foot</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.preferredFoot || 'Right'} onChange={e => setFormData({...formData, preferredFoot: e.target.value})}>
                          <option value="Right">Right</option>
                          <option value="Left">Left</option>
                          <option value="Both">Both</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Phone Number</label>
                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.phoneNumber || ''} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Status</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.status || 'Active'} onChange={e => setFormData({...formData, status: e.target.value as 'Active' | 'Archived'})}>
                          <option value="Active">Active</option>
                          <option value="Archived">Archived</option>
                        </select>
                      </div>
                   </div>
                </div>

                {/* Photo Section */}
                <div>
                  <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wider mb-4 border-b pb-2">Profile Photo</h3>
                  <div className="flex items-center space-x-6">
                    {(formData.photo || photoFile) ? (
                       <div className="relative h-24 w-24 bg-gray-100 rounded-full overflow-hidden border-2 border-amber-500 flex-shrink-0">
                          {photoFile ? (
                            <Image src={URL.createObjectURL(photoFile)} alt="Preview" className="h-full w-full object-cover" />
                          ) : (
                            <Image src={formData.photo} alt="Preview" className="h-full w-full object-cover" />
                          )}
                       </div>
                    ) : (
                       <div className="h-24 w-24 bg-gray-200 rounded-full flex items-center justify-center border border-gray-300 flex-shrink-0">
                         <span className="text-gray-400 font-bold text-xs uppercase text-center px-2">No Photo</span>
                       </div>
                    )}
                    <div className="flex-grow space-y-2">
                       <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-sm file:font-bold file:bg-amber-500 file:text-blue-950 hover:file:bg-amber-400" />
                       <div className="flex space-x-2">
                         {(formData.photo || photoFile) && (
                            <button type="button" onClick={() => { setPhotoFile(null); setFormData({...formData, photo: ''}); }} className="text-sm text-red-600 hover:text-red-800 font-bold flex items-center">
                               <Trash2 className="w-4 h-4 mr-1" /> Delete Photo
                            </button>
                         )}
                       </div>
                    </div>
                  </div>
                </div>

                {/* Stats Section */}
                <div>
                   <h3 className="text-lg font-bold text-blue-950 uppercase tracking-wider mb-4 border-b pb-2">Player Statistics</h3>
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Matches Played</label>
                        <input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.matchesPlayed || 0} onChange={e => setFormData({...formData, matchesPlayed: parseInt(e.target.value) || 0})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Goals</label>
                        <input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.goals || 0} onChange={e => setFormData({...formData, goals: parseInt(e.target.value) || 0})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Assists</label>
                        <input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.assists || 0} onChange={e => setFormData({...formData, assists: parseInt(e.target.value) || 0})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Clean Sheets (GK)</label>
                        <input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.cleanSheets || 0} onChange={e => setFormData({...formData, cleanSheets: parseInt(e.target.value) || 0})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Yellow Cards</label>
                        <input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.yellowCards || 0} onChange={e => setFormData({...formData, yellowCards: parseInt(e.target.value) || 0})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Red Cards</label>
                        <input type="number" min="0" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.redCards || 0} onChange={e => setFormData({...formData, redCards: parseInt(e.target.value) || 0})} />
                      </div>
                   </div>
                </div>

              </form>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3 bg-gray-50">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-sm uppercase tracking-wider hover:bg-gray-50">Cancel</button>
              <button type="submit" form="player-form" disabled={uploading} className="px-4 py-2 text-sm font-bold text-blue-950 bg-amber-500 rounded-sm uppercase tracking-wider hover:bg-amber-400 disabled:opacity-50">{uploading ? 'Saving...' : 'Save Player'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
