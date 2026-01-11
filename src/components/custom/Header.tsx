
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/clerk-react"
import logo from "../../assets/logo.png"
import { Button } from "../ui/button"
import { Link, useLocation } from "react-router-dom"
import { useUserDetail } from "@/contexts/user-detail-context";
import { Gem } from "lucide-react";

function Header() {

    const location = useLocation();
    const pathName = location.pathname;

    const { userDetail } = useUserDetail();

    return (
        <div className="flex items-center justify-between px-10 shadow">
            <Link to="/">
                <img src={logo} alt="logo" width={160} height={160}/>
            </Link>
            <SignedIn>
                <div className="flex gap-5 items-center">
                    <UserButton />
                    {!pathName.includes('workspace') ? (
                        <Link to="/workspace">
                            <Button className="cursor-pointer">Go To Workspace</Button>
                        </Link>
                    ): (
                        <div className="flex items-center p-2 gap-2 px-3 bg-blue-100 rounded-3xl">
                            <Gem />
                            {userDetail?.credits??0}
                        </div>
                    )}
                </div>
            </SignedIn>
            <SignedOut>
                <SignInButton mode="modal">
                    <Button className="cursor-pointer">Get Started</Button>
                </SignInButton>

            </SignedOut>

        </div>
    )
}
export default Header