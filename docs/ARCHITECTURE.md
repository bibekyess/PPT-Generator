# Architecture Overview

This document provides a detailed overview of the PPT-Gen application architecture, data flow, and key design decisions.

## Table of Contents

- [System Overview](#system-overview)
- [Frontend Architecture](#frontend-architecture)
- [Backend Services](#backend-services)
- [Data Models](#data-models)
- [AI Integration](#ai-integration)
- [Security Considerations](#security-considerations)

## System Overview

PPT-Gen is a single-page application (SPA) built with React and TypeScript. It follows a modern frontend architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   React UI  │  │ React Router│  │   Context State     │  │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
│         └─────────────────┴────────────────────┘            │
│                           │                                 │
│                    ┌──────┴──────┐                         │
│                    │  Services   │                         │
│                    └──────┬──────┘                         │
└───────────────────────────┼─────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
   ┌────┴────┐        ┌────┴────┐       ┌─────┴─────┐
   │  Clerk  │        │Firebase │       │  Custom   │
   │  Auth   │        │Firestore│       │   LLM     │
   └─────────┘        └────┬────┘       └───────────┘
                           │
                    ┌──────┴──────┐
                    │  Firebase   │
                    │     AI      │
                    │   (Gemini)  │
                    └─────────────┘
```

## Frontend Architecture

### Component Hierarchy

```
App
├── ClerkProvider
│   └── UserDetailContext.Provider
│       └── RouterProvider
│           ├── / (Landing)
│           │   ├── Header
│           │   └── Hero
│           └── /workspace (Workspace)
│               ├── Header
│               ├── PromptBox (when on /workspace)
│               ├── Projects (when on /workspace)
│               └── Outlet (nested routes)
│                   ├── /workspace/project/:id/outline
│                   │   ├── SliderStyle
│                   │   ├── OutlineSection
│                   │   └── CreateLimitDialog
│                   ├── /workspace/project/:id/editor
│                   │   ├── OutlineSection
│                   │   ├── SliderFrame[]
│                   │   └── Export Button
│                   └── /workspace/pricing
```

### State Management

The application uses React Context API for global state management:

#### UserDetailContext
- **Purpose**: Store authenticated user information and credits
- **Location**: `src/contexts/user-detail-context.tsx`
- **Data**: User name, email, creation date, credit balance

#### Local State
- Component-level state using `useState`
- URL state via React Router params (projectId)

### Routing Structure

| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | `App` | Landing page with marketing content |
| `/workspace` | `Workspace` | Main dashboard with prompt and projects |
| `/workspace/project/:projectId/outline` | `Outline` | Edit presentation outline and style |
| `/workspace/project/:projectId/editor` | `Editor` | Generate and edit slides |
| `/workspace/pricing` | `Pricing` | Subscription plans |

## Backend Services

### Firebase Firestore

**Collections:**

#### users
```typescript
{
  fullName: string,
  email: string (document ID),
  createdAt: Timestamp,
  credits: number
}
```

#### projects
```typescript
{
  projectId: string (document ID),
  userInputPrompt: string,
  noOfSlider: string,
  createdBy: string (user email),
  createdAt: Timestamp,
  outline: Outline[],
  sliders: Sliders[],
  designStyle: DesignStyle
}
```

### Authentication (Clerk)

- **Provider**: Clerk React SDK
- **Features**: Email/password, social login, session management
- **Integration**: Middleware checks for protected routes
- **User Sync**: On first login, user is created in Firestore with 2 free credits

### AI Services

#### Gemini AI (via Firebase AI)
- **Model**: gemini-2.5-flash-lite
- **Use Case**: Outline generation from user prompts
- **Prompt Template**: `src/configs/prompts.ts` - `OUTLINE_PROMPT`

#### Custom vLLM Endpoint
- **Endpoint**: Configurable via `VITE_CUSTOM_LLM_ENDPOINT`
- **Protocol**: OpenAI-compatible streaming API
- **Use Case**: HTML slide generation with real-time streaming
- **Features**: 
  - Server-sent events for progressive rendering
  - Rate limiting via credit system

## Data Models

### Core Types

See `src/interface/types.ts` for full type definitions.

```typescript
// User account information
interface UserDetail {
  fullName: string | null | undefined;
  email: string | undefined;
  createdAt: Date | Timestamp;
  credits: number;
}

// Project/Presentation
interface ProjectDetail {
  projectId: string | undefined;
  userInputPrompt: string | undefined;
  noOfSlider: string;
  createdBy: string | undefined;
  createdAt: Date | Timestamp;
  outline: Outline[];
  sliders: Sliders[];
  designStyle: DesignStyle;
}

// Individual slide outline
interface Outline {
  slideNo: string;
  slidePoint: string;
  outline: string;
}

// Generated slide HTML
interface Sliders {
  code: string;
}

// Design theme configuration
interface DesignStyle {
  styleName: string;
  colors: DesignColors;
  designGuide: string;
  icon: string;
  bannerImage: string;
}

interface DesignColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  gradient: string;
}
```

## AI Integration

### Outline Generation Flow

```
1. User enters topic and slide count
2. OUTLINE_PROMPT template populated with user input
3. geminiModel.generateContent(prompt) called
4. Response parsed from JSON
5. Outline saved to Firestore
6. UI updated with editable outline
```

### Slide Generation Flow

```
1. User clicks "Generate Slides"
2. Credit check performed (decrement if not unlimited)
3. For each outline item:
   a. SLIDER_PROMPT populated with design style + metadata
   b. vLLM endpoint called with streaming
   c. HTML response streamed to UI
   d. Slide rendered in isolated iframe
4. All slides saved to Firestore
```

### Prompt Engineering

#### Outline Prompt
- Structured JSON output requirement
- Fixed slide structure (Welcome, Agenda, Content..., Thank You)
- 2-line description per slide

#### Slide Prompt
- HTML/Tailwind CSS output
- Fixed 16:9 aspect ratio (800x500px)
- Design style injection via color codes
- Image generation via ImageKit
- Flowbite component structure

## Security Considerations

### Authentication
- All workspace routes require Clerk authentication
- Server-side token validation on Firestore requests

### Authorization
- Users can only access their own projects
- Project ownership checked via `createdBy` field

### Data Validation
- TypeScript interfaces for compile-time safety
- Firestore security rules (to be implemented)

### API Keys
- All API keys stored in environment variables
- Client-side keys are publishable/anonymous keys only
- Server-side operations should use admin SDK

### Credit System
- Credits decremented on server (Firestore transaction)
- Client-side checks prevent unnecessary API calls
- Unlimited plan bypasses credit checks

## Performance Optimizations

### Lazy Loading
- Routes loaded on demand via React Router
- Images optimized and served via ImageKit CDN

### Caching
- Projects cached in Firestore client
- User details cached in Context

### Streaming
- Slide generation uses streaming for progressive UI updates
- RequestAnimationFrame for throttled state updates

## Future Improvements

1. **Server-Side Rendering**: Implement SSR for better SEO
2. **Image Upload**: Allow users to upload custom images
3. **Collaboration**: Real-time collaboration on presentations
4. **Templates**: User-created custom templates
5. **Analytics**: Track usage patterns and popular features
