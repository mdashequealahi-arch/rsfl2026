import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { logAction } from '../../lib/audit';
import { Plus, Trash2, X, Image as ImageIcon, Video, Search, Edit2, UploadCloud, PlayCircle, Folder } from 'lucide-react';
import { GalleryMedia, Album, Tournament } from '../../types';
import { db } from '../../lib/firebase';
import { collection, doc, setDoc, deleteDoc, query, orderBy, updateDoc } from 'firebase/firestore';
import { uploadFile } from '../../lib/upload';
import Image from '../../components/Image';
import { onSnapshotSafe as onSnapshot } from '../../lib/firebase-safe';

export default function AdminGallery() {
  const { userProfile, hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState<'media' | 'albums'>('media');
  
  const [mediaList, setMediaList] = useState<GalleryMedia[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAlbum, setFilterAlbum] = useState('');
  const [filterTournament, setFilterTournament] = useState('');
  const [filterType, setFilterType] = useState('');

  // Media Modal
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaFormData, setMediaFormData] = useState<Partial<GalleryMedia>>({
    title: '', description: '', type: 'Image', visibility: 'Public', url: '', albumId: '', tournamentId: ''
  });
  const [mediaFiles, setMediaFiles] = useState<FileList | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Album Modal
  const [isAlbumModalOpen, setIsAlbumModalOpen] = useState(false);
  const [albumFormData, setAlbumFormData] = useState<Partial<Album>>({ name: '', description: '' });

  // Bulk Edit
  const [selectedMediaIds, setSelectedMediaIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const unsubMedia = onSnapshot(query(collection(db, 'gallery'), orderBy('createdAt', 'desc')), (snap) => {
      setMediaList(snap.docs.map(d => ({ id: d.id, ...d.data() } as GalleryMedia)));
      setLoading(false);
    });
    const unsubAlbums = onSnapshot(query(collection(db, 'albums'), orderBy('createdAt', 'desc')), (snap) => {
      setAlbums(snap.docs.map(d => ({ id: d.id, ...d.data() } as Album)));
    });
    const unsubTournaments = onSnapshot(collection(db, 'tournaments'), (snap) => {
      setTournaments(snap.docs.map(d => ({ id: d.id, ...d.data() } as Tournament)));
    });
    return () => { unsubMedia(); unsubAlbums(); unsubTournaments(); };
  }, []);

  if (!hasPermission('gallery')) return <div className="p-8 text-red-500 font-bold">Access Denied</div>;

  const openMediaModal = (media?: GalleryMedia) => {
    if (media) {
      setMediaFormData(media);
      setMediaFiles(null);
    } else {
      setMediaFormData({ title: '', description: '', type: 'Image', visibility: 'Public', url: '', albumId: '', tournamentId: '' });
      setMediaFiles(null);
    }
    setIsMediaModalOpen(true);
  };

  const openAlbumModal = (album?: Album) => {
    if (album) setAlbumFormData(album);
    else setAlbumFormData({ name: '', description: '' });
    setIsAlbumModalOpen(true);
  };

  const handleMediaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    try {
      if (mediaFormData.id) {
        // Update existing
        let updatedUrl = mediaFormData.url;
        if (mediaFiles && mediaFiles.length > 0) {
           updatedUrl = await uploadFile(mediaFiles[0], 'gallery');
        }
        await updateDoc(doc(db, 'gallery', mediaFormData.id), {
          ...mediaFormData,
          url: updatedUrl
        });
      } else {
        // Create new (single or multiple)
        if (mediaFiles && mediaFiles.length > 0) {
          const total = mediaFiles.length;
          let current = 0;
          for (let i = 0; i < mediaFiles.length; i++) {
             const file = mediaFiles[i];
             const fileType = file.type.startsWith('video/') ? 'Video' : 'Image';
             const url = await uploadFile(file, 'gallery');
             const id = Date.now().toString() + '-' + i;
             await setDoc(doc(db, 'gallery', id), {
               ...mediaFormData,
               title: mediaFormData.title || file.name, // fallback to filename if multiple
               type: fileType,
               url,
               id,
               createdAt: new Date().toISOString()
             });
             current++;
             setUploadProgress(Math.round((current / total) * 100));
          }
        } else if (mediaFormData.url) {
          // Embedded URL
          const id = Date.now().toString();
          await setDoc(doc(db, 'gallery', id), {
            ...mediaFormData,
            id,
            createdAt: new Date().toISOString()
          });
        } else {
          alert('Please select files or provide a URL.');
          setIsUploading(false);
          return;
        }
      }
      setIsMediaModalOpen(false);
    } catch (err) {
      console.error(err);

    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleAlbumSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (albumFormData.id) {
        await updateDoc(doc(db, 'albums', albumFormData.id), albumFormData);
      } else {
        const id = Date.now().toString();
        await setDoc(doc(db, 'albums', id), {
          ...albumFormData,
          id,
          createdAt: new Date().toISOString()
        });
      }
      setIsAlbumModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteMedia = async (id: string) => {
    if (window.confirm('Delete this media?')) {
      await deleteDoc(doc(db, 'gallery', id));
    }
  };

  const deleteAlbum = async (id: string) => {
    if (window.confirm('Delete this album?')) {
      await deleteDoc(doc(db, 'albums', id));
    }
  };

  const deleteSelected = async () => {
    if (selectedMediaIds.size === 0) return;
    if (window.confirm(`Delete ${selectedMediaIds.size} media items?`)) {
      for (const id of selectedMediaIds) {
        await deleteDoc(doc(db, 'gallery', id));
      }
      setSelectedMediaIds(new Set());
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedMediaIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedMediaIds(newSet);
  };

  const filteredMedia = mediaList.filter(m => {
    const matchesSearch = (m.title?.toLowerCase().includes(searchTerm.toLowerCase()) || m.description?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesAlbum = filterAlbum ? m.albumId === filterAlbum : true;
    const matchesTournament = filterTournament ? m.tournamentId === filterTournament : true;
    const matchesType = filterType ? m.type === filterType : true;
    return matchesSearch && matchesAlbum && matchesTournament && matchesType;
  });

  return (
    <div className="pb-12">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">Gallery Management</h1>
        <div className="flex space-x-3">
          {selectedMediaIds.size > 0 && (
            <button onClick={deleteSelected} className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-sm uppercase tracking-wider transition-colors text-sm">
              <Trash2 className="h-4 w-4 mr-2" /> Delete Selected ({selectedMediaIds.size})
            </button>
          )}
          <button onClick={() => openMediaModal()} className="flex items-center bg-amber-500 hover:bg-amber-400 text-blue-950 font-bold py-2 px-4 rounded-sm uppercase tracking-wider transition-colors text-sm">
            <UploadCloud className="h-4 w-4 mr-2" /> Upload Media
          </button>
        </div>
      </div>

      <div className="flex space-x-1 border-b border-gray-200 mb-6">
        <button onClick={() => setActiveTab('media')} className={`px-6 py-3 font-bold text-sm uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'media' ? 'border-amber-500 text-blue-950' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>Media Library</button>
        <button onClick={() => setActiveTab('albums')} className={`px-6 py-3 font-bold text-sm uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'albums' ? 'border-amber-500 text-blue-950' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>Albums</button>
      </div>

      {activeTab === 'media' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-sm shadow-sm border border-gray-200 flex flex-wrap gap-4 items-center justify-between">
             <div className="flex flex-wrap gap-4 flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input type="text" placeholder="Search Media..." className="pl-10 pr-4 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
                <select className="px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm font-bold text-gray-600" value={filterType} onChange={e => setFilterType(e.target.value)}>
                   <option value="">All Types</option>
                   <option value="Image">Images</option>
                   <option value="Video">Videos</option>
                </select>
                <select className="px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm font-bold text-gray-600" value={filterAlbum} onChange={e => setFilterAlbum(e.target.value)}>
                   <option value="">All Albums</option>
                   {albums.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
                <select className="px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm font-bold text-gray-600" value={filterTournament} onChange={e => setFilterTournament(e.target.value)}>
                   <option value="">All Tournaments</option>
                   {tournaments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
             </div>
             <div className="text-sm font-bold text-gray-500 uppercase">
                {filteredMedia.length} Items
             </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
             {loading ? <div className="col-span-full py-12 text-center text-gray-500 font-bold uppercase">Loading...</div> : 
              filteredMedia.map(m => (
                <div key={m.id} className={`relative group bg-gray-100 rounded-sm overflow-hidden border-2 ${selectedMediaIds.has(m.id) ? 'border-amber-500' : 'border-gray-200'}`}>
                  <div className="absolute top-2 left-2 z-10">
                     <input type="checkbox" className="w-5 h-5 cursor-pointer accent-amber-500" checked={selectedMediaIds.has(m.id)} onChange={() => toggleSelect(m.id)} />
                  </div>
                  <div className="absolute top-2 right-2 z-10 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onClick={() => openMediaModal(m)} className="p-1.5 bg-white rounded-sm text-blue-950 hover:bg-gray-100 shadow-sm"><Edit2 className="w-4 h-4" /></button>
                     <button onClick={() => deleteMedia(m.id)} className="p-1.5 bg-red-600 rounded-sm text-white hover:bg-red-700 shadow-sm"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  
                  <div className="aspect-square w-full">
                     {m.type === 'Video' ? (
                        <div className="w-full h-full bg-blue-950 flex items-center justify-center relative">
                           <PlayCircle className="w-12 h-12 text-white/50" />
                           {m.url.includes('youtube.com') || m.url.includes('youtu.be') || m.url.includes('facebook.com') ? (
                              <span className="absolute bottom-2 right-2 text-[10px] font-bold bg-black/50 text-white px-2 py-1 rounded-sm uppercase">Embed</span>
                           ) : (
                              <span className="absolute bottom-2 right-2 text-[10px] font-bold bg-black/50 text-white px-2 py-1 rounded-sm uppercase">MP4</span>
                           )}
                        </div>
                     ) : (
                        <Image src={m.url} alt={m.title} className="w-full h-full object-cover" loading="lazy" />
                     )}
                  </div>
                  <div className="p-2 border-t border-gray-200 bg-white">
                     <p className="text-xs font-bold text-blue-950 truncate">{m.title || 'Untitled'}</p>
                     <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider truncate mt-0.5">
                        {albums.find(a => a.id === m.albumId)?.name || 'Uncategorized'} • {m.visibility}
                     </p>
                  </div>
                </div>
              ))
             }
          </div>
        </div>
      )}

      {activeTab === 'albums' && (
        <div className="space-y-6">
           <div className="flex justify-end">
             <button onClick={() => openAlbumModal()} className="flex items-center bg-blue-950 hover:bg-blue-900 text-amber-500 font-bold py-2 px-4 rounded-sm uppercase tracking-wider transition-colors text-sm">
               <Plus className="h-4 w-4 mr-2" /> New Album
             </button>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {albums.map(a => (
                <div key={a.id} className="bg-white p-6 rounded-sm border border-gray-200 shadow-sm flex flex-col">
                   <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                         <Folder className="w-8 h-8 text-amber-500 mr-3" />
                         <div>
                            <h3 className="text-lg font-bold text-blue-950">{a.name}</h3>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1">{mediaList.filter(m => m.albumId === a.id).length} Items</p>
                         </div>
                      </div>
                      <div className="flex space-x-2">
                         <button onClick={() => openAlbumModal(a)} className="text-gray-400 hover:text-blue-950"><Edit2 className="w-4 h-4" /></button>
                         <button onClick={() => deleteAlbum(a.id)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </div>
                   </div>
                   {a.description && <p className="text-sm text-gray-600">{a.description}</p>}
                </div>
              ))}
           </div>
        </div>
      )}

      {/* Media Modal */}
      {isMediaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
           <div className="bg-white rounded-sm shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                 <h2 className="text-lg font-bold text-blue-950 uppercase tracking-wider">{mediaFormData.id ? 'Edit Media' : 'Upload Media'}</h2>
                 <button onClick={() => setIsMediaModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5"/></button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                 <form id="media-form" onSubmit={handleMediaSubmit} className="space-y-6">
                    {!mediaFormData.id && (
                       <div className="border-2 border-dashed border-gray-300 rounded-sm p-8 text-center bg-gray-50 relative hover:bg-gray-100 transition-colors">
                          <input type="file" multiple ref={fileInputRef} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept={mediaFormData.type === 'Image' ? 'image/*' : 'video/mp4'} onChange={e => setMediaFiles(e.target.files)} />
                          <UploadCloud className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-sm font-bold text-blue-950 uppercase tracking-wider mb-2">Drag & Drop files here or click to browse</p>
                          <p className="text-xs text-gray-500 font-bold">{mediaFiles ? `${mediaFiles.length} file(s) selected` : 'Supports multiple files'}</p>
                       </div>
                    )}

                    <div className="grid grid-cols-2 gap-6">
                       <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Media Type</label>
                          <select className="w-full px-3 py-2 border rounded-sm font-bold" value={mediaFormData.type} onChange={e => setMediaFormData({...mediaFormData, type: e.target.value as any})} disabled={!!mediaFormData.id}>
                             <option value="Image">Image</option>
                             <option value="Video">Video</option>
                          </select>
                       </div>
                       <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Visibility</label>
                          <select className="w-full px-3 py-2 border rounded-sm font-bold" value={mediaFormData.visibility} onChange={e => setMediaFormData({...mediaFormData, visibility: e.target.value as any})}>
                             <option value="Public">Public</option>
                             <option value="Hidden">Hidden</option>
                          </select>
                       </div>
                    </div>
                    
                    {mediaFormData.type === 'Video' && !mediaFiles?.length && (
                       <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Or Embed URL (YouTube/FB)</label>
                          <input type="url" className="w-full px-3 py-2 border rounded-sm font-bold" value={mediaFormData.url || ''} onChange={e => setMediaFormData({...mediaFormData, url: e.target.value})} placeholder="https://youtube.com/..." />
                       </div>
                    )}

                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Title (Optional for bulk)</label>
                       <input type="text" className="w-full px-3 py-2 border rounded-sm font-bold" value={mediaFormData.title || ''} onChange={e => setMediaFormData({...mediaFormData, title: e.target.value})} />
                    </div>

                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</label>
                       <textarea className="w-full px-3 py-2 border rounded-sm font-bold" rows={3} value={mediaFormData.description || ''} onChange={e => setMediaFormData({...mediaFormData, description: e.target.value})}></textarea>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                       <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Album</label>
                          <select className="w-full px-3 py-2 border rounded-sm font-bold" value={mediaFormData.albumId || ''} onChange={e => setMediaFormData({...mediaFormData, albumId: e.target.value})}>
                             <option value="">-- None --</option>
                             {albums.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                          </select>
                       </div>
                       <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Tournament Link</label>
                          <select className="w-full px-3 py-2 border rounded-sm font-bold" value={mediaFormData.tournamentId || ''} onChange={e => setMediaFormData({...mediaFormData, tournamentId: e.target.value})}>
                             <option value="">-- None --</option>
                             {tournaments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                          </select>
                       </div>
                    </div>
                 </form>
              </div>
              <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
                 <button onClick={() => setIsMediaModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-600 bg-white border rounded-sm uppercase tracking-wider hover:bg-gray-100">Cancel</button>
                 <button type="submit" form="media-form" disabled={isUploading} className="px-4 py-2 text-sm font-bold text-blue-950 bg-amber-500 rounded-sm uppercase tracking-wider hover:bg-amber-400 disabled:opacity-50 min-w-[120px]">
                    {isUploading ? (uploadProgress > 0 ? `Uploading ${uploadProgress}%` : 'Saving...') : 'Save Media'}
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Album Modal */}
      {isAlbumModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
           <div className="bg-white rounded-sm shadow-xl w-full max-w-md flex flex-col">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                 <h2 className="text-lg font-bold text-blue-950 uppercase tracking-wider">{albumFormData.id ? 'Edit Album' : 'New Album'}</h2>
                 <button onClick={() => setIsAlbumModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5"/></button>
              </div>
              <div className="p-6">
                 <form id="album-form" onSubmit={handleAlbumSubmit} className="space-y-4">
                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Album Name</label>
                       <input type="text" required className="w-full px-3 py-2 border rounded-sm font-bold" value={albumFormData.name || ''} onChange={e => setAlbumFormData({...albumFormData, name: e.target.value})} placeholder="e.g. Opening Ceremony" />
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</label>
                       <textarea className="w-full px-3 py-2 border rounded-sm font-bold" rows={3} value={albumFormData.description || ''} onChange={e => setAlbumFormData({...albumFormData, description: e.target.value})}></textarea>
                    </div>
                 </form>
              </div>
              <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
                 <button onClick={() => setIsAlbumModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-600 bg-white border rounded-sm uppercase tracking-wider hover:bg-gray-100">Cancel</button>
                 <button type="submit" form="album-form" className="px-4 py-2 text-sm font-bold text-blue-950 bg-amber-500 rounded-sm uppercase tracking-wider hover:bg-amber-400 min-w-[100px]">Save</button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
}
