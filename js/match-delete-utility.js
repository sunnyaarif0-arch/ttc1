
// Match Delete Utility - Use this in your admin panel
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, remove, get } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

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
 * Delete a match and all its associated joined members data
 * @param {string} categoryTitle - The category title
 * @param {string} matchTitle - The match title to delete
 * @param {string} matchKey - The Firebase key of the match to delete
 */
export async function deleteMatchWithJoinedMembers(categoryTitle, matchTitle, matchKey) {
  try {
    // First, delete all joined members for this match
    const joinedMembersRef = ref(db, `joinedMembers/${categoryTitle}/${matchTitle}`);
    await remove(joinedMembersRef);
    console.log(`Deleted joined members for match: ${matchTitle}`);

    // Then, delete the match itself
    const matchRef = ref(db, `matches/${categoryTitle}/${matchKey}`);
    await remove(matchRef);
    console.log(`Deleted match: ${matchTitle}`);

    return {
      success: true,
      message: `Match "${matchTitle}" and all its joined members data have been successfully deleted.`
    };
  } catch (error) {
    console.error('Error deleting match and joined members:', error);
    return {
      success: false,
      message: `Error deleting match: ${error.message}`
    };
  }
}

/**
 * Delete all joined members data for a specific match (without deleting the match)
 * @param {string} categoryTitle - The category title
 * @param {string} matchTitle - The match title
 */
export async function deleteJoinedMembersOnly(categoryTitle, matchTitle) {
  try {
    const joinedMembersRef = ref(db, `joinedMembers/${categoryTitle}/${matchTitle}`);
    await remove(joinedMembersRef);
    console.log(`Deleted joined members for match: ${matchTitle}`);

    return {
      success: true,
      message: `Joined members data for "${matchTitle}" has been successfully deleted.`
    };
  } catch (error) {
    console.error('Error deleting joined members:', error);
    return {
      success: false,
      message: `Error deleting joined members: ${error.message}`
    };
  }
}

/**
 * Check if a match has joined members before deletion
 * @param {string} categoryTitle - The category title
 * @param {string} matchTitle - The match title
 */
export async function getJoinedMembersCount(categoryTitle, matchTitle) {
  try {
    const joinedMembersRef = ref(db, `joinedMembers/${categoryTitle}/${matchTitle}`);
    const snapshot = await get(joinedMembersRef);
    
    if (snapshot.exists()) {
      const members = snapshot.val();
      return Object.keys(members).length;
    }
    return 0;
  } catch (error) {
    console.error('Error getting joined members count:', error);
    return 0;
  }
}

// Example usage in your admin panel:
/*
// Import the function
import { deleteMatchWithJoinedMembers, getJoinedMembersCount } from './match-delete-utility.js';

// Before deleting, optionally check if there are joined members
const memberCount = await getJoinedMembersCount('categoryTitle', 'matchTitle');
if (memberCount > 0) {
  const confirmDelete = confirm(`This match has ${memberCount} joined members. Are you sure you want to delete it?`);
  if (!confirmDelete) return;
}

// Delete the match with all joined members
const result = await deleteMatchWithJoinedMembers('categoryTitle', 'matchTitle', 'matchKey');
if (result.success) {
  alert(result.message);
} else {
  alert(result.message);
}
*/