
// Balance Migration Utility - Migrates addBalance to depositBalance
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, get, update, child } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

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

// Migrate all users from addBalance to depositBalance
export async function migrateUserBalances() {
  try {
    const usersRef = ref(db, 'users');
    const snapshot = await get(usersRef);
    
    if (snapshot.exists()) {
      const users = snapshot.val();
      let migratedCount = 0;
      
      for (const userId in users) {
        const userData = users[userId];
        
        // Check if user has addBalance but no depositBalance
        if (userData.addBalance && !userData.depositBalance) {
          const depositBalance = parseFloat(userData.addBalance || 0);
          const winningBalance = parseFloat(userData.winningBalance || 0);
          const totalBalance = depositBalance + winningBalance;
          
          const updates = {
            depositBalance: depositBalance,
            winningBalance: winningBalance,
            totalBalance: totalBalance
          };
          
          // Remove old addBalance field
          updates.addBalance = null;
          
          await update(ref(db, `users/${userId}`), updates);
          migratedCount++;
          
          console.log(`Migrated user ${userId}: depositBalance: ₹${depositBalance}, winningBalance: ₹${winningBalance}, totalBalance: ₹${totalBalance}`);
        }
      }
      
      console.log(`Migration completed. ${migratedCount} users migrated.`);
      return { success: true, migratedCount };
    }
  } catch (error) {
    console.error('Error migrating user balances:', error);
    return { success: false, error: error.message };
  }
}

// Function to ensure user has proper balance structure
export async function ensureUserBalanceStructure(userId) {
  try {
    const userRef = ref(db, `users/${userId}`);
    const snapshot = await get(userRef);
    
    if (snapshot.exists()) {
      const userData = snapshot.val();
      let needsUpdate = false;
      const updates = {};
      
      // Ensure depositBalance exists (migrate from addBalance if needed)
      if (!userData.depositBalance && userData.addBalance) {
        updates.depositBalance = parseFloat(userData.addBalance || 0);
        updates.addBalance = null; // Remove old field
        needsUpdate = true;
      } else if (!userData.depositBalance) {
        updates.depositBalance = 0;
        needsUpdate = true;
      }
      
      // Ensure winningBalance exists
      if (!userData.winningBalance) {
        updates.winningBalance = 0;
        needsUpdate = true;
      }
      
      // Ensure totalDepositBalance exists
      if (!userData.totalDepositBalance) {
        // Initialize with current depositBalance if available (this represents all deposits made so far)
        const currentDepositBalance = updates.depositBalance !== undefined ? updates.depositBalance : parseFloat(userData.depositBalance || 0);
        updates.totalDepositBalance = currentDepositBalance;
        needsUpdate = true;
      }
      
      // Calculate and update totalBalance
      const depositBalance = updates.depositBalance !== undefined ? updates.depositBalance : parseFloat(userData.depositBalance || 0);
      const winningBalance = updates.winningBalance !== undefined ? updates.winningBalance : parseFloat(userData.winningBalance || 0);
      updates.totalBalance = depositBalance + winningBalance;
      needsUpdate = true;
      
      if (needsUpdate) {
        await update(userRef, updates);
        console.log(`Updated balance structure for user ${userId}`);
      }
      
      return true;
    }
  } catch (error) {
    console.error('Error ensuring user balance structure:', error);
    return false;
  }
}

// Make functions globally available
window.migrateUserBalances = migrateUserBalances;
window.ensureUserBalanceStructure = ensureUserBalanceStructure;