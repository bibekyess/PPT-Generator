import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {createBrowserRouter, RouterProvider } from "react-router-dom"
import Workspace from './workspace/index.tsx'
import Project from './workspace/project/index.tsx'
import { ClerkProvider } from '@clerk/clerk-react'

// Three types of router: static, nested and dynamic
const router = createBrowserRouter([
  { path: "/", element: <App />},
  { path: "/workspace", element: <Workspace />,
    children: [
      { path: "project/:projectId", element: <Project />}
    ]
  }
])

// Import your Publishable Key for clerk integration
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <RouterProvider router={router}/>
    </ClerkProvider>
  </StrictMode>,
)
