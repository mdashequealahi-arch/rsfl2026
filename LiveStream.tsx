import { useAuth } from '../../contexts/AuthContext';
import { logAction } from '../../lib/audit';
import { useState, useEffect } from 'react';
import { Save, Radio, Eye, Trash2 } from 'lucide-react';
import { db } from '../../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function AdminLiveStream() {
  const { userProfile, hasPermission } = useAuth();
  const [facebookLiveEmbedCode, setFacebookLiveEmbedCode] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    const fetchStream = async () => {
      try {
        const docRef = doc(db, 'settings', 'website');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setFacebookLiveEmbedCode(docSnap.data().facebookLiveEmbedCode || '');
        }
      } catch (error) {
        console.error('Error fetching stream:', error);

      } finally {
        setIsLoading(false);
      }
    };
    fetchStream();
  }, []);

  const handleSave = async (e?: import('react').FormEvent) => {
    if (e) e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'website'), {
        facebookLiveEmbedCode
      }, { merge: true });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error('Error saving stream:', error);

      alert('Failed to save settings.');
    }
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the embed code? This will take the stream offline.')) {
      setFacebookLiveEmbedCode('');
    }
  };

  if (!hasPermission('live')) return <div className="p-8 text-red-500 font-bold">Access Denied</div>;
  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">Live Stream Settings</h1>
      </div>

      <div className="bg-white shadow-xl rounded-sm border-t-4 border-amber-500 overflow-hidden">
        <div className="p-6 md:p-8">
          <div className="flex items-center mb-6 text-blue-950">
            <div className="bg-blue-100 p-3 rounded-full mr-4">
              <Radio className="h-6 w-6 text-blue-700" />
            </div>
            <div>
              <h2 className="text-xl font-bold uppercase tracking-wider">Broadcast Embed Code</h2>
              <p className="text-gray-500 text-sm">Update the Facebook Live embed code for the website.</p>
            </div>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-gray-500">Loading settings...</div>
          ) : (
            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Facebook Live Embed Code
                </label>
                <textarea
                  rows={6}
                  value={facebookLiveEmbedCode}
                  onChange={(e) => setFacebookLiveEmbedCode(e.target.value)}
                  placeholder='<iframe src="https://www.facebook.com/plugins/video.php?href=..." ...></iframe>'
                  className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-950 font-mono text-sm"
                />
                <p className="mt-2 text-sm text-gray-500">
                  Paste the complete HTML embed code. Leave empty to display the "Stream Offline" message.
                </p>
              </div>

              {showPreview && facebookLiveEmbedCode && (
                <div className="mt-6 border border-gray-200 rounded-sm p-4 bg-gray-50">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-4 border-b border-gray-200 pb-2">Preview</h3>
                  <div className="aspect-video w-full max-w-3xl mx-auto flex items-center justify-center bg-black overflow-hidden relative">
                    <div 
                      className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-none flex items-center justify-center"
                      dangerouslySetInnerHTML={{ __html: facebookLiveEmbedCode }}
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex-1">
                  {isSaved && (
                    <span className="text-green-600 font-bold text-sm uppercase tracking-wider bg-green-50 px-3 py-1 rounded-sm border border-green-200">
                      Successfully Saved!
                    </span>
                  )}
                </div>
                <div className="flex space-x-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="flex-1 sm:flex-none flex items-center justify-center bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold py-3 px-4 rounded-sm uppercase tracking-wider transition-colors"
                  >
                    <Trash2 className="h-5 w-5 sm:mr-2" />
                    <span className="hidden sm:inline">Clear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPreview(!showPreview)}
                    className="flex-1 sm:flex-none flex items-center justify-center bg-gray-100 border border-gray-300 hover:bg-gray-200 text-blue-950 font-bold py-3 px-4 rounded-sm uppercase tracking-wider transition-colors"
                  >
                    <Eye className="h-5 w-5 sm:mr-2" />
                    <span className="hidden sm:inline">Preview</span>
                  </button>
                  <button
                    type="submit"
                    className="flex-1 sm:flex-none flex items-center justify-center bg-blue-950 hover:bg-blue-900 text-white font-bold py-3 px-6 rounded-sm uppercase tracking-wider transition-colors"
                  >
                    <Save className="h-5 w-5 sm:mr-2" />
                    <span className="hidden sm:inline">Save</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
