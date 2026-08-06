import { Fixture } from '../types';
import { db } from '../lib/firebase';
import { doc, writeBatch, collection, getDoc } from 'firebase/firestore';

export async function generateKnockoutBracket(tournamentId: string, teamIds: string[], startDate: string) {
  let rounds = 1;
  const numTeams = teamIds.length;
  if (numTeams > 16) { rounds = 5; } // up to 32
  else if (numTeams > 8) { rounds = 4; }
  else if (numTeams > 4) { rounds = 3; }
  else if (numTeams > 2) { rounds = 2; }
  
  const batch = writeBatch(db);
  const fixtureRef = collection(db, 'fixtures');
  
  const createdFixtures: Fixture[][] = [];
  
  let currentRoundMatches = Math.pow(2, rounds - 1);
  for (let r = 0; r < rounds; r++) {
    const roundFixtures: Fixture[] = [];
    for (let m = 0; m < currentRoundMatches; m++) {
      roundFixtures.push({
        id: doc(fixtureRef).id,
        tournamentId,
        stage: r === rounds - 1 ? 'Final' : r === rounds - 2 ? 'Semi Finals' : r === rounds - 3 ? 'Quarter Finals' : 'Round of 16',
        matchNumber: m + 1,
        homeTeamId: '',
        awayTeamId: '',
        date: startDate,
        status: 'Upcoming',
        published: true,
        nextMatchId: ''
      } as Fixture);
    }
    createdFixtures.push(roundFixtures);
    currentRoundMatches = currentRoundMatches / 2;
  }
  
  let teamIndex = 0;
  for (let r = 0; r < rounds; r++) {
    const rFixtures = createdFixtures[r];
    const nextRFixtures = createdFixtures[r + 1];
    
    for (let m = 0; m < rFixtures.length; m++) {
      const match = rFixtures[m];
      
      if (r === 0) {
        match.homeTeamId = teamIds[teamIndex] || '';
        match.awayTeamId = teamIds[teamIndex + 1] || '';
        teamIndex += 2;
      }
      
      if (nextRFixtures) {
        const nextMatchIndex = Math.floor(m / 2);
        match.nextMatchId = nextRFixtures[nextMatchIndex].id;
      }
      
      batch.set(doc(db, 'fixtures', match.id), match);
    }
  }
  
  await batch.commit();
}

export async function processKnockoutWinner(fixture: Fixture, winnerId: string) {
   if (!fixture.nextMatchId || !winnerId) return;
   
   const nextMatchRef = doc(db, 'fixtures', fixture.nextMatchId);
   const snap = await getDoc(nextMatchRef);
   if (snap.exists()) {
       const nextMatch = snap.data() as Fixture;
       const updateData: any = {};
       if (!nextMatch.homeTeamId || nextMatch.homeTeamId === winnerId) {
          updateData.homeTeamId = winnerId;
       } else if (!nextMatch.awayTeamId || nextMatch.awayTeamId === winnerId) {
          updateData.awayTeamId = winnerId;
       }
       
       if (Object.keys(updateData).length > 0) {
          const batch = writeBatch(db);
          batch.update(nextMatchRef, updateData);
          await batch.commit();
       }
   }
}
