import { logAction } from '../../lib/audit';
import { useAuth } from '../../contexts/AuthContext';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Archive, Eye, EyeOff } from 'lucide-react';
import { Tournament, Team } from '../../types';
import { db } from '../../lib/firebase';
import { collection, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { uploadFile } from '../../lib/upload';
import Image from '../../components/Image';
import { onSnapshotSafe as onSnapshot } from '../../lib/firebase-safe';

export default function AdminTournaments() {
  const { userProfile, hasPermission } = useAuth();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Partial<Tournament>>({
    name: '', banner: '', description: '', type: 'Mens', season: '2026/27',
    venue: '', startDate: '', endDate: '', registrationDeadline: '',
    numberOfTeams: 16, playersPerTeam: 11, matchDuration: 90,
    format: 'League + Knockout', rules: '', registrationFee: 0,
    prizeDetails: '', contactInfo: '', status: 'Upcoming', visibility: 'Draft',
    participatingTeamIds: []
  });

  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubTournaments = onSnapshot(collection(db, 'tournaments'), (querySnapshot) => {
      const ts: Tournament[] = [];
      querySnapshot.forEach((doc) => {
        ts.push({ id: doc.id, ...doc.data() } as Tournament);
      });
      setTournaments(ts);
      setLoading(false);
    });

    const unsubTeams = onSnapshot(collection(db, 'teams'), (snapshot) => {
      const t: Team[] = [];
      snapshot.forEach(d => t.push({ id: d.id, ...d.data() } as Team));
      setTeams(t);
    });

    return () => {
      unsubTournaments();
      unsubTeams();
    };
  }, []);

  if (!hasPermission('tournaments')) return <div className="p-8 text-red-500 font-bold">Access Denied</div>;

  const handleOpenModal = (tournament?: Tournament) => {
    if (tournament) {
      setEditingId(tournament.id);
      setFormData(tournament);
    } else {
      setEditingId(null);
      setFormData({
        name: '', banner: '', description: '', type: 'Mens', season: '2026/27',
        venue: '', startDate: '', endDate: '', registrationDeadline: '',
        numberOfTeams: 16, playersPerTeam: 11, matchDuration: 90,
        format: 'League + Knockout', rules: '', registrationFee: 0,
        prizeDetails: '', contactInfo: '', status: 'Upcoming', visibility: 'Draft',
        participatingTeamIds: []
      });
    }
    setBannerFile(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this tournament?')) {
      try {
        await deleteDoc(doc(db, 'tournaments', id));
      await logAction(userProfile, `Tournament Deleted: ${id}`);
      } catch (error) {
        console.error('Error deleting tournament', error);

      }
    }
  };

  const handleArchive = async (tournament: Tournament) => {
    if (window.confirm('Are you sure you want to archive this tournament?')) {
      try {
        await setDoc(doc(db, 'tournaments', tournament.id), {
          ...tournament,
          status: 'Completed',
          visibility: 'Hidden'
        });
      } catch (error) {
        console.error('Error archiving tournament', error);

      }
    }
  };

  const handleSubmit = async (e: import('react').FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      let bannerUrl = formData.banner;
      
      if (bannerFile) {
        bannerUrl = await uploadFile(bannerFile, 'tournaments');
      }

      const id = editingId || Date.now().toString();
      const tournamentData = {
        ...formData,
        id,
        banner: bannerUrl
      };

      await setDoc(doc(db, 'tournaments', id), tournamentData);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving tournament', error);

    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading tournaments...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">Tournament Management</h1>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center bg-amber-500 hover:bg-amber-400 text-blue-950 font-bold py-2 px-4 rounded-sm uppercase tracking-wider transition-colors text-sm"
        >
          <Plus className="h-4 w-4 mr-2" /> Create Tournament
        </button>
      </div>

      <div className="bg-white shadow-sm rounded-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type / Season</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Format</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Visibility</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tournaments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">No tournaments found.</td>
                </tr>
              ) : (
                tournaments.map((t) => (
                  <tr key={t.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-950">{t.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{t.type} <span className="mx-1 text-gray-300">|</span> {t.season}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{t.format}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 py-1 inline-flex text-xs leading-4 font-bold rounded-sm uppercase tracking-wider
                        ${t.status === 'Ongoing' ? 'bg-green-100 text-green-800' : 
                          t.status === 'Registration Open' ? 'bg-blue-100 text-blue-800' :
                          t.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                          t.status === 'Completed' ? 'bg-gray-100 text-gray-800' : 
                          'bg-amber-100 text-amber-800'}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center text-gray-500">
                        {t.visibility === 'Published' ? <Eye className="h-4 w-4 mr-1 text-green-600" /> : <EyeOff className="h-4 w-4 mr-1 text-gray-400" />}
                        {t.visibility}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleOpenModal(t)} className="text-blue-600 hover:text-blue-900 mr-3" title="Edit">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleArchive(t)} className="text-gray-500 hover:text-gray-700 mr-3" title="Archive">
                        <Archive className="h-4 w-4" />
                      </button>
                      {userProfile?.role === "admin" && (<button onClick={() => handleDelete(t.id)} className="text-red-600 hover:text-red-900" title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>)}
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
                {editingId ? 'Edit Tournament' : 'Create Tournament'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="tournament-form" onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Info */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-blue-950 uppercase tracking-wider border-b border-gray-200 pb-2">Basic Info</h3>
                    
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Tournament Name</label>
                      <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Type</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.type || ''} onChange={e => setFormData({...formData, type: e.target.value})}>
                          <option value="Mens">Mens</option>
                          <option value="Womens">Womens</option>
                          <option value="Youth">Youth</option>
                          <option value="Mixed">Mixed</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Season</label>
                        <input type="text" placeholder="e.g. 2026/27" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.season || ''} onChange={e => setFormData({...formData, season: e.target.value})} />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Venue (Primary)</label>
                      <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.venue || ''} onChange={e => setFormData({...formData, venue: e.target.value})} />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Banner Image</label>
                      <div className="flex items-center space-x-4">
                        <input type="file" accept="image/*" onChange={(e) => setBannerFile(e.target.files?.[0] || null)} className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950 text-sm" />
                        {(formData.banner || bannerFile) && (
                           <div className="h-10 w-20 bg-gray-100 rounded-sm overflow-hidden flex-shrink-0 border border-gray-200">
                              {bannerFile ? (
                                <Image src={URL.createObjectURL(bannerFile)} alt="Preview" className="h-full w-full object-cover" />
                              ) : (
                                <Image src={formData.banner} alt="Preview" className="h-full w-full object-cover" />
                              )}
                           </div>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Description</label>
                      <textarea rows={3} required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} />
                    </div>
                  </div>

                  {/* Dates & Format */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-blue-950 uppercase tracking-wider border-b border-gray-200 pb-2">Schedule & Format</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Start Date</label>
                        <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.startDate || ''} onChange={e => setFormData({...formData, startDate: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">End Date</label>
                        <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.endDate || ''} onChange={e => setFormData({...formData, endDate: e.target.value})} />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Tournament Format</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.format || ''} onChange={e => setFormData({...formData, format: e.target.value})}>
                        <option value="League">League</option>
                        <option value="Knockout">Knockout</option>
                        <option value="Group Stage">Group Stage</option>
                        <option value="League + Knockout">League + Knockout</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Max Teams</label>
                        <input type="number" min="2" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.numberOfTeams || ''} onChange={e => setFormData({...formData, numberOfTeams: parseInt(e.target.value)})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Squad Size</label>
                        <input type="number" min="5" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.playersPerTeam || ''} onChange={e => setFormData({...formData, playersPerTeam: parseInt(e.target.value)})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Match (Mins)</label>
                        <input type="number" min="10" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.matchDuration || ''} onChange={e => setFormData({...formData, matchDuration: parseInt(e.target.value)})} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Status</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.status || 'Upcoming'} onChange={e => setFormData({...formData, status: e.target.value})}>
                          <option value="Upcoming">Upcoming</option>
                          <option value="Registration Open">Registration Open</option>
                          <option value="Ongoing">Ongoing</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Visibility</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.visibility || 'Draft'} onChange={e => setFormData({...formData, visibility: e.target.value})}>
                          <option value="Draft">Draft</option>
                          <option value="Published">Published</option>
                          <option value="Hidden">Hidden</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  
                  {/* Additional Details */}
                  <div className="space-y-4 md:col-span-2">
                    <h3 className="font-bold text-blue-950 uppercase tracking-wider border-b border-gray-200 pb-2">Registration & Prizes</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Reg. Deadline</label>
                        <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.registrationDeadline || ''} onChange={e => setFormData({...formData, registrationDeadline: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Reg. Fee</label>
                        <div className="relative"><span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 font-bold">৳</span><input type="number" placeholder="e.g. 5000" className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.registrationFee || ''} onChange={e => setFormData({...formData, registrationFee: parseInt(e.target.value) || 0})} /></div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Contact Info</label>
                        <input type="text" placeholder="Email or Phone" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.contactInfo || ''} onChange={e => setFormData({...formData, contactInfo: e.target.value})} />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Prize Details</label>
                      <input type="text" placeholder="e.g. 1st: ৳5000, 2nd: ৳2000" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.prizeDetails || ''} onChange={e => setFormData({...formData, prizeDetails: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Rules & Regulations</label>
                      <textarea rows={4} className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.rules || ''} onChange={e => setFormData({...formData, rules: e.target.value})} placeholder="Link to rules doc or summarize key rules..." />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Participating Teams</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-48 overflow-y-auto p-4 bg-gray-50 border border-gray-200 rounded-sm">
                        {teams.map(team => (
                          <label key={team.id} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-100 p-2 rounded-sm transition-colors">
                            <input
                              type="checkbox"
                              checked={(formData.participatingTeamIds || []).includes(team.id)}
                              onChange={(e) => {
                                const current = formData.participatingTeamIds || [];
                                if (e.target.checked) {
                                  setFormData({ ...formData, participatingTeamIds: [...current, team.id] });
                                } else {
                                  setFormData({ ...formData, participatingTeamIds: current.filter(id => id !== team.id) });
                                }
                              }}
                              className="h-4 w-4 text-amber-500 rounded-sm border-gray-300 focus:ring-amber-500"
                            />
                            <div className="flex items-center space-x-2">
                              {team.logo && <Image src={team.logo} alt="" className="w-6 h-6 object-cover rounded-full border border-gray-200" />}
                              <span className="text-xs font-bold text-blue-950 truncate max-w-[100px]" title={team.name}>{team.name}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

              </form>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3 bg-gray-50 mt-auto">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-sm uppercase tracking-wider hover:bg-gray-50">Cancel</button>
              <button type="submit" form="tournament-form" disabled={uploading} className="px-4 py-2 text-sm font-bold text-blue-950 bg-amber-500 rounded-sm uppercase tracking-wider hover:bg-amber-400 disabled:opacity-50">{uploading ? 'Saving...' : 'Save Tournament'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
