
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/clerk-react"
import logo from "../../assets/logo.png"
import { Button } from "../ui/button"
import { Link } from "react-router-dom"

function Header() {
  return (
    <div className="flex items-center justify-between px-10 shadow">
        <img src={logo} alt="logo" width={160} height={160} />
        <SignedIn>
            <div className="flex gap-5 items-center">
                <UserButton />
                <Link to="/workspace">
                    <Button className="cursor-pointer">Go To Workspace</Button>
                </Link>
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