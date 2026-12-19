# Sprintly — Task Board

Sprintly is a small task board for turning loose work into clear next steps. Create and edit tasks, set priority and workflow status, search or filter the board, and move work between Backlog, In progress and Done.

## Features

- Create, edit and delete tasks with title, description, priority and status.
- Filter by status or priority and search titles/descriptions.
- Responsive three-lane board with clear empty states and lightweight feedback.
- Express JSON API with validation, consistent errors and CRUD endpoints.
- MongoDB persistence through Mongoose when `MONGO_URI` is configured.
- Local demo mode uses browser storage if MongoDB is not configured, and clearly labels that data is local to the current browser.

## Technology

MongoDB, Mongoose, Express 5, Node.js, React 19 and Vite 7.

## Architecture

`client/` is the React interface, `server/` contains the Express app and MongoDB model/repository, and `public/manus-routes.json` declares the app route. Express serves the Vite production build from `dist/` and serves `/api/*` routes from the same Node process. Read [architecture.md](architecture.md) for the design and component boundaries; see [requirements.md](requirements.md) for product requirements and known constraints.

## Prerequisites

- Node.js 20 or newer and npm.
- MongoDB Community Server locally or a MongoDB Atlas database for shared persistence.

## Install and run

```bash
npm install
cp .env.example .env
# Set MONGO_URI in .env to your MongoDB connection string.
npm run build
npm run dev
```

Open `http://localhost:3000`. If `MONGO_URI` is empty or the database cannot be reached, the interface remains usable in **Local demo** mode, and changes are saved only in the current browser's local storage. To verify MongoDB persistence, set a valid URI and restart the server; `GET /api/health` reports the database status. Never commit `.env` or put Atlas credentials into source control.

For frontend-only hot reload during UI development, run `npm run dev:client` in a separate terminal; the standard app workflow builds the client and serves the API and UI together on port 3000.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service and Mongo connection status |
| `GET` | `/api/tasks?q=&status=&priority=` | List and filter tasks |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/:id` | Update task fields |
| `DELETE` | `/api/tasks/:id` | Delete a task |

Tasks accept `title` (required, max 120 characters), `description` (max 600), `status` (`backlog`, `doing`, `done`) and `priority` (`low`, `medium`, `high`).

## Tests and build

```bash
npm test
npm run build
```

The API tests exercise HTTP create/list/filter/update/delete, validation and database-not-configured behavior using an injected in-memory test repository. This avoids writing test records to a real database. A live MongoDB server was not provisioned in this development environment; verify a supplied URI with `/api/health` and a create/read/delete smoke test before relying on shared persistence.

## Demo and screenshots

The running preview is available in the project preview panel while the development environment is active. The seeded Local demo mode makes the board immediately explorable without database credentials. No screenshot has been included in this source submission; capture a screenshot after opening the preview and add it here if the submission portal requires one.

## Code0 AI development experience — completion required

The task requires use of the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0). **This project was built in a remote managed workspace that cannot launch or interact with the user's VS Code extension. I have not used Code0 and do not claim otherwise.** Before submitting, open this repository in VS Code, install/enable Code0, complete several tasks below, independently verify the suggestions, and replace the status and evidence with what actually happened. This section is intentionally a checklist, not a fabricated usage record.

Suggested Code0 activities to perform and document (complete 3–5):

1. Ask Code0 to explain the request flow from the React task form through `/api/tasks` to Mongoose. Independently trace `client/main.jsx`, `server/app.js` and `server/task-model.js`; record one useful insight and confirm it against the code.
2. Ask Code0 to review `validateTask` for edge cases. Independently check empty/whitespace titles, max lengths, invalid enums and partial updates with `npm test`; record the actual result.
3. Ask Code0 to propose or generate an API test for malformed JSON or a missing task. Independently run the added test and verify status code and response body; record the test name and outcome.
4. Ask Code0 to identify a UI accessibility or responsive-layout improvement. Independently inspect the relevant component/styles and test keyboard/mobile behavior; record the accepted change or why it was not used.
5. Ask Code0 to review the MongoDB connection/error handling. Independently verify the no-URI health/API behavior, then verify connection and persistence with your own MongoDB URI if available; do not expose credentials in screenshots or logs.

| Activity | Code0 prompt and help received | Independent verification / outcome |
| --- | --- | --- |
| 1 | Not yet performed — fill in after using Code0. | Not yet verified. |
| 2 | Not yet performed — fill in after using Code0. | Not yet verified. |
| 3 | Not yet performed — fill in after using Code0. | Not yet verified. |

## Known limitations

No authentication, collaboration, per-user data separation or hosted MongoDB provisioning is included. A missing/unreachable MongoDB does not silently masquerade as server persistence: the UI switches to browser-local demo data. The Code0 extension tasks above remain to be completed by a developer with VS Code access.
