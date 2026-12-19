import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isRealFirebaseApiKey } from '../lib/firebase';
import { AdminUser, Language, UserProfile } from '../types';
import { cmsService, initialSeedSubscribers } from '../services/cmsService';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  adminUser: AdminUser | null;
  isAdmin: boolean;
  isClient: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<UserProfile>;
  registerSubscriber: (name: string, email: string, pass: string, phone?: string, company?: string) => Promise<UserProfile>;
  registerAdmin: (email: string, pass: string, name: string) => Promise<void>;
  updateUserProfileData: (data: Partial<UserProfile>) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_SESSION_KEY = 'mg_admin_session_v1';
const CLIENT_SESSION_KEY = 'mg_client_session_v1';
const LOCAL_CREDENTIALS_KEY = 'mg_cms_local_credentials';
const AUTHORIZED_ADMIN_EMAIL = 'mohamed.elhon@gmail.com';
const AUTHORIZED_ADMIN_PASS = 'm123456';

interface StoredCredential {
  email: string;
  pass: string;
  uid: string;
  name: string;
}

const getStoredCredentials = (): StoredCredential[] => {
  try {
    const raw = localStorage.getItem(LOCAL_CREDENTIALS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveStoredCredential = (cred: StoredCredential) => {
  try {
    const list = getStoredCredentials().filter((c) => c.email.toLowerCase() !== cred.email.toLowerCase());
    list.push(cred);
    localStorage.setItem(LOCAL_CREDENTIALS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode; language?: Language }> = ({
  children,
  language = 'ar',
}) => {
  const currentLang: Language = language === 'en' ? 'en' : 'ar';
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(CLIENT_SESSION_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem(ADMIN_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL && parsed?.role === 'admin' && parsed?.active === true) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const saveClientSession = (profile: UserProfile) => {
    setUserProfile(profile);
    try {
      localStorage.setItem(CLIENT_SESSION_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  };

  const clearClientSession = () => {
    setUserProfile(null);
    try {
      localStorage.removeItem(CLIENT_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const saveAdminSession = (admin: AdminUser) => {
    setAdminUser(admin);
    try {
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(admin));
    } catch {
      // ignore
    }
  };

  const clearAdminSession = () => {
    setAdminUser(null);
    try {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const getFriendlyErrorMessage = (errCode: string, lang: Language): string => {
    const isAr = lang === 'ar';
    switch (errCode) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return isAr
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
          : 'Invalid email or password.';
      case 'auth/invalid-email':
        return isAr ? 'صيغة البريد الإلكتروني غير صحيحة.' : 'Invalid email address.';
      case 'auth/user-disabled':
        return isAr ? 'تم تعطيل هذا الحساب.' : 'This account has been disabled.';
      case 'auth/too-many-requests':
        return isAr
          ? 'محاولات دخول كثيرة خاطئة، يرجى المحاولة بعد قليل.'
          : 'Too many attempts. Please try again later.';
      case 'auth/network-request-failed':
        return isAr ? 'خطأ في الاتصال بالشبكة.' : 'Network connection error.';
      case 'auth/email-already-in-use':
        return isAr
          ? 'هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.'
          : 'This email is already registered. Please sign in.';
      case 'auth/weak-password':
        return isAr
          ? 'كلمة المرور يجب أن تكون 6 أحرف أو أكثر.'
          : 'Password should be at least 6 characters.';
      case 'auth/popup-closed-by-user':
        return isAr ? 'تم إغلاق نافذة تسجيل الدخول بجوجل.' : 'Google sign-in popup was closed.';
      default:
        return isAr ? 'حدث خطأ في عملية تسجيل الدخول، يرجى التحقق وإعادة المحاولة.' : 'Authentication error. Please try again.';
    }
  };

  const syncUserProfile = async (firebaseUser: User) => {
    try {
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userSnap = await getDoc(userDocRef);

      const isOwnerEmail =
        firebaseUser.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL;

      if (userSnap.exists()) {
        const data = userSnap.data() as UserProfile;
        saveClientSession(data);
        if (data.role === 'admin' && data.status === 'active') {
          saveAdminSession({
            uid: data.uid,
            email: data.email,
            name: data.name,
            role: 'admin',
            active: true,
            createdAt: data.createdAt,
          });
        }
      } else {
        const newProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          name: firebaseUser.displayName || (isOwnerEmail ? 'Mohamed Gomaa' : (firebaseUser.email?.split('@')[0] || 'مشترك')),
          photoURL: firebaseUser.photoURL || undefined,
          role: isOwnerEmail ? 'admin' : 'subscriber',
          status: 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await setDoc(userDocRef, newProfile).catch(() => {});
        saveClientSession(newProfile);

        if (isOwnerEmail) {
          saveAdminSession({
            uid: newProfile.uid,
            email: newProfile.email,
            name: newProfile.name,
            role: 'admin',
            active: true,
            createdAt: newProfile.createdAt,
          });
        }
      }
    } catch (err) {
      console.warn('Error syncing profile data:', err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await syncUserProfile(currentUser);
      } else {
        // Keep offline client / admin session if present in localStorage
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

const CREDENTIALS_KEY = 'mg_cms_auth_credentials';

function saveLocalCredentials(email: string, pass: string) {
  try {
    const existing = JSON.parse(localStorage.getItem(CREDENTIALS_KEY) || '{}');
    existing[email.toLowerCase()] = pass;
    localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(existing));
  } catch {
    // ignore
  }
}

function verifyLocalCredentials(email: string, pass: string): boolean {
  try {
    const existing = JSON.parse(localStorage.getItem(CREDENTIALS_KEY) || '{}');
    const storedPass = existing[email.toLowerCase()];
    if (!storedPass) return true; // If no password saved yet in demo mode, allow access
    return storedPass === pass;
  } catch {
    return true;
  }
}

function findLocalSubscriber(email: string): UserProfile | null {
  try {
    const savedSubscribers = localStorage.getItem('mg_cms_subscribers_data');
    if (savedSubscribers) {
      const list: UserProfile[] = JSON.parse(savedSubscribers);
      const found = list.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (found) return found;
    }
  } catch {
    // ignore
  }
  return null;
}

  const login = async (email: string, pass: string) => {
    setAuthError(null);
    const cleanEmail = email.trim().toLowerCase();

    // Verify authorized admin credentials shortcut
    if (cleanEmail === AUTHORIZED_ADMIN_EMAIL && pass === AUTHORIZED_ADMIN_PASS) {
      const adminData: AdminUser = {
        uid: 'admin-mohamed-gomaa',
        email: AUTHORIZED_ADMIN_EMAIL,
        name: 'Mohamed Gomaa',
        role: 'admin',
        active: true,
        createdAt: new Date().toISOString(),
      };
      const adminProfile: UserProfile = {
        uid: 'admin-mohamed-gomaa',
        email: AUTHORIZED_ADMIN_EMAIL,
        name: 'Mohamed Gomaa',
        role: 'admin',
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      saveAdminSession(adminData);
      saveClientSession(adminProfile);

      if (isRealFirebaseApiKey) {
        signInWithEmailAndPassword(auth, cleanEmail, pass).catch(() => {});
      }
      return;
    }

    // Try Firebase Authentication if a real API key is configured
    if (isRealFirebaseApiKey) {
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
        await syncUserProfile(cred.user);
        return;
      } catch (err: any) {
        // If credentials failed on Firebase Auth, check local database before throwing error
        const localUser = findLocalSubscriber(cleanEmail);
        if (localUser && verifyLocalCredentials(cleanEmail, pass)) {
          saveClientSession(localUser);
          if (localUser.role === 'admin') {
            saveAdminSession({
              uid: localUser.uid,
              email: localUser.email,
              name: localUser.name,
              role: 'admin',
              active: true,
              createdAt: localUser.createdAt,
            });
          }
          return;
        }

        if (err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential' || err?.code === 'auth/user-not-found') {
          const msg = getFriendlyErrorMessage(err.code, currentLang);
          setAuthError(msg);
          throw new Error(msg);
        }
        console.warn('Firebase sign-in error, trying local fallback:', err);
      }
    }

    // Local / Offline subscriber login fallback
    const localUser = findLocalSubscriber(cleanEmail);
    if (localUser) {
      if (!verifyLocalCredentials(cleanEmail, pass)) {
        const msg = getFriendlyErrorMessage('auth/wrong-password', currentLang);
        setAuthError(msg);
        throw new Error(msg);
      }
      saveClientSession(localUser);
      if (localUser.role === 'admin') {
        saveAdminSession({
          uid: localUser.uid,
          email: localUser.email,
          name: localUser.name,
          role: 'admin',
          active: true,
          createdAt: localUser.createdAt,
        });
      }
      return;
    }

    const msg = getFriendlyErrorMessage('auth/invalid-credential', currentLang);
    setAuthError(msg);
    throw new Error(msg);
  };

  const loginWithEmail = async (email: string, pass: string) => {
    return login(email, pass);
  };

  const loginWithGoogle = async (): Promise<UserProfile> => {
    setAuthError(null);
    if (!isRealFirebaseApiKey) {
      const demoProfile: UserProfile = {
        uid: `google-user-${Date.now()}`,
        email: 'subscriber@gmail.com',
        name: 'مشترك جوجل',
        role: 'subscriber',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await cmsService.saveSubscriber(demoProfile);
      saveClientSession(demoProfile);
      return demoProfile;
    }

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const fbUser = result.user;

      const profile: UserProfile = {
        uid: fbUser.uid,
        email: fbUser.email || '',
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'مشترك جديد',
        photoURL: fbUser.photoURL || undefined,
        role: fbUser.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL ? 'admin' : 'subscriber',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      try {
        await setDoc(doc(db, 'users', fbUser.uid), profile, { merge: true });
      } catch (err) {
        console.warn('Could not write user to firestore:', err);
      }

      await cmsService.saveSubscriber(profile);
      saveClientSession(profile);
      if (profile.role === 'admin') {
        saveAdminSession({
          uid: profile.uid,
          email: profile.email,
          name: profile.name,
          role: 'admin',
          active: true,
          createdAt: profile.createdAt,
        });
      }

      return profile;
    } catch (err: any) {
      const msg = getFriendlyErrorMessage(err?.code || '', currentLang);
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const registerSubscriber = async (
    name: string,
    email: string,
    pass: string,
    phone?: string,
    company?: string
  ): Promise<UserProfile> => {
    setAuthError(null);
    const cleanEmail = email.trim().toLowerCase();

    let uid = `user-${Date.now()}`;

    // If real Firebase API key is configured, register with Firebase Auth
    if (isRealFirebaseApiKey) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
        uid = cred.user.uid;
        await updateFirebaseProfile(cred.user, { displayName: name }).catch(() => {});
      } catch (fbErr: any) {
        if (fbErr?.code === 'auth/email-already-in-use') {
          const msg = getFriendlyErrorMessage('auth/email-already-in-use', currentLang);
          setAuthError(msg);
          throw new Error(msg);
        }
        console.warn('Firebase user creation bypassed or offline, proceeding locally:', fbErr);
      }
    }

    const isOwnerEmail = cleanEmail === AUTHORIZED_ADMIN_EMAIL;
    const newProfile: UserProfile = {
      uid,
      email: cleanEmail,
      name: name.trim(),
      phone: phone?.trim(),
      company: company?.trim(),
      role: isOwnerEmail ? 'admin' : 'subscriber',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // 1. Save subscriber in CMS service & localStorage
    await cmsService.saveSubscriber(newProfile);

    // 2. Save local credentials for offline and demo persistence
    saveLocalCredentials(cleanEmail, pass);

    // 3. Attempt Firestore persistence
    try {
      await setDoc(doc(db, 'users', uid), newProfile, { merge: true });
    } catch (err) {
      console.warn('Could not persist profile to firestore:', err);
    }

    // 4. Save active session
    saveClientSession(newProfile);
    if (newProfile.role === 'admin') {
      saveAdminSession({
        uid: newProfile.uid,
        email: newProfile.email,
        name: newProfile.name,
        role: 'admin',
        active: true,
        createdAt: newProfile.createdAt,
      });
    }

    return newProfile;
  };

  const updateUserProfileData = async (data: Partial<UserProfile>) => {
    if (!userProfile) return;
    const updated: UserProfile = {
      ...userProfile,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    saveClientSession(updated);

    try {
      if (user?.uid) {
        await updateDoc(doc(db, 'users', user.uid), updated as any);
      }
    } catch (err) {
      console.warn('Failed to sync profile update with Firestore:', err);
    }
  };

  const registerAdmin = async (email: string, pass: string, name: string) => {
    await registerSubscriber(name, email, pass);
  };

  const resetPassword = async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      const msg = getFriendlyErrorMessage(err?.code || '', currentLang);
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const logout = async () => {
    clearAdminSession();
    clearClientSession();
    await firebaseSignOut(auth).catch(() => {});
    setUser(null);
  };

  const isAdmin =
    (adminUser?.role === 'admin' && adminUser?.active === true) ||
    (userProfile?.role === 'admin' && userProfile?.status === 'active') ||
    (user?.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL);

  const isClient = !!userProfile || !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        adminUser,
        isAdmin,
        isClient,
        isLoading,
        login,
        loginWithEmail,
        loginWithGoogle,
        registerSubscriber,
        registerAdmin,
        updateUserProfileData,
        resetPassword,
        logout,
        authError,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
