const fs = require('fs');
let file = fs.readFileSync('src/pages/TournamentDetail.tsx', 'utf8');

file = file.replace(
  `<span className="font-bold text-green-600">{tournament.registrationFee || 'Free'}</span>`,
  `<span className="font-bold text-green-600">{tournament.registrationFee ? \`৳\${tournament.registrationFee.toLocaleString('en-IN')}\` : 'Free'}</span>`
);

fs.writeFileSync('src/pages/TournamentDetail.tsx', file);
console.log('Updated TournamentDetail.tsx');
