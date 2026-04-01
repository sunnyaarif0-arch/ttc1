
// Universal Ban Checker Script
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getDatabase, ref, onValue } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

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
const auth = getAuth();
const database = getDatabase();

let banPopupShown = false;

// Function to show ban popup
function showBanPopup() {
  if (banPopupShown) return;
  banPopupShown = true;
  
  const banPopup = document.createElement('div');
  banPopup.id = 'banPopup';
  banPopup.innerHTML = `
    <style>
      @keyframes fadeIn {
        from {opacity: 0; transform: scale(0.95);}
        to {opacity: 1; transform: scale(1);}
      }
      .animate-fadeIn {
        animation: fadeIn 0.3s ease forwards;
      }
    </style>
    <!-- Modal Overlay -->
    <div class="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50">
      <!-- Modal Container -->
      <div class="w-full max-w-sm rounded-xl overflow-hidden shadow-2xl bg-white animate-fadeIn scale-100">
        <!-- Header -->
        <div class="bg-black text-white text-center py-4 font-extrabold text-xl flex items-center justify-center gap-3 relative">
          <span>Account Ban</span>
          <i class="fas fa-ban text-red-600 text-2xl" style="animation: pulse 2s infinite;"></i>
        </div>
        <!-- Body -->
        <div class="px-8 py-10 text-center">
          <p class="font-semibold text-lg leading-snug mb-6">
            Your account is banned due to violating our regulations
          </p>
          <p class="text-sm text-gray-600 mb-8">
            If you believe this is a mistake, please contact our support team for assistance.
          </p>
          <div class="flex justify-center gap-8">
            <button
              class="bg-black text-white font-bold px-8 py-3 rounded-lg shadow-lg hover:bg-gray-800 transition transform hover:-translate-y-0.5 active:translate-y-0"
              type="button"
              onclick="window.banChecker.exitAction()"
            >
              EXIT
            </button>
            <button
              class="bg-blue-500 text-white font-bold px-8 py-3 rounded-lg shadow-lg hover:bg-blue-600 transition transform hover:-translate-y-0.5 active:translate-y-0"
              type="button"
              onclick="window.banChecker.contactAction()"
            >
              CONTACT
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(banPopup);
  
  // Disable all interactions except popup
  document.body.style.pointerEvents = 'none';
  banPopup.style.pointerEvents = 'auto';
  
  // Disable all buttons and inputs
  const allButtons = document.querySelectorAll('button, input[type="submit"], input[type="button"], a');
  allButtons.forEach(button => {
    if (!banPopup.contains(button)) {
      button.style.pointerEvents = 'none';
      button.style.opacity = '0.5';
    }
  });
  
  // Disable all inputs
  const allInputs = document.querySelectorAll('input, textarea, select');
  allInputs.forEach(input => {
    if (!banPopup.contains(input)) {
      input.disabled = true;
      input.style.opacity = '0.5';
    }
  });
}

// Function to hide ban popup
function hideBanPopup() {
  const existingPopup = document.getElementById('banPopup');
  if (existingPopup) {
    existingPopup.remove();
    banPopupShown = false;
    
    // Re-enable all interactions
    document.body.style.pointerEvents = 'auto';
    
    // Re-enable all buttons and inputs
    const allButtons = document.querySelectorAll('button, input[type="submit"], input[type="button"], a');
    allButtons.forEach(button => {
      button.style.pointerEvents = 'auto';
      button.style.opacity = '1';
    });
    
    // Re-enable all inputs
    const allInputs = document.querySelectorAll('input, textarea, select');
    allInputs.forEach(input => {
      input.disabled = false;
      input.style.opacity = '1';
    });
  }
}

// Exit action function
function exitAction() {
  // Sign out the user first, then redirect
  if (auth.currentUser) {
    auth.signOut().then(() => {
      // Clear any local storage or session data
      localStorage.clear();
      sessionStorage.clear();
      // Redirect to login page
      window.location.href = 'index.html';
    }).catch((error) => {
      console.error('Error signing out:', error);
      // Even if signout fails, clear storage and redirect
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = 'index.html';
    });
  } else {
    // If no user is logged in, just clear storage and redirect
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = 'index.html';
  }
}

// Contact action function
function contactAction() {
  // You can implement contact support logic here
  const supportWhatsApp = '+91-9876543210';
  const supportEmail = 'support@example.com';
  
  const contactOptions = `
    Support Team Contact Information:
    
    WhatsApp: ${supportWhatsApp}
    Email: ${supportEmail}
    
    Click OK to copy WhatsApp number or Cancel to copy email.
  `;
  
  if (confirm(contactOptions)) {
    // Copy WhatsApp number
    navigator.clipboard.writeText(supportWhatsApp).then(() => {
      alert('WhatsApp number copied to clipboard!');
    });
  } else {
    // Copy email
    navigator.clipboard.writeText(supportEmail).then(() => {
      alert('Email address copied to clipboard!');
    });
  }
}

// Monitor user authentication and ban status
onAuthStateChanged(auth, (user) => {
  if (user) {
    // Listen for real-time changes in user's ban status
    const userRef = ref(database, 'users/' + user.uid + '/banned');
    onValue(userRef, (snapshot) => {
      const bannedStatus = snapshot.val();
      
      // If banned is true, show popup  
      if (bannedStatus === true) {
        showBanPopup();
      } else if (bannedStatus === false || bannedStatus === null) {
        // If banned is false/null (unbanned), hide popup
        hideBanPopup();
      }
    });
  }
});

// Export functions for use in other scripts
window.banChecker = {
  showBanPopup,
  hideBanPopup,
  exitAction,
  contactAction
};