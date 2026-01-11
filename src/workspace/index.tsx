import { useUser } from '@clerk/clerk-react'
import React from 'react'
import { Link, Outlet } from 'react-router-dom'

function Workspace() {
    const { user } = useUser();

    if (!user){
        return <div>Please <span className='text-blue-400 font-bold'>
                <Link to="/">
                    Sign In
                </Link>
            </span> to access workspace.
        </div>
    }
    
    return (
        <div>
        Workspace
        <Outlet />
        </div>
    )
}

export default Workspace
