// Balance Manager - Manages user balance across all pages
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getDatabase, ref, get, onValue } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

const firebaseConfig = {
  apiKey: "AIzaSyDxc7kNgpgW96Ql7ynxo3dfruV6nqvCP_M",
  authDomain: "zry-x-priumium.firebaseapp.com",
  databaseURL: "https://zry-x-priumium-default-rtdb.firebaseio.com",
  projectId: "zry-x-priumium",
  storageBucket: "zry-x-priumium.firebasestorage.app",
  messagingSenderId: "681949456566",
  appId: "1:681949456566:web:c59465d5c0d3d7d4709e17"
};

// Initialize Firebase only if not already initialized
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}
const auth = getAuth();
const db = getDatabase();

class BalanceManager {
  constructor() {
    this.currentUser = null;
    this.init();
  }

  init() {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        this.currentUser = user;
        this.loadUserBalance();
        this.startBalanceListener();
      }
    });
  }

  async loadUserBalance() {
    if (!this.currentUser) return;

    try {
      const userRef = ref(db, 'users/' + this.currentUser.uid);
      const snapshot = await get(userRef);
      if (snapshot.exists()) {
        const userData = snapshot.val();
        this.updateBalanceDisplay(userData);
      }
    } catch (error) {
      console.error('Error loading user balance:', error);
    }
  }

  startBalanceListener() {
    if (!this.currentUser) return;

    const userRef = ref(db, 'users/' + this.currentUser.uid);
    onValue(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const userData = snapshot.val();
        this.updateBalanceDisplay(userData);
      }
    });
  }

  updateBalanceDisplay(userData) {
    const winningBalance = parseFloat(userData.winningBalance || 0);
    const depositBalance = parseFloat(userData.depositBalance || userData.addBalance || 0);
    const totalBalance = Math.floor(winningBalance + depositBalance);

    // Update all balance elements across the page
    const balanceElements = document.querySelectorAll('.total-balance');
    balanceElements.forEach(el => {
      el.textContent = totalBalance;
    });

    // Update win money elements
    const winMoneyElements = document.querySelectorAll('.win-money');
    winMoneyElements.forEach(el => {
      el.textContent = Math.floor(winningBalance);
    });

    // Update join money/deposit elements
    const joinMoneyElements = document.querySelectorAll('.join-money');
    joinMoneyElements.forEach(el => {
      el.textContent = Math.floor(depositBalance);
    });

    // Update deposit balance elements specifically
    const depositElements = document.querySelectorAll('.deposit-balance');
    depositElements.forEach(el => {
      el.textContent = Math.floor(depositBalance);
    });

    // Update specific balance display elements in pay.html
    const depositBalanceDisplay = document.getElementById('depositBalanceDisplay');
    const winningBalanceDisplay = document.getElementById('winningBalanceDisplay');

    if (depositBalanceDisplay) {
      depositBalanceDisplay.textContent = Math.floor(depositBalance);
    }
    if (winningBalanceDisplay) {
      winningBalanceDisplay.textContent = Math.floor(winningBalance);
    }
  }
}

// Initialize balance manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new BalanceManager();
});

// Also initialize immediately if DOM is already loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new BalanceManager();
  });
} else {
  new BalanceManager();
}

// Export for use in other scripts
window.BalanceManager = BalanceManager;