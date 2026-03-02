# Contributing to PPT-Gen

Thank you for your interest in contributing to PPT-Gen! This document provides guidelines and instructions for contributing.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing](#testing)

## Code of Conduct

This project adheres to a code of conduct that all contributors are expected to follow:

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect differing viewpoints and experiences

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- Git

### Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/ppt-gen.git
   cd ppt-gen
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
5. Fill in your API keys in `.env`
6. Start the development server:
   ```bash
   npm run dev
   ```

## Development Workflow

### Branch Naming

Use descriptive branch names with the following prefixes:

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation changes
- `refactor/` - Code refactoring
- `test/` - Test additions or updates
- `chore/` - Maintenance tasks

Examples:
```
feature/add-image-upload
fix/outline-generation-timeout
docs/update-readme
```

### Making Changes

1. Create a new branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes following the coding standards

3. Run linting:
   ```bash
   npm run lint
   ```

4. Build the project to ensure no TypeScript errors:
   ```bash
   npm run build
   ```

5. Commit your changes with a meaningful message (see [Commit Message Guidelines](#commit-message-guidelines))

6. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

## Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

| Type | Description |
|------|-------------|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation only changes |
| `style` | Changes that don't affect code meaning (formatting, semicolons, etc.) |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `perf` | Performance improvement |
| `test` | Adding or correcting tests |
| `chore` | Changes to build process, dependencies, etc. |

### Scopes

Common scopes for this project:

- `auth` - Authentication related
- `editor` - Slide editor
- `outline` - Outline generation
- `export` - PPTX export functionality
- `ui` - UI components
- `api` - API integrations
- `config` - Configuration files
- `deps` - Dependencies

### Examples

```
feat(editor): add inline image upload

- Implement image upload button in toolbar
- Add Firebase Storage integration
- Update types for image metadata

Fixes #123
```

```
fix(outline): resolve timeout on long prompts

Increase Gemini API timeout from 10s to 30s
Add retry logic with exponential backoff

Closes #456
```

```
docs(readme): update setup instructions

Add troubleshooting section for Firebase setup
Include Windows-specific commands
```

## Pull Request Process

1. **Update documentation** if your changes affect usage or setup

2. **Ensure tests pass** (when tests are implemented)

3. **Fill out the PR template** with:
   - Clear description of changes
   - Link to related issues
   - Screenshots (for UI changes)
   - Testing instructions

4. **Request review** from maintainers

5. **Address feedback** promptly and professionally

6. **Squash commits** if requested

### PR Title Format

Follow the same format as commit messages:
```
type(scope): brief description
```

Example: `feat(editor): add drag-and-drop slide reordering`

## Coding Standards

### TypeScript

- Use strict TypeScript settings
- Define interfaces for all data structures
- Avoid `any` type - use `unknown` with type guards when necessary
- Use type inference where obvious

### React

- Use functional components with hooks
- Prefer composition over inheritance
- Keep components focused and small
- Use custom hooks for reusable logic

### Styling

- Use Tailwind CSS utility classes
- Follow mobile-first responsive design
- Use shadcn/ui components where appropriate
- Maintain consistent spacing (4px base unit)

### File Organization

```
src/
├── components/
│   ├── custom/     # App-specific components
│   └── ui/         # shadcn/ui components
├── features/       # Feature-based modules (future)
├── hooks/          # Custom React hooks
├── lib/            # Utility functions
├── configs/        # Configuration files
├── contexts/       # React contexts
└── interface/      # TypeScript types
```

### Naming Conventions

- **Components**: PascalCase (`PromptBox.tsx`)
- **Hooks**: camelCase starting with `use` (`useMobile.tsx`)
- **Utils**: camelCase (`colorUtils.ts`)
- **Constants**: UPPER_SNAKE_CASE or camelCase
- **Types/Interfaces**: PascalCase with descriptive names

## Testing

> Note: Test suite is currently being developed. Contributions welcome!

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run with coverage
npm test -- --coverage
```

### Writing Tests

- Place tests next to the files they test (`Component.test.tsx`)
- Use React Testing Library for component tests
- Mock external APIs and services
- Test behavior, not implementation

## Questions?

If you have questions or need help:

1. Check existing [issues](https://github.com/your-username/ppt-gen/issues)
2. Create a new issue with the `question` label
3. Join our community discussions

Thank you for contributing!
