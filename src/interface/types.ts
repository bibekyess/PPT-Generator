import type { Timestamp } from "firebase/firestore";

// Define the shape of the User data
export interface UserDetail {
    fullName: string | null | undefined;
    email: string | undefined;
    createdAt: Date | Timestamp; // Allow both types as the data coming from firebase has Firebase Timestamp
    credits: number;
}

export interface ProjectDetail {
    projectId: string | undefined,
    userInputPrompt: string | undefined,
    noOfSlider: string,
    createdBy: string | undefined,
    createdAt: Date | Timestamp; // Allow both types as the data coming from firebase has Firebase Timestamp
}