const fs = require('fs');

let tFile = fs.readFileSync('src/pages/admin/Tournaments.tsx', 'utf8');

tFile = tFile.replace(
  `format: 'League + Knockout', rules: '', registrationFee: '',`,
  `format: 'League + Knockout', rules: '', registrationFee: 0,`
);

tFile = tFile.replace(
  `format: 'League + Knockout', rules: '', registrationFee: '',`,
  `format: 'League + Knockout', rules: '', registrationFee: 0,`
);

tFile = tFile.replace(
  `<input type="text" placeholder="e.g. $500 per team" className="w-full px-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.registrationFee || ''} onChange={e => setFormData({...formData, registrationFee: e.target.value})} />`,
  `<div className="relative"><span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 font-bold">৳</span><input type="number" placeholder="e.g. 5000" className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-950" value={formData.registrationFee || ''} onChange={e => setFormData({...formData, registrationFee: parseInt(e.target.value) || 0})} /></div>`
);

tFile = tFile.replace(
  `placeholder="e.g. 1st: $5000, 2nd: $2000"`,
  `placeholder="e.g. 1st: ৳5000, 2nd: ৳2000"`
);

fs.writeFileSync('src/pages/admin/Tournaments.tsx', tFile);
console.log('Done modifying Tournaments.tsx');
