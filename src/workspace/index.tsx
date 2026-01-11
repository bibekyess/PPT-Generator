import Header from '@/components/custom/Header';
import Projects from '@/components/custom/Projects';
import PromptBox from '@/components/custom/PromptBox';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { firebaseDb } from '@/configs/firebaseConfig';
import { useUserDetail, type UserDetail } from '@/contexts/user-detail-context';
import { useUser } from '@clerk/clerk-react'
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { Send } from 'lucide-react';
import React, { useContext, useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'

function Workspace() {
    const { user, isLoaded } = useUser();
    const { userDetail, setUserDetail } = useUserDetail();

    const location = useLocation();

    useEffect(() => {
        // Guard clause to handle empty document references
        const email = user?.primaryEmailAddress?.emailAddress;
        if (!email) return;

        const getExistingUser = async () => {
            const docRef = doc(firebaseDb, "users", email);
            return await getDoc(docRef);
        }

        const createNewUser = async () => {
            const docSnap = await getExistingUser();

            if (docSnap.exists()) {
                // Type cast the firebase data to UserDetail interface to avoid TS errors
                const existingData = docSnap.data() as UserDetail;
                console.log(`User found in DB: ${JSON.stringify(existingData)}`);

                // Ensure createdAt is a JS Date object for consistency
                if (existingData.createdAt instanceof Timestamp) {
                    existingData.createdAt = existingData.createdAt.toDate();
                }

                setUserDetail(existingData);
            } else {
                console.log("Creating new user");
                const userData: UserDetail = {
                    fullName: user.fullName || "Anonymous",
                    email: email,
                    createdAt: new Date(),
                    credits: 2
                };

                const docRef = doc(firebaseDb, "users", email);
                await setDoc(docRef, userData);
                setUserDetail(userData);
            }
        }

        createNewUser();
    }, [user, setUserDetail]);


    if (!user){
        if (!isLoaded) return <div>Loading User...</div>
        return <div>Please <span className='text-blue-400 font-bold'>
                <Link to="/">
                    Sign In
                </Link>
            </span> to access workspace.
        </div>
    }
    
    return (
        <div>
            <Header />
            {location.pathname === "/workspace" && (
                <>
                    <PromptBox />
                    {/* <Separator /> */}
                    <Projects />
                </>
            )} 
            <Outlet />
        </div>
    )
}

export default Workspace
