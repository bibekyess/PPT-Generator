import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {createBrowserRouter, RouterProvider } from "react-router-dom"
import Workspace from './workspace/index.tsx'
import { ClerkProvider } from '@clerk/clerk-react'
import { UserDetailContext } from './contexts/user-detail-context.tsx'
import Outline from './workspace/project/outline/index.tsx'
import type { UserDetail } from './interface/types.ts'
import Editor from './workspace/project/editor/index.tsx'
import { Toaster } from './components/ui/sonner.tsx'
import Pricing from './workspace/pricing/index.tsx'

// Three types of router: static, nested and dynamic
const router = createBrowserRouter([
  { path: "/", element: <App />},
  { path: "/workspace", element: <Workspace />,
    children: [
      { path: "project/:projectId/outline", element: <Outline />},
      { path: "project/:projectId/editor", element: <Editor />},
      { path: "pricing", element: <Pricing />},

    ]
  }
])

// Import your Publishable Key for clerk integration
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key')
}

export function Root() {
  const [userDetail, setUserDetail] = useState<UserDetail | null>(null);

  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
        <RouterProvider router={router}/>
        <Toaster />
      </UserDetailContext.Provider>
    </ClerkProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
