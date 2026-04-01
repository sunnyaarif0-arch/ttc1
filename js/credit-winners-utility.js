
// Utility to credit winners when match status changes to result
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, get, update, set } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

const firebaseConfig = {
  apiKey: "AIzaSyA8VkFOEIFqOKLLndkuIfqzrTJ9Lkou0_M",
  authDomain: "botz-esports.firebaseapp.com",
  databaseURL: "https://botz-esports-default-rtdb.firebaseio.com",
  projectId: "botz-esports",
  storageBucket: "botz-esports.firebasestorage.app",
  messagingSenderId: "973024180027",
  appId: "1:973024180027:web:80acc40a4d30d7f768291e",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase();

// Function to credit all winners for a specific match
export async function creditWinnersForMatch(categoryTitle, matchTitle) {
  try {
    console.log(`Crediting winners for match: ${matchTitle} in category: ${categoryTitle}`);
    
    // Get joined members data for this match
    const joinedMembersRef = ref(db, `joinedMembers/${categoryTitle}/${matchTitle}`);
    const membersSnapshot = await get(joinedMembersRef);
    
    if (!membersSnapshot.exists()) {
      console.log('No members found for this match');
      return { success: false, message: 'No members found' };
    }
    
    const members = membersSnapshot.val();
    let creditedCount = 0;
    let totalAmountCredited = 0;
    
    for (const [userId, memberData] of Object.entries(members)) {
      const winningAmount = parseInt(memberData.winning || 0);
      
      if (winningAmount > 0) {
        // Check if this user has already been credited for this match
        const creditCheckRef = ref(db, `creditedMatches/${categoryTitle}/${matchTitle}/${userId}`);
        const creditCheckSnapshot = await get(creditCheckRef);
        
        if (!creditCheckSnapshot.exists()) {
          // Get current user data
          const userRef = ref(db, `users/${userId}`);
          const userSnapshot = await get(userRef);
          
          if (userSnapshot.exists()) {
            const userData = userSnapshot.val();
            const currentWinningBalance = parseFloat(userData.winningBalance || 0);
            const addBalance = parseFloat(userData.addBalance || 0);
            
            // Add winning amount to winningBalance
            const newWinningBalance = currentWinningBalance + winningAmount;
            const newTotalBalance = newWinningBalance + addBalance;
            
            // Update user's balance in database
            await update(userRef, {
              winningBalance: newWinningBalance,
              totalBalance: newTotalBalance
            });
            
            // Mark this user as credited for this match
            await set(creditCheckRef, {
              credited: true,
              amount: winningAmount,
              timestamp: Date.now(),
              playerName: memberData.gameName || memberData.username || 'Unknown'
            });
            
            creditedCount++;
            totalAmountCredited += winningAmount;
            console.log(`Credited ${memberData.gameName || memberData.username}: ₹${winningAmount}`);
          }
        } else {
          console.log(`User ${memberData.gameName || memberData.username} already credited`);
        }
      }
    }
    
    return {
      success: true,
      creditedCount,
      totalAmountCredited,
      message: `Successfully credited ₹${totalAmountCredited} to ${creditedCount} winners`
    };
    
  } catch (error) {
    console.error('Error crediting winners:', error);
    return { success: false, message: error.message };
  }
}

// Function to credit winners for all result matches in a category
export async function creditAllResultMatches(categoryTitle) {
  try {
    const matchesRef = ref(db, `matches/${categoryTitle}`);
    const matchesSnapshot = await get(matchesRef);
    
    if (!matchesSnapshot.exists()) {
      return { success: false, message: 'No matches found in category' };
    }
    
    const matches = matchesSnapshot.val();
    let totalCredited = 0;
    let totalAmount = 0;
    
    for (const match of Object.values(matches)) {
      if (match.status && match.status.toLowerCase() === 'result') {
        const result = await creditWinnersForMatch(categoryTitle, match.matchTitle);
        if (result.success) {
          totalCredited += result.creditedCount;
          totalAmount += result.totalAmountCredited;
        }
      }
    }
    
    return {
      success: true,
      totalCredited,
      totalAmount,
      message: `Credited ₹${totalAmount} to ${totalCredited} winners across all result matches`
    };
    
  } catch (error) {
    console.error('Error crediting all result matches:', error);
    return { success: false, message: error.message };
  }
}

// Make functions available globally for console usage
window.creditWinnersForMatch = creditWinnersForMatch;
window.creditAllResultMatches = creditAllResultMatches;