const fs = require('fs');

let teamsFile = fs.readFileSync('src/pages/admin/Teams.tsx', 'utf8');

teamsFile = teamsFile.replace(
  `import { Plus, Edit2, Trash2, X, Copy, Archive, Search, ArrowUpDown } from 'lucide-react';`,
  `import { Plus, Edit2, Trash2, X, Copy, Archive, Search, ArrowUpDown, CheckCircle, XCircle } from 'lucide-react';`
);

teamsFile = teamsFile.replace(
  `const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Archived'>('All');`,
  `const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Archived' | 'Pending' | 'Approved' | 'Rejected'>('All');`
);

teamsFile = teamsFile.replace(
  `            <option value="Active">Active</option>
            <option value="Archived">Archived</option>`,
  `            <option value="Active">Active</option>
            <option value="Pending">Pending Approval</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Archived">Archived</option>`
);

teamsFile = teamsFile.replace(
  `const handleArchive = async (team: Team) => {
    const newStatus = team.status === 'Archived' ? 'Active' : 'Archived';
    if (window.confirm(\`Are you sure you want to \${newStatus === 'Archived' ? 'archive' : 'unarchive'} this team?\`)) {
      try {
        await setDoc(doc(db, 'teams', team.id), { ...team, status: newStatus }, { merge: true });
        if (userProfile) {
          await logAction(userProfile, \`Changed Team Status: \${team.name} to \${newStatus}\`);
        }
      } catch (error) {
        console.error('Error archiving team:', error);
      }
    }
  };`,
  `const updateTeamStatus = async (team: Team, newStatus: string) => {
    if (window.confirm(\`Are you sure you want to set this team's status to \${newStatus}?\`)) {
      try {
        await setDoc(doc(db, 'teams', team.id), { ...team, status: newStatus }, { merge: true });
        if (userProfile) {
          await logAction(userProfile, \`Changed Team Status: \${team.name} to \${newStatus}\`);
        }
      } catch (error) {
        console.error('Error updating status:', error);
      }
    }
  };

  const handleArchive = async (team: Team) => {
    const newStatus = team.status === 'Archived' ? 'Active' : 'Archived';
    await updateTeamStatus(team, newStatus);
  };`
);

teamsFile = teamsFile.replace(
  `                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={\`px-2 py-1 text-xs font-bold rounded-sm uppercase tracking-wider \${t.status === 'Archived' ? 'bg-gray-200 text-gray-700' : 'bg-green-100 text-green-800'}\`}>
                          {t.status || 'Active'}
                        </span>
                      </td>`,
  `                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={\`px-2 py-1 text-xs font-bold rounded-sm uppercase tracking-wider \${
                          t.status === 'Archived' ? 'bg-gray-200 text-gray-700' : 
                          t.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                          t.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          t.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }\`}>
                          {t.status || 'Active'}
                        </span>
                      </td>`
);

teamsFile = teamsFile.replace(
  `                          <button onClick={() => handleEdit(t)} className="text-amber-500 hover:text-amber-700" title="Edit">
                            <Edit2 className="h-5 w-5" />
                          </button>`,
  `                          {t.status === 'Pending' && (
                            <>
                              <button onClick={() => updateTeamStatus(t, 'Approved')} className="text-green-600 hover:text-green-800" title="Approve">
                                <CheckCircle className="h-5 w-5" />
                              </button>
                              <button onClick={() => updateTeamStatus(t, 'Rejected')} className="text-red-600 hover:text-red-800" title="Reject">
                                <XCircle className="h-5 w-5" />
                              </button>
                            </>
                          )}
                          <button onClick={() => handleEdit(t)} className="text-amber-500 hover:text-amber-700" title="Edit">
                            <Edit2 className="h-5 w-5" />
                          </button>`
);

teamsFile = teamsFile.replace(
  `                    <option value="Active">Active</option>
                    <option value="Archived">Archived</option>`,
  `                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Archived">Archived</option>`
);

fs.writeFileSync('src/pages/admin/Teams.tsx', teamsFile);
console.log('Done modifying Teams.tsx');
