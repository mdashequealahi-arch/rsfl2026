import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Registration } from '../../types';
import { CheckCircle, Clock, XCircle, Search, Edit, CreditCard, DollarSign } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function CashPayments() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Edit modal state
  const [editingReg, setEditingReg] = useState<Registration | null>(null);
  const [notes, setNotes] = useState('');
  
  const { userProfile } = useAuth();
  const isAdmin = userProfile?.role === 'admin';

  useEffect(() => {
    const q = query(collection(db, 'registrations'), orderBy('dateRegistered', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const regs: Registration[] = [];
      snapshot.forEach((doc) => {
        regs.push({ id: doc.id, ...doc.data() } as Registration);
      });
      setRegistrations(regs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleUpdateStatus = async (id: string, field: 'paymentStatus' | 'registrationStatus', value: string) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'registrations', id), {
        [field]: value
      });
    } catch (error) {
      console.error("Error updating document:", error);
      alert("Failed to update status.");
    }
  };

  const handleSaveNotes = async () => {
    if (!editingReg || !isAdmin) return;
    try {
      await updateDoc(doc(db, 'registrations', editingReg.id), {
        notes: notes
      });
      setEditingReg(null);
    } catch (error) {
      console.error("Error saving notes:", error);
      alert("Failed to save notes.");
    }
  };
  
  const handleDelete = async (id: string) => {
      if(!isAdmin) return;
      if(window.confirm("Are you sure you want to delete this registration? This action cannot be undone.")) {
          try {
              await deleteDoc(doc(db, 'registrations', id));
          } catch(error) {
              console.error("Error deleting registration", error);
              alert("Failed to delete.");
          }
      }
  }

  const filteredRegistrations = registrations.filter(reg => 
    reg.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    reg.teamName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    reg.tournamentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Stats
  const totalCashCollected = registrations
    .filter(r => r.paymentStatus === 'Paid')
    .reduce((sum, r) => sum + (Number(r.registrationFee) || 0), 0);
    
  const pendingCashPayments = registrations.filter(r => r.paymentStatus === 'Unpaid').length;
  const approvedRegistrations = registrations.filter(r => r.registrationStatus === 'Approved').length;
  const rejectedRegistrations = registrations.filter(r => r.registrationStatus === 'Rejected').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-blue-950 uppercase tracking-wider">Cash Payments & Registrations</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-sm shadow-sm border-t-4 border-green-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Total Collected</p>
              <h3 className="text-2xl font-black text-blue-950">৳{totalCashCollected.toLocaleString('en-IN')}</h3>
            </div>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-sm shadow-sm border-t-4 border-amber-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Pending Payments</p>
              <h3 className="text-2xl font-black text-blue-950">{pendingCashPayments}</h3>
            </div>
            <Clock className="w-8 h-8 text-amber-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-sm shadow-sm border-t-4 border-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Approved Reg.</p>
              <h3 className="text-2xl font-black text-blue-950">{approvedRegistrations}</h3>
            </div>
            <CheckCircle className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm shadow-sm border-t-4 border-red-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Rejected Reg.</p>
              <h3 className="text-2xl font-black text-blue-950">{rejectedRegistrations}</h3>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-sm shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by participant, team, or tournament..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-sm focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                <th className="p-4 font-bold">Participant / Team</th>
                <th className="p-4 font-bold">Tournament</th>
                <th className="p-4 font-bold">Fee (BDT)</th>
                <th className="p-4 font-bold">Payment</th>
                <th className="p-4 font-bold">Registration</th>
                <th className="p-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500 font-bold uppercase tracking-widest">
                    Loading...
                  </td>
                </tr>
              ) : filteredRegistrations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500 font-bold uppercase tracking-widest">
                    No registrations found.
                  </td>
                </tr>
              ) : (
                filteredRegistrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-blue-950">{reg.participantName}</div>
                      <div className="text-sm text-gray-500">{reg.teamName}</div>
                      <div className="text-xs text-gray-400 mt-1">{new Date(reg.dateRegistered).toLocaleDateString()}</div>
                    </td>
                    <td className="p-4">
                      <span className="font-medium text-gray-800">{reg.tournamentName}</span>
                    </td>
                    <td className="p-4">
                      <span className="font-black text-green-600">৳{reg.registrationFee.toLocaleString('en-IN')}</span>
                      <div className="text-xs text-gray-400">{reg.paymentMethod}</div>
                    </td>
                    <td className="p-4">
                      {isAdmin ? (
                        <select
                          value={reg.paymentStatus}
                          onChange={(e) => handleUpdateStatus(reg.id, 'paymentStatus', e.target.value)}
                          className={`text-xs font-bold uppercase tracking-wider rounded-sm px-2 py-1 border-0 focus:ring-2 ${
                            reg.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800 focus:ring-green-500' : 'bg-red-100 text-red-800 focus:ring-red-500'
                          }`}
                        >
                          <option value="Unpaid">Unpaid</option>
                          <option value="Paid">Paid</option>
                        </select>
                      ) : (
                         <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider
                          ${reg.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {reg.paymentStatus}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      {isAdmin ? (
                         <select
                          value={reg.registrationStatus}
                          onChange={(e) => handleUpdateStatus(reg.id, 'registrationStatus', e.target.value)}
                          className={`text-xs font-bold uppercase tracking-wider rounded-sm px-2 py-1 border-0 focus:ring-2 ${
                            reg.registrationStatus === 'Approved' ? 'bg-green-100 text-green-800 focus:ring-green-500' : 
                            reg.registrationStatus === 'Rejected' ? 'bg-red-100 text-red-800 focus:ring-red-500' : 
                            'bg-yellow-100 text-yellow-800 focus:ring-yellow-500'
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      ) : (
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider
                          ${reg.registrationStatus === 'Approved' ? 'bg-green-100 text-green-800' : 
                            reg.registrationStatus === 'Rejected' ? 'bg-red-100 text-red-800' : 
                            'bg-yellow-100 text-yellow-800'}`}>
                          {reg.registrationStatus}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {isAdmin && (
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => {
                              setEditingReg(reg);
                              setNotes(reg.notes || '');
                            }}
                            className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                            title="Add/Edit Notes"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                           <button
                            onClick={() => handleDelete(reg.id)}
                            className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                            title="Delete"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      {reg.notes && !isAdmin && (
                          <div className="text-xs text-gray-500 truncate max-w-[100px]" title={reg.notes}>Note added</div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes Modal */}
      {editingReg && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-sm shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-black text-blue-950 uppercase tracking-wider mb-4">
              Notes for {editingReg.teamName}
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-32 p-3 border border-gray-300 rounded-sm mb-4 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
              placeholder="Add admin notes here..."
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setEditingReg(null)}
                className="px-4 py-2 text-gray-600 font-bold uppercase tracking-wider hover:bg-gray-100 rounded-sm transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNotes}
                className="px-4 py-2 bg-blue-950 text-white font-bold uppercase tracking-wider rounded-sm hover:bg-blue-900 transition-colors"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
