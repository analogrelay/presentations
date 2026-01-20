# Data-Oriented Programming (not OOP)

A TUI presentation exploring the differences between Data-Oriented Programming and Object-Oriented Programming.

## Running the Presentation

```bash
# Install dependencies (from this directory)
bun install

# Run the presentation
bun start

# Or run in dev mode (auto-reload on changes)
bun run dev
```

## Controls

- **→ or SPACE**: Next slide
- **←**: Previous slide
- **Q**: Quit

## Slides

1. Introduction
2. What is DOP?
3. OOP Problems
4. DOP Benefits
5. Example: OOP Style
6. Example: DOP Style
7. Thank You

## Customizing

Edit `index.ts` to modify slides. The `slides` array contains objects with:
- `title`: The slide title
- `content`: Array of content lines

The presentation automatically centers content and includes a progress indicator.
