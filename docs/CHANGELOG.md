# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Comprehensive documentation (README, ARCHITECTURE, CONTRIBUTING)
- `.env.example` template for environment variables
- Code organization and refactoring guidelines

### Changed
- Improved project structure documentation
- Standardized commit message conventions

## [0.1.0] - 2025-03-02

### Added
- **PPTX Export**: Full support for exporting HTML slides to editable PowerPoint files
  - Color conversion from CSS to PPTX format
  - Shape, image, and text element rendering
  - Gradient background support
  - 16:9 aspect ratio preservation
- **Pricing Page**: Subscription plans with credit tracking
  - Free tier with 2 credits for new users
  - Unlimited plan option
  - Credit decrement on slide generation
- **Project Management**: List and manage previous presentations
  - Display all user projects in workspace
  - Persistent storage in Firestore
- **Inline Editing**: Real-time slide content editing
  - Edit slides directly in the editor
  - Auto-save to Firestore
- **Image Generation**: AI-generated images for slides
  - Integration with ImageKit for dynamic image generation
  - Automatic prompt-based image creation
- **Outline Generation**: AI-powered presentation outlines
  - Gemini AI integration for structured outlines
  - Welcome, Agenda, Content, and Thank You slide structure
  - Editable outline before slide generation
- **Design Themes**: Multiple pre-designed templates
  - Minimalist White
  - Modern Gradient
  - Dark
  - Pastel
  - Professional
  - Tech
- **Authentication**: Clerk integration for user management
  - Email/password login
  - Social login options
  - User data sync with Firestore
- **Workspace Dashboard**: Main user interface
  - Prompt input for presentation topics
  - Project history
  - Navigation to editor
- **Slide Editor**: Visual slide generation and editing
  - Real-time streaming from vLLM endpoint
  - Isolated iframe rendering for each slide
  - Export functionality

### Technical
- React 19 with TypeScript
- Vite for build tooling
- Tailwind CSS v4 for styling
- shadcn/ui component library
- Firebase Firestore for data persistence
- Firebase AI (Gemini) for outline generation
- Custom vLLM endpoint for slide generation
- PptxGenJS for PowerPoint export

## [0.0.1] - Initial Setup

### Added
- Project initialization with Vite + React + TypeScript
- Basic landing page with Header and Hero components
- Clerk authentication setup
- Firebase configuration
- Basic routing structure

---

## Release Notes Template

When creating a new release, use this template:

```markdown
## [X.Y.Z] - YYYY-MM-DD

### Added
- New features

### Changed
- Changes to existing functionality

### Deprecated
- Soon-to-be removed features

### Removed
- Removed features

### Fixed
- Bug fixes

### Security
- Security improvements
```
