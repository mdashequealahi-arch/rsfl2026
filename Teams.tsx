import { useAuth } from '../../contexts/AuthContext';
import { logAction } from '../../lib/audit';
import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, X, Copy, Archive, Search, ArrowUpDown, CheckCircle, XCircle } from 'lucide-react';
import { Team } from '../../types';
import { db } from '../../lib/firebase';
import { collection, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { uploadFile } from '../../lib/upload';
import Image from '../../components/Image';
import { onSnapshotSafe as onSnapshot } from '../../lib/firebase-safe';

export default function AdminTeams() {
  const { userProfile, hasPermission } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Team>>({
    name: '', shortName: '', logo: '', banner: '', color: '', captain: '', viceCaptain: '', coach: '', info: '', foundedYear: '', status: 'Active', maxPlayers: 25, squad: []
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Search and Sort
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<'name' | 'foundedYear'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Archived' | 'Pending' | 'Approved' | 'Rejected'>('All');

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'teams'), (querySnapshot) => {
      const ts: Team[] = [];
      querySnapshot.forEach((doc) => {
        ts.push({ id: doc.id, ...doc.data() } as Team);
      });
      setTeams(ts);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (!hasPermission('teams')) return <div className="p-8 text-red-500 font-bold">Access Denied</div>;

  const handleOpenModal = (team?: Team) => {
    if (team) {
      setEditingId(team.id);
      setFormData(team);
    } else {
      setEditingId(null);
      setFormData({
        name: '', shortName: '', logo: '', banner: '', color: '', captain: '', viceCaptain: '', coach: '', info: '', foundedYear: '', status: 'Active', maxPlayers: 25, squad: []
      });
    }
    setLogoFile(null);
    setBannerFile(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this team? This action cannot be undone.')) {
      try {
        await deleteDoc(doc(db, 'teams', id));
      } catch (error) {
        console.error('Error deleting team', error);

      }
    }
  };

  const handleArchive = async (team: Team) => {
    const newStatus = team.status === 'Archived' ? 'Active' : 'Archived';
    if (window.confirm(`Are you sure you want to ${newStatus === 'Archived' ? 'archive' : 'unarchive'} this team?`)) {
      try {
        await setDoc(doc(db, 'teams', team.id), { ...team, status: newStatus });
      } catch (error) {
        console.error('Error archiving team', error);

      }
    }
  };

  const handleDuplicate = async (team: Team) => {
    try {
      const newId = Date.now().toString();
      const newTeam = { ...team, id: newId, name: `${team.name} (Copy)` };
      await setDoc(doc(db, 'teams', newId), newTeam);
    } catch (error) {
      console.error('Error duplicating team', error);

    }
  };

  const handleSubmit = async (e: import('react').FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      let logoUrl = formData.logo;
      let bannerUrl = formData.banner;
      
      if (logoFile) {
        logoUrl = await uploadFile(logoFile, 'teams');
      }
      if (bannerFile) {
        bannerUrl = await uploadFile(bannerFile, 'teams_banners');
      }

      const id = editingId || Date.now().toString();
      const teamData = {
        ...formData,
        id,
        logo: logoUrl,
        banner: bannerUrl
      };

      await setDoc(doc(db, 'teams', id), teamData);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving team', error);

    } finally {
      setUploading(false);
    }
  };
  
  const handleSort = (field: 'name' | 'foundedYear') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredAndSortedTeams = useMemo(() => {
    return teams
      .filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              t.shortName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              t.captain?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'All' || t.status === filterStatus || (!t.status && filterStatus === 'Active');
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        let valA = a[sortField] || '';
        let valB = b[sortField] || '';
        if (sortOrder === 'asc') {
          return valA > valB ? 1 : -1;
        } else {
          return valA < valB ? 1 : -1;
        }
      });
  }, [teams, searchQuery, sortField, sortOrder, filterStatus]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading teams...</div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">Teams</h1>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center bg-amber-500 hover:bg-amber-400 text-blue-950 font-bold py-2 px-4 rounded-sm uppercase tracking-wider transition-colors text-sm"
        >
          <Plus className="h-4 w-4 mr-2" /> Add Team
        </button>
      </div>
      
      <div className="bg-white p-4 rounded-sm shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input 
            type="text" 
            placeholder="Search teams by name, short name, or captain..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm"
          />
        </div>
        <div className="w-full md:w-48">
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending Approval</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Logo</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-blue-950" onClick={() => handleSort('name')}>
                  <div className="flex items-center">Name {sortField === 'name' && <ArrowUpDown className="ml-1 h-3 w-3" />}</div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Captain</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAndSortedTeams.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">No teams found matching your criteria.</td>
                </tr>
              ) : (
                filteredAndSortedTeams.map((t) => (
                  <tr key={t.id} className={t.status === 'Archived' ? 'opacity-60 bg-gray-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {t.logo ? (
                         <Image src={t.logo} alt={t.name} className="h-10 w-10 rounded-full object-cover border border-gray-200" />
                      ) : (
                         <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs font-bold">N/A</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-950">
                      {t.name} {t.shortName && <span className="text-gray-400 font-normal">({t.shortName})</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{t.captain || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                       <span className={`px-2 py-1 text-xs font-bold rounded-sm uppercase tracking-wider ${t.status === 'Archived' ? 'bg-gray-200 text-gray-700' : 'bg-green-100 text-green-800'}`}>
                         {t.status || 'Active'}
                       </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                      <button onClick={() => handleDuplicate(t)} className="text-gray-500 hover:text-gray-700" title="Duplicate">
                        <Copy className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleArchive(t)} className="text-gray-500 hover:text-gray-700" title={t.status === 'Archived' ? 'Unarchive' : 'Archive'}>
                        <Archive className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleOpenModal(t)} className="text-blue-600 hover:text-blue-900" title="Edit">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(t.id)} className="text-red-600 hover:text-red-900" title="Delete">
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
                {editingId ? 'Edit Team' : 'Add Team'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="team-form" onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Info Section */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-blue-950 uppercase tracking-wider border-b border-gray-200 pb-2">Team Details</h3>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Team Name</label>
                      <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Short Name</label>
                        <input type="text" maxLength={4} placeholder="e.g. MNU" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 uppercase" value={formData.shortName || ''} onChange={e => setFormData({...formData, shortName: e.target.value.toUpperCase()})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Founded Year</label>
                        <input type="text" placeholder="e.g. 2010" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.foundedYear || ''} onChange={e => setFormData({...formData, foundedYear: e.target.value})} />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Team Color (Hex)</label>
                        <div className="flex items-center space-x-2">
                           <input type="color" className="h-9 w-9 p-0 border-0 rounded-sm cursor-pointer" value={formData.color || '#000000'} onChange={e => setFormData({...formData, color: e.target.value})} />
                           <input type="text" placeholder="#000000" className="flex-1 px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.color || ''} onChange={e => setFormData({...formData, color: e.target.value})} />
                        </div>
                      </div>
                      <div>
                         <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Max Players</label>
                         <input type="number" min="5" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.maxPlayers || 25} onChange={e => setFormData({...formData, maxPlayers: parseInt(e.target.value)})} />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Team Description</label>
                      <textarea rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.info || ''} onChange={e => setFormData({...formData, info: e.target.value})} placeholder="History, philosophy, etc." />
                    </div>
                  </div>

                  {/* Personnel & Media Section */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-blue-950 uppercase tracking-wider border-b border-gray-200 pb-2">Personnel & Media</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Captain</label>
                        <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.captain || ''} onChange={e => setFormData({...formData, captain: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Vice Captain</label>
                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.viceCaptain || ''} onChange={e => setFormData({...formData, viceCaptain: e.target.value})} />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Coach (Optional)</label>
                      <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500" value={formData.coach || ''} onChange={e => setFormData({...formData, coach: e.target.value})} />
                    </div>
                    
                    <div className="space-y-3 pt-2">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Team Logo</label>
                        <div className="flex items-center space-x-4">
                          <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} className="flex-1 px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm" />
                          {(formData.logo || logoFile) && (
                            <div className="relative group">
                              <div className="h-12 w-12 bg-gray-100 rounded-full overflow-hidden flex-shrink-0 border border-gray-300">
                                  {logoFile ? (
                                    <Image src={URL.createObjectURL(logoFile)} alt="Preview" className="h-full w-full object-cover" />
                                  ) : (
                                    <Image src={formData.logo} alt="Preview" className="h-full w-full object-cover" />
                                  )}
                              </div>
                              <button type="button" onClick={() => { setLogoFile(null); setFormData({...formData, logo: ''}); }} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Team Banner (Optional)</label>
                        <div className="flex items-center space-x-4">
                          <input type="file" accept="image/*" onChange={(e) => setBannerFile(e.target.files?.[0] || null)} className="flex-1 px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm" />
                          {(formData.banner || bannerFile) && (
                            <div className="relative group">
                              <div className="h-10 w-24 bg-gray-100 rounded-sm overflow-hidden flex-shrink-0 border border-gray-300">
                                  {bannerFile ? (
                                    <Image src={URL.createObjectURL(bannerFile)} alt="Preview" className="h-full w-full object-cover" />
                                  ) : (
                                    <Image src={formData.banner} alt="Preview" className="h-full w-full object-cover" />
                                  )}
                              </div>
                              <button type="button" onClick={() => { setBannerFile(null); setFormData({...formData, banner: ''}); }} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </form>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3 bg-gray-50 mt-auto">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-sm uppercase tracking-wider hover:bg-gray-50">Cancel</button>
              <button type="submit" form="team-form" disabled={uploading} className="px-4 py-2 text-sm font-bold text-blue-950 bg-amber-500 rounded-sm uppercase tracking-wider hover:bg-amber-400 disabled:opacity-50">{uploading ? 'Saving...' : 'Save Team'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
