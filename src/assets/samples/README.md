# Pose Match Gallery (`src/assets/samples/`)

Organize meme and pose reference images into category subfolders:

- `solo/` - Single-person poses (1 subject)
- `duo/` - Two-person poses (2 subjects / couples & friends)
- `trio/` - Three-person poses (3 subjects)
- `group/` - Multi-person / squad poses (4+ subjects)

Drop any `.jpg`, `.jpeg`, `.png`, or `.webp` image into the matching subfolder. Boothera automatically discovers every image via Vite `import.meta.glob` and formats filenames into display labels (e.g. `solo/monkey-idea-point.jpg` -> `Monkey Idea Point`).
