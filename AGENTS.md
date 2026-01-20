# AGENTS.md

This file provides guidance for AI agents working in this repository.

## Repository Overview

A monorepo for presentations, supporting:

- **Web-based presentations** using reveal.js + TypeScript
- **Terminal UI (TUI) presentations** using TypeScript + Node.js

Each presentation lives in its own subdirectory, with shared tooling at the root level.

## Tech Stack

- **Language**: TypeScript
- **Runtime**: Bun
- **Package Manager**: Bun (`bun install`, `bun add`, etc.)
- **Web Presentations**: reveal.js
- **TUI Presentations**: Custom TypeScript/Node.js apps (framework may be extracted later)

## Project Structure

```
presentations/
├── AGENTS.md
├── package.json          # Root workspace config and shared dependencies
├── <presentation-name>/  # Individual presentation directories
│   ├── package.json
│   └── ...
└── shared/               # Shared tooling (when extracted)
```

## Development Commands

```bash
# Install dependencies
bun install

# Run linting
bun run lint

# Run formatting
bun run format

# Run tests
bun test
```

## Code Style

### TypeScript

- Use ESLint + Prettier for linting and formatting
- Follow common TypeScript conventions
- Run `bun run lint` and `bun run format` before committing

### Testing

- Use Bun's built-in test runner (`bun test`)
- Write tests for shared tooling code
- Test files should be colocated with source files or in a `__tests__` directory

## Commit Messages

Use [Conventional Commits](https://www.conventionalcommits.org/) format:

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

Examples:

```
feat: add new reveal.js presentation template
fix: resolve TUI rendering issue on narrow terminals
docs: update README with setup instructions
```

## Agent Guidelines

1. **Before making changes**: Run existing tests to establish baseline
2. **After making changes**: Run linting, formatting, and tests
3. **Shared code**: Always include tests when modifying shared tooling
4. **Presentations**: Individual presentations may not need tests unless they contain reusable logic
5. **Dependencies**: Use `bun add` to add new dependencies
