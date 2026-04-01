
// Service Worker for FCM
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyDxc7kNgpgW96Ql7ynxo3dfruV6nqvCP_M",
  authDomain: "zry-x-priumium.firebaseapp.com",
  databaseURL: "https://zry-x-priumium-default-rtdb.firebaseio.com",
  projectId: "zry-x-priumium",
  storageBucket: "zry-x-priumium.firebasestorage.app",
  messagingSenderId: "681949456566",
  appId: "1:681949456566:web:c59465d5c0d3d7d4709e17"
};
firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Background message handler
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/firebase-logo.png',
    badge: '/firebase-logo.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});