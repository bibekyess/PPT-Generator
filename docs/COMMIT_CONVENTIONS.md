# Commit Message Conventions

This document outlines the commit message conventions used in the PPT-Gen project. Following these conventions ensures a clean, readable git history and enables automated tooling.

## Overview

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification. This leads to more readable messages that are easy to follow when looking through the project history and enables automatic changelog generation.

## Commit Message Format

Each commit message consists of a **header**, a **body**, and a **footer**:

```
<type>(<scope>): <subject>

<body>

<footer>
```

The **header** is mandatory and must conform to the format above. The **body** and **footer** are optional.

### Header

The header contains a succinct description of the change:

- **type**: What kind of change this commit contains
- **scope** (optional): What area of the codebase is affected
- **subject**: Short description of the change

Example: `feat(editor): add drag-and-drop slide reordering`

### Type

Must be one of the following:

| Type | Description | Example |
|------|-------------|---------|
| `feat` | A new feature | `feat(auth): add Google OAuth login` |
| `fix` | A bug fix | `fix(editor): resolve slide export crash` |
| `docs` | Documentation only changes | `docs(readme): update setup instructions` |
| `style` | Code style changes (formatting, semicolons, etc.) | `style(components): fix indentation` |
| `refactor` | Code change that neither fixes a bug nor adds a feature | `refactor(utils): simplify color conversion` |
| `perf` | Performance improvement | `perf(slides): optimize rendering speed` |
| `test` | Adding or correcting tests | `test(api): add outline generation tests` |
| `chore` | Changes to build process, dependencies, etc. | `chore(deps): update firebase to v12` |
| `ci` | Changes to CI configuration | `ci(github): add type-check workflow` |
| `revert` | Reverting a previous commit | `revert: feat(editor): add drag-and-drop` |

### Scope

The scope should be the name of the affected module or area:

- `auth` - Authentication (Clerk integration)
- `editor` - Slide editor page and functionality
- `outline` - Outline generation and editing
- `export` - PPTX export functionality
- `ui` - UI components and styling
- `api` - API integrations (Firebase, LLM)
- `config` - Configuration files
- `deps` - Dependencies
- `docs` - Documentation
- `types` - TypeScript types
- `pptx` - PPTX export utilities

### Subject

The subject contains a succinct description of the change:

- Use the imperative, present tense: "change" not "changed" nor "changes"
- Don't capitalize the first letter
- No period (.) at the end
- Keep it under 50 characters when possible

**Good:**
- `feat(editor): add inline image upload`
- `fix(outline): resolve timeout on long prompts`

**Bad:**
- `feat(editor): Added inline image upload` (past tense)
- `feat(editor): Add inline image upload.` (has period)
- `feat(editor): add inline image upload button to the toolbar that allows users to upload images` (too long)

### Body

The body should include the motivation for the change and contrast this with previous behavior:

- Use the imperative, present tense
- Include motivation for the change
- Compare with previous behavior if relevant
- Wrap at 72 characters

Example:
```
feat(editor): add inline image upload

- Implement image upload button in toolbar
- Add Firebase Storage integration
- Update types for image metadata

This allows users to add custom images to their slides
instead of relying solely on AI-generated images.
```

### Footer

The footer should contain any information about **Breaking Changes** and also reference issues that this commit closes.

**Breaking Changes** should start with `BREAKING CHANGE:` followed by a space or two newlines.

Example:
```
feat(api): migrate to new LLM endpoint

BREAKING CHANGE: The VITE_CUSTOM_LLM_ENDPOINT format has changed.
Old format: http://host:port/generate
New format: http://host:port/v1/chat/completions
```

**Referencing Issues**:
```
fix(editor): resolve slide export crash

The export function was failing when slides contained
gradient backgrounds. Added null checks for gradient parsing.

Fixes #456
Closes #123
```

## Examples

### Feature Addition
```
feat(editor): add drag-and-drop slide reordering

Implement drag-and-drop functionality using @dnd-kit/core.
Slides can now be reordered by dragging them in the sidebar.
The new order is automatically saved to Firestore.

- Add DndContext wrapper to editor
- Create SortableSlide component
- Update outline order in database on drop

Closes #234
```

### Bug Fix
```
fix(outline): resolve timeout on long prompts

Increase Gemini API timeout from 10s to 30s to handle
complex presentation topics. Add retry logic with
exponential backoff for transient failures.

Fixes #456
```

### Documentation
```
docs(readme): update setup instructions

Add troubleshooting section for Firebase setup
Include Windows-specific PowerShell commands
Update environment variable descriptions
```

### Refactoring
```
refactor(pptx): extract export utilities to separate module

Move PPTX export functions from editor/index.tsx to
lib/pptx-export/ for better code organization and
reusability.

- Create color-utils.ts for color conversion
- Create element-renderers.ts for shape rendering
- Create export-service.ts for main export logic
- Remove duplicate code from editor
```

### Performance Improvement
```
perf(slides): optimize rendering with virtualization

Implement virtual scrolling for slide list to improve
performance with large presentations. Only render slides
visible in the viewport.

Reduces initial render time by ~60% for 20+ slide decks.
```

## Git Workflow

### Branch Naming

Follow the pattern: `<type>/<description>`

Examples:
- `feature/add-image-upload`
- `fix/outline-generation-timeout`
- `docs/update-readme`
- `refactor/slide-components`

### Commit Frequency

- Commit early and often
- Each commit should represent a single logical change
- Don't commit broken code
- Use `git rebase -i` to clean up history before merging

### Squashing Commits

When preparing a PR, you may be asked to squash commits:

```bash
# Interactive rebase to squash commits
git rebase -i HEAD~5

# Force push after squashing
git push --force-with-lease
```

## Tools

### Commitlint

We recommend using commitlint to validate commit messages:

```bash
# Install commitlint
npm install --save-dev @commitlint/config-conventional @commitlint/cli

# Create commitlint.config.js
module.exports = { extends: ['@commitlint/config-conventional'] };
```

### VS Code Extension

Install the "Conventional Commits" extension for VS Code to get autocomplete and validation.

## Resources

- [Conventional Commits Specification](https://www.conventionalcommits.org/)
- [Angular Commit Message Guidelines](https://github.com/angular/angular/blob/main/CONTRIBUTING.md#commit)
- [How to Write a Git Commit Message](https://chris.beams.io/posts/git-commit/)
