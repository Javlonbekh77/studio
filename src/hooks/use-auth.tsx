
'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, getDocs, serverTimestamp, doc, updateDoc, setDoc, getDoc } from "firebase/firestore";
import { 
    onAuthStateChanged, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    User as FirebaseAuthUser
} from 'firebase/auth';

const ADMIN_PHONE = '771033686';

// Define the custom user data structure
export interface UserData {
    uid: string;
    firstName: string;
    lastName: string;
    phone: string;
    age: number;
    email: string;
    role?: 'admin' | 'user';
}

// Define the shape of the auth context
interface AuthContextType {
    user: UserData | null;
    firebaseUser: FirebaseAuthUser | null;
    loading: boolean;
    error: string | null;
    isAdmin: boolean;
    login: (phone: string, password: string) => Promise<boolean>;
    signup: (data: Omit<UserData, 'uid' | 'email' | 'role'> & { password: string }) => Promise<boolean>;
    logout: () => Promise<void>;
    updateUser: (data: Partial<Omit<UserData, 'uid' | 'email' | 'password' | 'role'>>) => Promise<void>;
    clearError: () => void;
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType>({
    user: null,
    firebaseUser: null,
    loading: true,
    error: null,
    isAdmin: false,
    login: async () => false,
    signup: async () => false,
    logout: async () => {},
    updateUser: async () => {},
    clearError: () => {},
});

const getUserFromLocalStorage = (uid: string): UserData | null => {
    try {
        const item = window.localStorage.getItem(`xusnixat-user-profile-${uid}`);
        return item ? JSON.parse(item) : null;
    } catch (error) {
        console.error("Failed to read user from localStorage", error);
        return null;
    }
};

const setUserToLocalStorage = (uid: string, userData: UserData) => {
    try {
        window.localStorage.setItem(`xusnixat-user-profile-${uid}`, JSON.stringify(userData));
    } catch (error) {
        console.error("Failed to save user to localStorage", error);
    }
};

// Create a provider component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<UserData | null>(null);
    const [firebaseUser, setFirebaseUser] = useState<FirebaseAuthUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const clearError = () => setError(null);

    const fetchUserData = async (fbUser: FirebaseAuthUser): Promise<UserData | null> => {
        const userRef = doc(db, "users", fbUser.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
             const userData = { uid: fbUser.uid, ...userSnap.data() } as UserData;
             setUserToLocalStorage(fbUser.uid, userData);
             return userData;
        }
        
        // Fallback for cases where the document might not be found by UID
        // (e.g., legacy data structure)
        const q = query(collection(db, "users"), where("email", "==", fbUser.email));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const doc = querySnapshot.docs[0];
            const userData = { uid: fbUser.uid, ...doc.data() } as UserData;
            // Correct the document by adding the UID for future lookups
            await updateDoc(doc.ref, { uid: fbUser.uid });
            setUserToLocalStorage(fbUser.uid, userData);
            return userData;
        }

