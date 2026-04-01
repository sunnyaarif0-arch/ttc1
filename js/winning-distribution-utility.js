
// Winning Distribution Utility
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, get, update } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';
import { addWalletTransaction } from './wallet-history-manager.js';

const firebaseConfig = {
  apiKey: "AIzaSyDxc7kNgpgW96Ql7ynxo3dfruV6nqvCP_M",
  authDomain: "zry-x-priumium.firebaseapp.com",
  databaseURL: "https://zry-x-priumium-default-rtdb.firebaseio.com",
  projectId: "zry-x-priumium",
  storageBucket: "zry-x-priumium.firebasestorage.app",
  messagingSenderId: "681949456566",
  appId: "1:681949456566:web:c59465d5c0d3d7d4709e17"
};

// Initialize Firebase
let app;
const existingApps = getApps();
if (existingApps.length > 0) {
  app = existingApps[0];
} else {
  app = initializeApp(firebaseConfig);
}
const db = getDatabase(app);

// Distribute winnings to all team members
export async function distributeTeamWinnings(categoryTitle, matchTitle) {
  try {
    console.log('Distributing winnings for:', categoryTitle, matchTitle);
    
    const joinedMembersRef = ref(db, `joinedMembers/${categoryTitle}/${matchTitle}`);
    const membersSnapshot = await get(joinedMembersRef);

    if (!membersSnapshot.exists()) {
      console.log('No members found for match');
      return;
    }

    const members = membersSnapshot.val();
    
    for (const [userId, memberData] of Object.entries(members)) {
      if (!memberData || typeof memberData !== 'object') continue;

      const winningAmount = parseInt(memberData.winning || 0);
      
      if (winningAmount > 0) {
        // Check if already credited
        const creditCheckRef = ref(db, `creditedMatches/${categoryTitle}/${matchTitle}/${userId}`);
        const creditCheckSnapshot = await get(creditCheckRef);

        if (!creditCheckSnapshot.exists()) {
          // Get user data
          const userRef = ref(db, `users/${userId}`);
          const userSnapshot = await get(userRef);

          if (userSnapshot.exists()) {
            const userData = userSnapshot.val();
            const currentWinningBalance = parseFloat(userData.winningBalance || 0);
            const addBalance = parseFloat(userData.addBalance || 0);
            
            // Check if user has team members (playerNames array)
            const playerNames = memberData.playerNames || [memberData.gameName];
            const totalPlayers = playerNames.length;
            const winningPerPlayer = Math.floor(winningAmount / totalPlayers);

            // Update user's balance with total winning
            const newWinningBalance = currentWinningBalance + winningAmount;
            const newTotalBalance = newWinningBalance + addBalance;

            await update(userRef, {
              winningBalance: newWinningBalance,
              totalBalance: newTotalBalance
            });

            // Add wallet transaction for each player
            if (totalPlayers > 1) {
              // Multiple players - show distribution
              await addWalletTransaction(
                userId,
                'winning',
                winningAmount,
                `Winning (${matchTitle}) - Team of ${totalPlayers}`,
                matchTitle
              );
            } else {
              // Single player
              await addWalletTransaction(
                userId,
                'winning',
                winningAmount,
                `Winning (${matchTitle})`,
                matchTitle
              );
            }

            // Mark as credited
            await update(creditCheckRef, {
              credited: true,
              amount: winningAmount,
              playersCount: totalPlayers,
              playerNames: playerNames,
              timestamp: Date.now()
            });

            console.log(`Credited ${winningAmount} to user ${userId} for ${totalPlayers} players`);
          }
        }
      }
    }
  } catch (error) {
    console.error('Error distributing team winnings:', error);
  }
}

// Make function globally available
window.distributeTeamWinnings = distributeTeamWinnings;