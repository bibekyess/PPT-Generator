import type { Timestamp } from "firebase/firestore";
import { createContext, useContext, type Dispatch, type SetStateAction } from "react";

// Define the shape of the User data
export interface UserDetail {
    fullName: string | null | undefined;
    email: string | undefined;
    createdAt: Date | Timestamp; // Allow both types as the data coming from firebase has Firebase Timestamp
    credits: number;
}

// Define the shape of the Context (the data + the setter function)
interface UserDetailContextType {
    userDetail: UserDetail | null;
    setUserDetail: Dispatch<SetStateAction<UserDetail | null>>;
}

// Initialize with the specific type or null
export const UserDetailContext = createContext<UserDetailContextType | null>(null);

export const useUserDetail = () => {
    const context = useContext(UserDetailContext);
    if (!context) {
        throw new Error("useUserDetail must be used within a UserDetailContext Provider");
    }
    return context;
};
