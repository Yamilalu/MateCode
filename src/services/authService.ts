import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
} from "firebase/auth";

import { auth } from "./firebase";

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