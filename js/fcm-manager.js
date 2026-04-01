
// FCM Token Manager
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getMessaging, getToken, onMessage } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging.js';
import { getDatabase, ref, update } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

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

const messaging = getMessaging(app);
const db = getDatabase(app);

class FCMManager {
  constructor() {
    // VAPID Key - Generate this from Firebase Console -> Project Settings -> Cloud Messaging -> Web Push certificates
    this.vapidKey = 'BKqONjG-ZcB_3rZmGCTAUhE_vhEYCCvHr6b_h3q2YjvhQZnGqL8fIpWbwEQ'; // Replace with your actual VAPID key
  }

  // Request notification permission and get FCM token
  async requestPermissionAndGetToken() {
    try {
      // Request notification permission
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        console.log('Notification permission granted.');
        
        // Get FCM token
        const token = await getToken(messaging, {
          vapidKey: this.vapidKey
        });
        
        if (token) {
          console.log('FCM Token:', token);
          return token;
        } else {
          console.log('No registration token available.');
          return null;
        }
      } else {
        console.log('Unable to get permission to notify.');
        return null;
      }
    } catch (error) {
      console.error('An error occurred while retrieving token:', error);
      return null;
    }
  }

  // Save FCM token to user's Firebase profile
  async saveFCMTokenToUser(userId, token) {
    try {
      const userRef = ref(db, `users/${userId}`);
      await update(userRef, {
        fcmToken: token,
        tokenUpdatedAt: Date.now()
      });
      console.log('FCM token saved to user profile');
      return true;
    } catch (error) {
      console.error('Error saving FCM token:', error);
      return false;
    }
  }

  // Listen for foreground messages
  setupForegroundMessageListener() {
    onMessage(messaging, (payload) => {
      console.log('Message received in foreground:', payload);
      
      // Show notification in foreground
      if (payload.notification) {
        this.showNotification(payload.notification.title, payload.notification.body);
      }
    });
  }

  // Show browser notification
  showNotification(title, body) {
    if (Notification.permission === 'granted') {
      new Notification(title, {
        body: body,
        icon: '/firebase-logo.png',
        badge: '/firebase-logo.png'
      });
    }
  }

  // Initialize FCM for a user
  async initializeFCMForUser(userId) {
    try {
      // Setup foreground message listener
      this.setupForegroundMessageListener();
      
      // Get FCM token
      const token = await this.requestPermissionAndGetToken();
      
      if (token && userId) {
        // Save token to user profile
        await this.saveFCMTokenToUser(userId, token);
        return token;
      }
      
      return null;
    } catch (error) {
      console.error('Error initializing FCM:', error);
      return null;
    }
  }
}

// Export for use in other scripts
window.FCMManager = FCMManager;
export default FCMManager;