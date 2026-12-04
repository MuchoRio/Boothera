# Sample Match Gallery (`src/assets/samples/`)

Organize meme and pose reference images into category subfolders:

- `solo/` - Single-person poses (1 subject)
- `duo/` - Two-person poses (couples / friends)
- `group/` - Multi-person / squad poses (3+ people)

Drop any `.jpg`, `.jpeg`, `.png`, or `.webp` image into the matching subfolder. Half-Booth automatically discovers every image via Vite `import.meta.glob` and formats filenames into display labels (e.g. `solo/monkey-idea-point.jpg` -> `Monkey Idea Point`).
