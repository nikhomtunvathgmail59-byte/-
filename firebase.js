import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "ใส่ค่าจริง",
  authDomain: "ใส่ค่าจริง",
  projectId: "fin-sync-test",
  storageBucket: "ใส่ค่าจริง",
  messagingSenderId: "ใส่ค่าจริง",
  appId: "ใส่ค่าจริง"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const roomsCollection = () => collection(db, "rooms");
export const roomRef = (roomId) => doc(db, "rooms", roomId);
export const participantsCollection = (roomId) => collection(db, "rooms", roomId, "participants");
export const participantRef = (roomId, pid) => doc(db, "rooms", roomId, "participants", pid);
export const submissionRef = (roomId, pid) => doc(db, "rooms", roomId, "submissions", pid);

export {
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp
};
