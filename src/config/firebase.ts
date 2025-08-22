// src/config/firebase.ts
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  signOut,
  Auth,
} from "firebase/auth";

// 🔑 Read Firebase config from environment variables
const firebaseConfig = {
  apiKey: "AIzaSyCt1Q1CjIIuvA4CTxLD8TKPBDefkEFZMkE",
  authDomain: "lost-and-found-app-57d5e.firebaseapp.com",
  projectId: "lost-and-found-app-57d5e",
  storageBucket: "lost-and-found-app-57d5e.firebasestorage.app",
  messagingSenderId: "730303394859",
  appId: "1:730303394859:web:c8cbb93c43a05416aea66e"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Auth and Providers
const auth: Auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

// Set provider parameters
googleProvider.setCustomParameters({ prompt: "select_account" });
githubProvider.setCustomParameters({ prompt: "select_account" });

console.log("✅ Firebase initialized successfully");

// Helper login functions
const loginWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
};

const loginWithGitHub = async () => {
  const result = await signInWithPopup(auth, githubProvider);
  return result.user;
};

// Sign out
const logout = async () => {
  await signOut(auth);
};

export { auth, googleProvider, githubProvider, signInWithPopup, signOut, loginWithGoogle, loginWithGitHub, logout };
