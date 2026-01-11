import { Play } from "lucide-react"
import { Button } from "../ui/button"
import { HeroVideoDialog } from "../ui/hero-video-dialog"
import { SignedIn, SignedOut, SignInButton } from "@clerk/clerk-react";
import { Link } from "react-router-dom";

function Hero() {

    return (
        <div className="flex flex-col items-center justify-center mt-28 gap-4">
            <h2 className="font-bold text-5xl">From Idea to <span className="text-primary">Presentation</span> in One Click</h2>
            <p className="text-xl text-gray-500 text-center">Generate sleek, editable PPT decks in minutes.<br />
                Save hours on design, focus on your message and impress your audience.<br />
                Work smarter, not harder
            </p>
            <div className="flex gap-8 mt-8">
                <Button className="cursor-pointer" variant={'outline'} size={'lg'} >Watch Video <Play /> </Button>
                <SignedIn>
                    <Link to="/workspace">
                        <Button className="cursor-pointer" size={'lg'} >Go to Workspace</Button>
                    </Link>
                </SignedIn>
                <SignedOut>
                    <SignInButton mode="modal">
                        <Button className="cursor-pointer" size={'lg'} >Get Started</Button>
                    </SignInButton>
                </SignedOut>                    
            </div>
            <div className="relative max-w-4xl mt-4">
                <h2 className="text-xl text-center my-4">Watch how to create AI ppt</h2>
                <HeroVideoDialog
                    className="block dark:hidden"
                    animationStyle="from-center"
                    videoSrc="https://www.youtube.com/embed/qh3NGpYRG3I?si=4rb-zSdDkVK9qxxb"
                    thumbnailSrc="https://startup-template-sage.vercel.app/hero-light.png"
                    thumbnailAlt="Hero Video"
                />
                <HeroVideoDialog
                    className="hidden dark:block"
                    animationStyle="from-center"
                    videoSrc="https://www.youtube.com/embed/qh3NGpYRG3I?si=4rb-zSdDkVK9qxxb"
                    thumbnailSrc="https://startup-template-sage.vercel.app/hero-dark.png"
                    thumbnailAlt="Hero Video"
                />
            </div>        
        </div>
    )
}
export default Hero