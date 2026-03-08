# PPT-Gen

An AI-powered PowerPoint presentation generator that transforms your ideas into professional slides using any OpenAI-compatible LLM.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?logo=firebase)](https://firebase.google.com/)

## Features

- **AI-Powered Outline Generation**: Enter a topic and let AI create a structured presentation outline
- **Smart Slide Generation**: Automatically generates visually appealing HTML slides with Tailwind CSS styling
- **Multiple Design Themes**: Choose from various pre-designed templates (Modern, Minimalist, Dark, Pastel, Professional, Tech)
- **Real-time Editing**: Edit slide content inline with live preview
- **Export to PowerPoint**: Download your presentations as editable .pptx files
- **Credit-based System**: Free tier with credits, upgrade for unlimited access
- **Project Management**: Save and manage multiple presentations

## Architecture

```mermaid
graph TB
    subgraph "Frontend"
        A[React App] --> B[Clerk Auth]
        A --> C[React Router]
        C --> D[Landing Page]
        C --> E[Workspace]
        C --> F[Outline Editor]
        C --> G[Slide Editor]
        E --> H[Prompt Box]
        E --> I[Projects List]
        F --> J[Style Selector]
        F --> K[Outline Editor]
        G --> L[Slide Preview]
        G --> M[PPTX Export]
    end
    
    subgraph "Backend Services"
        B --> N[Clerk]
        A --> O[Firebase Firestore]
        A --> P[Firebase AI / Gemini]
        M --> Q[PptxGenJS]
    end
    
    subgraph "External APIs"
        P --> R[Google Gemini API]
        S[Custom vLLM Endpoint] --> G
    end
```

## Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React 19, TypeScript, Vite |
| **Styling** | Tailwind CSS v4, shadcn/ui |
| **Authentication** | Clerk |
| **Database** | Firebase Firestore |
| **AI/ML** | Any OpenAI-compatible LLM (Gemini, OpenAI, OpenRouter, vLLM, etc.) |
| **Export** | PptxGenJS |
| **State Management** | React Context API |
| **Routing** | React Router v7 |

## Project Structure

```
src/
├── components/
│   ├── custom/          # Custom application components
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── PromptBox.tsx
│   │   ├── Projects.tsx
│   │   ├── OutlineSection.tsx
│   │   ├── SliderFrame.tsx
│   │   ├── SliderStyle.tsx
│   │   ├── EditOutlineDialog.tsx
│   │   ├── CreateLimitDialog.tsx
│   │   └── FloatingActionTool.tsx
│   └── ui/              # shadcn/ui components
├── configs/
│   ├── aiConfig.ts      # AI configuration constants
│   ├── firebaseConfig.ts # Firebase initialization
│   └── prompts.ts       # AI prompts templates
├── contexts/
│   └── user-detail-context.tsx  # User state management
├── hooks/
│   └── use-mobile.ts    # Responsive hooks
├── interface/
│   └── types.ts         # TypeScript type definitions
├── lib/
│   └── utils.ts         # Utility functions
├── workspace/
│   ├── index.tsx        # Workspace layout
│   ├── pricing/
│   │   └── index.tsx    # Pricing page
│   └── project/
│       ├── outline/
│       │   └── index.tsx # Outline editor page
│       └── editor/
│           └── index.tsx # Slide editor page
├── App.tsx
├── main.tsx
└── index.css
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Firebase project
- Clerk account
- LLM API key (Gemini, OpenAI, OpenRouter, or any OpenAI-compatible endpoint)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ppt-gen
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Fill in your API keys and configuration values.

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk authentication key | Yes |
| `VITE_FIREBASE_API_KEY` | Firebase API key | Yes |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Yes |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Yes |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Yes |
| `VITE_FIREBASE_APP_ID` | Firebase app ID | Yes |
| `VITE_DUMMY_MODE` | Enable dummy data mode (true/false) | No |
| `VITE_CUSTOM_LLM_ENDPOINT` | Custom LLM API endpoint URL (OpenAI-compatible) | No |
| `VITE_LLM_API_KEY` | API key for custom LLM endpoint | No |

See `.env.example` for a template.

## Usage

### Creating a Presentation

1. **Sign In**: Use the Clerk authentication to sign in
2. **Enter Topic**: On the workspace page, describe what your presentation is about
3. **Select Slide Count**: Choose how many slides you want (up to 5 in demo mode)
4. **Generate Outline**: AI will create a structured outline with Welcome, Agenda, Content, and Thank You slides
5. **Customize**: Edit the outline, choose a design theme
6. **Generate Slides**: AI generates HTML slides with your chosen styling
7. **Export**: Download as an editable PowerPoint file

### Design Themes

- **Minimalist White**: Clean, professional look with ample white space
- **Modern Gradient**: Vibrant gradients for contemporary presentations
- **Dark**: Sleek dark mode for dramatic effect
- **Pastel**: Soft, approachable colors
- **Professional**: Corporate-ready blue theme
- **Tech**: Modern tech-inspired design

## Data Flow

1. User enters prompt and slide count in **PromptBox**
2. Project is created in Firestore with initial data
3. User is redirected to **Outline** page
4. If no outline exists, AI generates one based on the prompt
5. User can edit outline and select design style
6. On "Generate Slides", user is redirected to **Editor** page
7. Editor calls custom vLLM endpoint to generate HTML for each slide
8. Slides are rendered in iframes for isolation
9. User can edit slides inline
10. Export converts HTML slides to PPTX format using PptxGenJS

## API Integration

### LLM Configuration

The application supports any OpenAI-compatible LLM endpoint. Configure it using:

- **`VITE_CUSTOM_LLM_ENDPOINT`**: Your LLM API endpoint URL (e.g., `https://api.openai.com/v1`, `https://openrouter.ai/api/v1`)
- **`VITE_LLM_API_KEY`**: Your API key for the LLM service

**Supported Providers:**
- OpenAI (GPT-4, GPT-3.5)
- Google Gemini (via OpenAI-compatible endpoint)
- OpenRouter (access to multiple models)
- Self-hosted vLLM endpoints
- Any other OpenAI-compatible API

**Usage Locations:**
- **Outline Generation**: `src/workspace/project/outline/index.tsx`
- **Slide Generation**: `src/workspace/project/editor/index.tsx` (with streaming support)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Contributing

Please read [CONTRIBUTING.md](docs/CONTRIBUTING.md) for guidelines on how to contribute to this project.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments
- This project is inspired from the youtube tutorial from TubeGuruji channel: [https://youtu.be/lJbIs8_5aqU?si=xUNVF5MACDENCGDQ](https://youtu.be/lJbIs8_5aqU?si=xUNVF5MACDENCGDQ)
- [shadcn/ui](https://ui.shadcn.com/) for the beautiful UI components
- [PptxGenJS](https://gitbrent.github.io/PptxGenJS/) for PowerPoint generation
- [Clerk](https://clerk.com/) for authentication
