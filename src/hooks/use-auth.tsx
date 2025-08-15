
'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, getDocs, serverTimestamp, doc, updateDoc, setDoc } from "firebase/firestore";
import { 
    onAuthStateChanged, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    User as FirebaseAuthUser
} from 'firebase/auth';

const ADMIN_PHONE = '771043686';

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
        const userSnap = await getDocs(query(collection(db, "users"), where("uid", "==", fbUser.uid)));
        
        if (!userSnap.empty) {
            const userData = userSnap.docs[0].data() as Omit<UserData, 'uid'>;
            return { uid: fbUser.uid, ...userData };
        } else {
             // Fallback for users created before UID was linked correctly
            const q = query(collection(db, "users"), where("email", "==", fbUser.email));
            const querySnapshot = await getDocs(q);
             if (!querySnapshot.empty) {
                const doc = querySnapshot.docs[0];
                const userData = doc.data() as Omit<UserData, 'uid'>;
                // Let's correct the doc by adding the UID
                await updateDoc(doc.ref, { uid: fbUser.uid });
                return { uid: fbUser.uid, ...userData };
            }
        }
        return null;
    };
    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
            setLoading(true);
            if (fbUser) {
                setFirebaseUser(fbUser);
                try {
                    const userData = await fetchUserData(fbUser);
                    setUser(userData);
                    setIsAdmin(userData?.phone === ADMIN_PHONE);
                } catch (e) {
                    console.error("Error fetching user data", e);
                    setUser(null);
                    setIsAdmin(false);
                }
            } else {
                setFirebaseUser(null);
                setUser(null);
                setIsAdmin(false);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);
    
    const login = async (phone: string, password: string) => {
        setLoading(true);
        setError(null);
        try {
            const usersRef = collection(db, "users");
            const q = query(usersRef, where("phone", "==", phone));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                // Special case for admin user creation
                if (phone === ADMIN_PHONE && password === 'admin123') {
                    const email = `${ADMIN_PHONE}@husnixat.app`;
                    try {
                        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                        const adminData: UserData = {
                            uid: userCredential.user.uid,
                            email: email,
                            firstName: 'Admin',
                            lastName: 'User',
                            phone: ADMIN_PHONE,
                            age: 99,
                            role: 'admin',
                        };
                         await setDoc(doc(db, "users", userCredential.user.uid), {
                            ...adminData,
                            password: password, 
                            createdAt: serverTimestamp()
                        });
                         setUser(adminData);
                         setFirebaseUser(userCredential.user);
                         setIsAdmin(true);
                         setLoading(false);
                         return true;

                    } catch(e: any) {
                        if (e.code === 'auth/email-already-in-use') {
                            // If admin exists in auth but not firestore, just sign in
                            await signInWithEmailAndPassword(auth, email, password);
                            // The onAuthStateChanged listener will handle the rest
                             setLoading(false);
                             return true;
                        }
                        throw e; // re-throw other errors
                    }
                }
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

            setLoading(false);
            return true;

        } catch (err: any) {
            setError(err.message || "Kirishda xatolik yuz berdi.");
            setLoading(false);
            return false;
        }
    };


    const signup = async (data: Omit<UserData, 'uid' | 'email' | 'role'> & { password: string }) => {
        setLoading(true);
        setError(null);
        
        const email = `${data.phone.replace(/[^0-9]/g, '')}@husnixat.app`;

        try {
            const q = query(collection(db, "users"), where("phone", "==", data.phone));
            const querySnapshot = await getDocs(q);
            if (!querySnapshot.empty) {
                throw new Error("Bu telefon raqam allaqachon ro'yxatdan o'tgan.");
            }

            const userCredential = await createUserWithEmailAndPassword(auth, email, data.password);
            const fbUser = userCredential.user;

            const userData: UserData = {
                uid: fbUser.uid,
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

            setUser(userData);
            setFirebaseUser(fbUser);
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
    };
    
    const updateUser = async (data: Partial<Omit<UserData, 'uid' | 'email' | 'role'>>) => {
        if (!user || !user.uid) throw new Error("Foydalanuvchi tizimga kirmagan");

        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, data);
        
        const updatedUserData = { ...user, ...data };
        setUser(updatedUserData);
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
