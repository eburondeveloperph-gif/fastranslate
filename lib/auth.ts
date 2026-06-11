
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  collection, 
  addDoc, 
  serverTimestamp, 
  query, 
  where, 
  getDocs, 
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { create } from 'zustand';
import { ConversationTurn } from './state';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// --- AUTH STORE ---
interface UserProfile {
  id: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthState {
  user: UserProfile | null;
  loading: boolean;
  initialized: boolean;
  signOut: () => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  sendPasswordResetEmail: (email: string) => Promise<void>;
  setUser: (user: UserProfile | null) => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: true,
  initialized: false,
  setUser: (user) => set({ user, loading: false, initialized: true }),
  signOut: async () => {
    await firebaseSignOut(auth);
  },
  signInWithPassword: async (email, password) => {
    await signInWithEmailAndPassword(auth, email, password);
  },
  signInWithGoogle: async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  },
  signUp: async (email, password) => {
    await createUserWithEmailAndPassword(auth, email, password);
  },
  sendPasswordResetEmail: async (email) => {
    await firebaseSendPasswordResetEmail(auth, email);
  },
}));

// Set up auth state listener
onAuthStateChanged(auth, async (firebaseUser) => {
  if (firebaseUser) {
    const profile: UserProfile = {
      id: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: firebaseUser.displayName,
      photoURL: firebaseUser.photoURL,
    };
    
    // Sync user to Firestore
    await setDoc(doc(db, 'users', firebaseUser.uid), {
      ...profile,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    
    useAuth.getState().setUser(profile);
  } else {
    useAuth.getState().setUser(null);
  }
});

// --- DATABASE HELPERS ---
export const updateUserSettings = async (userId: string, newSettings: Partial<{ systemPrompt: string; voice: string }>) => {
  try {
    await setDoc(doc(db, 'users', userId), {
      ...newSettings,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    console.error('Error saving settings to Firestore:', error);
  }
};

export const saveTranslationHistory = async (userId: string, data: { sourceText: string, translatedText: string, lang1: string, lang2: string }) => {
  try {
    await addDoc(collection(db, 'users', userId, 'translations'), {
      ...data,
      timestamp: serverTimestamp(),
      userId: userId
    });
  } catch (error) {
    console.error('Error saving translation history to Firestore:', error);
  }
};

export const updateUserConversations = async (userId: string, turns: ConversationTurn[]) => {
  const lastTurn = turns[turns.length - 1];
  if (!lastTurn || !lastTurn.isFinal) return;

  try {
    await addDoc(collection(db, 'users', userId, 'translations'), {
      role: lastTurn.role,
      text: lastTurn.text,
      timestamp: serverTimestamp(),
      userId: userId
    });
  } catch (error) {
    console.error('Error saving turn to Firestore:', error);
  }
};

export const clearUserConversations = async (userId: string) => {
  const translationsRef = collection(db, 'users', userId, 'translations');
  const q = query(translationsRef);
  
  try {
    const snapshot = await getDocs(q);
    const batch = writeBatch(db);
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    await batch.commit();
  } catch (error) {
    console.error('Error clearing history from Firestore:', error);
  }
};