        return null;
    };
    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
            setLoading(true);
            if (fbUser) {
                setFirebaseUser(fbUser);
                // Try to load from cache first for instant UI update
                const cachedUser = getUserFromLocalStorage(fbUser.uid);
                if (cachedUser) {
                    setUser(cachedUser);
                    setIsAdmin(cachedUser.phone.replace(/\s/g, '') === ADMIN_PHONE);
                    setLoading(false); // Stop loading early with cached data
                }

                try {
                    // Fetch fresh data from Firestore in the background
                    const freshUserData = await fetchUserData(fbUser);
                    if (freshUserData) {
                        setUser(freshUserData);
                        setIsAdmin(freshUserData.phone.replace(/\s/g, '') === ADMIN_PHONE);
                    } else {
                         // If user doesn't exist in DB, sign out
                         await signOut(auth);
                    }
                } catch (e) {
                    console.error("Error fetching user data", e);
                    // Don't clear user if we have cached data, but log error
                    if(!cachedUser) {
                       setUser(null);
                       setIsAdmin(false);
                       await signOut(auth);
                    }
                }
            } else {
                setFirebaseUser(null);
                setUser(null);
                setIsAdmin(false);
            }
            // Final loading state update
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);
    
    const login = async (phone: string, password: string) => {
        setLoading(true);
        setError(null);
        try {
             const cleanPhone = phone.replace(/\s/g, '');
            // Handle admin login separately
            if (cleanPhone.endsWith(ADMIN_PHONE)) {
                if (password !== 'admin123') {
                    throw new Error("Telefon raqam yoki parol xato.");
                }
                const email = `${ADMIN_PHONE}@husnixat.app`;
                try {
                    await signInWithEmailAndPassword(auth, email, password);
                } catch (e: any) {
                     if (e.code === 'auth/user-not-found' || e.code === 'auth/invalid-credential') {
                         const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                         const adminData: Omit<UserData, 'uid'> & {role: 'admin'} = {
                             email: email,
                             firstName: 'Admin',
                             lastName: 'User',
                             phone: ADMIN_PHONE,
                             age: 99,
                             role: 'admin',
                         };
                         await setDoc(doc(db, "users", userCredential.user.uid), {
                            ...adminData,
                            createdAt: serverTimestamp()
                        });
                     } else {
                        throw e; // Re-throw other auth errors
                     }
                }
                return true;
            }

            // Handle regular user login
            const usersRef = collection(db, "users");
            const q = query(usersRef, where("phone", "==", phone));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                throw new Error("Telefon raqam yoki parol xato.");
            }
            
            const userDoc = querySnapshot.docs[0];
            const userData = userDoc.data() as UserData & {password: string};

            // This is not secure, but per instruction.
            if(userData.password !== password) {
                 throw new Error("Telefon raqam yoki parol xato.");
            }

             try {
                await signInWithEmailAndPassword(auth, userData.email, password);
             } catch (authError: any) {
                if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential') {
                     const userCredential = await createUserWithEmailAndPassword(auth, userData.email, password);
                     await updateDoc(userDoc.ref, {
                         uid: userCredential.user.uid
                     });
                } else {
                    throw authError;
                }
             }

            return true;

        } catch (err: any) {
            setError(err.message || "Kirishda xatolik yuz berdi.");
            return false;
        } finally {
            setLoading(false);
        }
    };


    const signup = async (data: Omit<UserData, 'uid' | 'email' | 'role'> & { password: string }) => {
        setLoading(true);
        setError(null);
        
        const email = `${data.phone.replace(/[^+\d]/g, '')}@husnixat.app`;

        try {
            const q = query(collection(db, "users"), where("phone", "==", data.phone));
            const querySnapshot = await getDocs(q);
            if (!querySnapshot.empty) {
                throw new Error("Bu telefon raqam allaqachon ro'yxatdan o'tgan.");
            }

            const userCredential = await createUserWithEmailAndPassword(auth, email, data.password);
            const fbUser = userCredential.user;

            const userData: Omit<UserData, 'uid'> = {
                email: email,
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                age: data.age,
                role: 'user',
            };

            await setDoc(doc(db, "users", fbUser.uid), {
                 ...userData,
                 password: data.password, 
                 createdAt: serverTimestamp()
            });
            // The onAuthStateChanged listener will handle setting user state
            return true;

        } catch (err: any) {
            let errorMessage = "Ro'yxatdan o'tishda xatolik yuz berdi.";
            if (err.code === 'auth/email-already-in-use') {
                 errorMessage = "Bu telefon raqam allaqachon ro'yxatdan o'tgan.";
            } else if (err.message) {
                errorMessage = err.message;
            }
            setError(errorMessage);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        if (user) {
           localStorage.removeItem(`xusnixat-user-profile-${user.uid}`);
           localStorage.removeItem(`xusnixat-game-storage-${user.uid}`);
        }
        await signOut(auth);
        // State will be cleared by the onAuthStateChanged listener
    };
    
    const updateUser = async (data: Partial<Omit<UserData, 'uid' | 'email' | 'role'>>) => {
        if (!user || !user.uid) throw new Error("Foydalanuvchi tizimga kirmagan");
        setLoading(true);
        try {
            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, data);
            
            const updatedUserData = { ...user, ...data };
            setUser(updatedUserData);
            setUserToLocalStorage(user.uid, updatedUserData); // Update cache
        } catch(e) {
            setError("Ma'lumotlarni yangilashda xatolik.");
            throw e;
        } finally {
            setLoading(false);
        }
    };


    const value = {
        user,
        firebaseUser,
        loading,
        error,
        isAdmin,
        login,
        signup,
        logout,
        updateUser,
        clearError,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Create a hook to use the auth context
export const useAuth = () => {
    return useContext(AuthContext);
};
