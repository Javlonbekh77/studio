'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, serverTimestamp, doc, updateDoc, setDoc } from "firebase/firestore";
import { 
    onAuthStateChanged, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    User as FirebaseAuthUser
} from 'firebase/auth';

// Define the custom user data structure
export interface UserData {
    uid: string;
    firstName: string;
    lastName: string;
    phone: string;
    age: number;
    email: string; // Firebase Auth uses email
}

// Define the shape of the auth context
interface AuthContextType {
    user: UserData | null;
    firebaseUser: FirebaseAuthUser | null;
    loading: boolean;
    error: string | null;
    login: (phone: string, password: string) => Promise<boolean>;
    signup: (data: Omit<UserData, 'uid' | 'email'> & { password?: string }) => Promise<boolean>;
    logout: () => Promise<void>;
    updateUser: (data: Partial<Omit<UserData, 'uid' | 'email'>>) => Promise<void>;
    clearError: () => void;
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType>({
    user: null,
    firebaseUser: null,
    loading: true,
    error: null,
    login: async () => false,
    signup: async () => false,
    logout: async () => {},
    updateUser: async () => {},
    clearError: () => {},
});

// Create a provider component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<UserData | null>(null);
    const [firebaseUser, setFirebaseUser] = useState<FirebaseAuthUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const clearError = () => setError(null);

    const fetchUserData = async (firebaseUser: FirebaseAuthUser): Promise<UserData | null> => {
        const userRef = doc(db, "users", firebaseUser.uid);
        const userSnap = await getDocs(query(collection(db, "users"), where("uid", "==", firebaseUser.uid)));
        if (!userSnap.empty) {
            const userData = userSnap.docs[0].data() as Omit<UserData, 'uid'>;
            return { uid: firebaseUser.uid, ...userData };
        }
        return null;
    };
    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
            setLoading(true);
            if (fbUser) {
                setFirebaseUser(fbUser);
                const userData = await fetchUserData(fbUser);
                setUser(userData);
            } else {
                setFirebaseUser(null);
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Function to handle login
    // Note: We are using phone number as a "username" but Firebase Auth needs an email.
    // We will construct a dummy email from the phone number.
    const login = async (phone: string, password: string) => {
        setLoading(true);
        setError(null);
        try {
            // Firebase Auth requires an email, so we'll create a "dummy" one.
            // This is NOT ideal for production but meets the "no auth" requirement.
            // The real check is against the firestore document.
            const usersRef = collection(db, "users");
            const q = query(usersRef, where("phone", "==", phone), where("password", "==", password));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                throw new Error("Telefon raqam yoki parol xato.");
            }
            
            const userData = querySnapshot.docs[0].data() as UserData;

            // Now we need to sign in the user in Firebase Auth to maintain session
            // If the user doesn't exist in Auth, we can create them or just sign them in if they do
             try {
                await signInWithEmailAndPassword(auth, userData.email, password);
             } catch (authError: any) {
                // If user not found in auth, it means they were created before auth was linked
                if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential') {
                     // Silently create an auth user for them
                     const userCredential = await createUserWithEmailAndPassword(auth, userData.email, password);
                     // Link the new auth UID to the existing firestore doc
                     await updateDoc(doc(db, "users", querySnapshot.docs[0].id), {
                         uid: userCredential.user.uid
                     });
                } else {
                    throw authError; // Rethrow other auth errors
                }
             }

            setLoading(false);
            return true;

        } catch (err: any) {
            setError(err.message || "Kirishda xatolik yuz berdi.");
            setLoading(false);
            return false;
        }
    };


    const signup = async (data: Omit<UserData, 'uid' | 'email'> & { password: string }) => {
        setLoading(true);
        setError(null);
        
        // This is a workaround because the user does not provide an email.
        const email = `${data.phone.replace(/\s/g, '')}@xusnixat.app`;

        try {
             // Check if phone number already exists
            const q = query(collection(db, "users"), where("phone", "==", data.phone));
            const querySnapshot = await getDocs(q);
            if (!querySnapshot.empty) {
                throw new Error("Bu telefon raqam allaqachon ro'yxatdan o'tgan.");
            }

            // Create user in Firebase Authentication
            const userCredential = await createUserWithEmailAndPassword(auth, email, data.password);
            const firebaseUser = userCredential.user;

            // Add user data to Firestore
            const userData: UserData = {
                uid: firebaseUser.uid,
                email: email,
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                age: data.age,
            };

            await setDoc(doc(db, "users", firebaseUser.uid), {
                 ...userData,
                 password: data.password, // Storing plain text password as requested
                 createdAt: serverTimestamp()
            });

            setUser(userData);
            setFirebaseUser(firebaseUser);
            setLoading(false);
            return true;

        } catch (err: any) {
            let errorMessage = "Ro'yxatdan o'tishda xatolik yuz berdi.";
            if (err.code === 'auth/email-already-in-use') {
                 errorMessage = "Bu telefon raqam allaqachon ro'yxatdan o'tgan.";
            } else if (err.message) {
                errorMessage = err.message;
            }
            setError(errorMessage);
            setLoading(false);
            return false;
        }
    };

    const logout = async () => {
        setLoading(true);
        await signOut(auth);
        setUser(null);
        setFirebaseUser(null);
        setLoading(false);
    };
    
    const updateUser = async (data: Partial<Omit<UserData, 'uid' | 'email'>>) => {
        if (!user) throw new Error("Foydalanuvchi tizimga kirmagan");

        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, data);
        
        // Update local state
        const updatedUserData = { ...user, ...data };
        setUser(updatedUserData);
    };


    const value = {
        user,
        firebaseUser,
        loading,
        error,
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
