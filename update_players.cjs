const fs = require('fs');

let playersFile = fs.readFileSync('src/pages/admin/Players.tsx', 'utf8');

playersFile = playersFile.replace(
  `import { Plus, Edit2, Trash2, X, Archive, Search, Filter } from 'lucide-react';`,
  `import { Plus, Edit2, Trash2, X, Archive, Search, Filter, CheckCircle, XCircle } from 'lucide-react';`
);

playersFile = playersFile.replace(
  `const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Archived'>('All');`,
  `const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Archived' | 'Pending' | 'Approved' | 'Rejected'>('All');`
);

playersFile = playersFile.replace(
  `            <option value="Active">Active</option>
            <option value="Archived">Archived</option>`,
  `            <option value="Active">Active</option>
            <option value="Pending">Pending Approval</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Archived">Archived</option>`
);

playersFile = playersFile.replace(
  `const handleArchive = async (player: Player) => {
    const newStatus = player.status === 'Archived' ? 'Active' : 'Archived';
    if (window.confirm(\`Are you sure you want to \${newStatus === 'Archived' ? 'archive' : 'unarchive'} this player?\`)) {
      try {
        await setDoc(doc(db, 'players', player.id), { ...player, status: newStatus }, { merge: true });
        if (userProfile) {
          await logAction(userProfile, \`Changed Player Status: \${player.name} to \${newStatus}\`);
        }
      } catch (error) {
        console.error('Error archiving player:', error);
      }
    }
  };`,
  `const updatePlayerStatus = async (player: Player, newStatus: string) => {
    if (window.confirm(\`Are you sure you want to set this player's status to \${newStatus}?\`)) {
      try {
        await setDoc(doc(db, 'players', player.id), { ...player, status: newStatus }, { merge: true });
        if (userProfile) {
          await logAction(userProfile, \`Changed Player Status: \${player.name} to \${newStatus}\`);
        }
      } catch (error) {
        console.error('Error updating status:', error);
      }
    }
  };

  const handleArchive = async (player: Player) => {
    const newStatus = player.status === 'Archived' ? 'Active' : 'Archived';
    await updatePlayerStatus(player, newStatus);
  };`
);

playersFile = playersFile.replace(
  `                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={\`px-2 py-1 text-xs font-bold rounded-sm uppercase tracking-wider \${p.status === 'Archived' ? 'bg-gray-200 text-gray-700' : 'bg-green-100 text-green-800'}\`}>
                          {p.status || 'Active'}
                        </span>
                      </td>`,
  `                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={\`px-2 py-1 text-xs font-bold rounded-sm uppercase tracking-wider \${
                          p.status === 'Archived' ? 'bg-gray-200 text-gray-700' : 
                          p.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                          p.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          p.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }\`}>
                          {p.status || 'Active'}
                        </span>
                      </td>`
);

playersFile = playersFile.replace(
  `                          <button onClick={() => handleEdit(p)} className="text-amber-500 hover:text-amber-700" title="Edit">
                            <Edit2 className="h-5 w-5" />
                          </button>`,
  `                          {p.status === 'Pending' && (
                            <>
                              <button onClick={() => updatePlayerStatus(p, 'Approved')} className="text-green-600 hover:text-green-800" title="Approve">
                                <CheckCircle className="h-5 w-5" />
                              </button>
                              <button onClick={() => updatePlayerStatus(p, 'Rejected')} className="text-red-600 hover:text-red-800" title="Reject">
                                <XCircle className="h-5 w-5" />
                              </button>
                            </>
                          )}
                          <button onClick={() => handleEdit(p)} className="text-amber-500 hover:text-amber-700" title="Edit">
                            <Edit2 className="h-5 w-5" />
                          </button>`
);

playersFile = playersFile.replace(
  `                    <option value="Active">Active</option>
                    <option value="Archived">Archived</option>`,
  `                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Archived">Archived</option>`
);

fs.writeFileSync('src/pages/admin/Players.tsx', playersFile);
console.log('Done modifying Players.tsx');
