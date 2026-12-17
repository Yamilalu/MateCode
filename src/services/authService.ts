import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup,
} from "firebase/auth";

import { auth } from "./firebase";

// Iniciar sesión con Google
export const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();

    const userCredential = await signInWithPopup(auth, provider);

    return userCredential.user;
};

// Registrar un usuario
export const registerUser = async (
    email: string,
    password: string,
    displayName: string
) => {
    const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
    );

    await updateProfile(userCredential.user, {
        displayName,
    });

    return userCredential.user;
};

// Iniciar sesión
export const loginUser = async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
    );

    return userCredential.user;
};

// Cerrar sesión
export const logoutUser = async () => {
    await signOut(auth);
};