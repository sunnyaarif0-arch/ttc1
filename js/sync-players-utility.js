
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, get, set, update } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

const firebaseConfig = {
  apiKey: "AIzaSyDxc7kNgpgW96Ql7ynxo3dfruV6nqvCP_M",
  authDomain: "zry-x-priumium.firebaseapp.com",
  databaseURL: "https://zry-x-priumium-default-rtdb.firebaseio.com",
  projectId: "zry-x-priumium",
  storageBucket: "zry-x-priumium.firebasestorage.app",
  messagingSenderId: "681949456566",
  appId: "1:681949456566:web:c59465d5c0d3d7d4709e17"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase();

/**
 * Synchronize currentPlayers count with actual joinedUsers count for all matches
 */
export async function syncAllMatchPlayers() {
  try {
    const matchesRef = ref(db, 'matches');
    const matchesSnapshot = await get(matchesRef);
    
    if (!matchesSnapshot.exists()) {
      console.log('No matches found');
      return;
    }
    
    const allMatches = matchesSnapshot.val();
    let updatedCount = 0;
    
    for (const categoryTitle in allMatches) {
      const categoryMatches = allMatches[categoryTitle];
      
      for (const matchKey in categoryMatches) {
        const match = categoryMatches[matchKey];
        const matchTitle = match.matchTitle;
        
        // Get actual joined users count
        const joinedUsersRef = ref(db, `matches/${categoryTitle}/${matchKey}/joinedUsers`);
        const joinedUsersSnapshot = await get(joinedUsersRef);
        const actualPlayerCount = joinedUsersSnapshot.exists() ? Object.keys(joinedUsersSnapshot.val()).length : 0;
        
        // Update currentPlayers if it doesn't match
        if (match.currentPlayers !== actualPlayerCount) {
          const matchUpdateRef = ref(db, `matches/${categoryTitle}/${matchKey}/currentPlayers`);
          await set(matchUpdateRef, actualPlayerCount);
          console.log(`Updated ${matchTitle}: ${match.currentPlayers} -> ${actualPlayerCount} players`);
          updatedCount++;
        }
      }
    }
    
    console.log(`Sync complete. Updated ${updatedCount} matches.`);
    return {
      success: true,
      message: `Successfully synchronized ${updatedCount} matches.`
    };
    
  } catch (error) {
    console.error('Error syncing player counts:', error);
    return {
      success: false,
      message: `Error syncing player counts: ${error.message}`
    };
  }
}

/**
 * Synchronize currentPlayers count for a specific match
 */
export async function syncMatchPlayers(categoryTitle, matchTitle) {
  try {
    const matchesRef = ref(db, `matches/${categoryTitle}`);
    const matchesSnapshot = await get(matchesRef);
    
    if (!matchesSnapshot.exists()) {
      throw new Error('Category not found');
    }
    
    const matches = matchesSnapshot.val();
    let matchKey = null;
    
    // Find the match key
    for (const key in matches) {
      if (matches[key].matchTitle === matchTitle) {
        matchKey = key;
        break;
      }
    }
    
    if (!matchKey) {
      throw new Error('Match not found');
    }
    
    // Get actual joined users count
    const joinedUsersRef = ref(db, `matches/${categoryTitle}/${matchKey}/joinedUsers`);
    const joinedUsersSnapshot = await get(joinedUsersRef);
    const actualPlayerCount = joinedUsersSnapshot.exists() ? Object.keys(joinedUsersSnapshot.val()).length : 0;
    
    // Update currentPlayers
    const matchUpdateRef = ref(db, `matches/${categoryTitle}/${matchKey}/currentPlayers`);
    await set(matchUpdateRef, actualPlayerCount);
    
    console.log(`Synced ${matchTitle}: currentPlayers set to ${actualPlayerCount}`);
    return {
      success: true,
      message: `Successfully synchronized ${matchTitle}. Current players: ${actualPlayerCount}`
    };
    
  } catch (error) {
    console.error('Error syncing match players:', error);
    return {
      success: false,
      message: `Error syncing match players: ${error.message}`
    };
  }
}