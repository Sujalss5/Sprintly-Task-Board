# Sprintly architecture and design

## Architecture

- `client/` contains a React single-page interface bundled by Vite.
- `server/` contains the Express API, Mongoose model, repository boundary, validation and error handling.
- Express serves the compiled `dist/` app and `/api/*` routes from one Node process in production and preview.
- MongoDB is configured with `MONGO_URI`; the API stays online without it but reports the unavailable database and returns a clear `503` for data operations.
- `server/app.js` accepts a repository dependency, allowing deterministic route tests without a live database. Production uses the Mongoose repository.

## Design

Three candidate directions considered: (1) editorial paper-and-ink utility (0.08), (2) vivid retro terminal board (0.06), (3) polished neutral workspace with a vivid lime signal color (0.07). Selected: polished neutral workspace with a vivid lime signal color.

- **Design movement:** Contemporary productivity software with restrained editorial typography.
- **Core principles:** Make the next action obvious; keep status and priority legible; favor calm whitespace; ensure responsive controls remain usable.
- **Color philosophy:** Warm near-white and charcoal create a quiet canvas; electric chartreuse marks key actions and active focus; muted status colors differentiate workflow without competing with task titles.
- **Layout paradigm:** A narrow utility rail and compact top bar frame a horizontally flowing three-lane task board, with creation controls above the work surface.
- **Signature elements:** Chartreuse focus accents; outlined status chips; small, monospaced task identifiers.
- **Interaction philosophy:** Fast inline filtering and a focused task form; state changes are explicit and immediately reflected.
- **Animation:** Short opacity/transform transitions only for hover, focus, and dialog entry; respect reduced-motion preferences.
- **Typography system:** System sans-serif for interface and content; compact monospaced labels for identifiers and metadata.
- **Brand essence:** A small, dependable work board for people who want to see what needs attention; clear, nimble, grounded.
- **Brand voice:** Direct and encouraging. Examples: “Make the next step visible.” “Nothing lost in the backlog.”
- **Wordmark & logo:** A simple two-stroke arrow/chevron that suggests forward motion, paired with the lowercase Sprintly name.
- **Signature brand color:** Electric chartreuse `#C5F54A`.
