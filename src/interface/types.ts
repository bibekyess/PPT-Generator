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
    outline: Outline[],
    sliders: Sliders[],
    designStyle: DesignStyle
}

export interface Sliders {
  code: string
}

export interface Outline {
    slideNo: string,
    slidePoint: string,
    outline: string
}

// Define the sub-interface for colors to keep things clean
export interface DesignColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  gradient: string;
}

export interface DesignStyle {
  styleName: string;
  colors: DesignColors;
  designGuide: string;
  icon: string;
  bannerImage: string; // Imported images are treated as strings (URLs/Paths) in Vite/Webpack
}