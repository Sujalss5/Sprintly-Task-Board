# Product requirements

## Problem and audience

A lightweight place for an individual or small team to capture tasks and quickly understand their status and urgency.

## Core workflows

1. Create a task with a required title, optional description, priority and status.
2. Review tasks in Backlog, In progress and Done lanes.
3. Search task titles/descriptions and filter by status or priority.
4. Edit task details or delete a task after a confirmation prompt.
5. Persist changes through an Express API backed by MongoDB.

## Validation and errors

- Trim and require titles; reject overlong titles and descriptions.
- Restrict status and priority to the supported enumerations.
- Return consistent JSON errors and appropriate HTTP status codes.
- Report MongoDB unavailability clearly instead of silently pretending server persistence succeeded.

## Constraints and limitations

- No authentication or multi-user access control in the initial version.
- MongoDB must be provided through `MONGO_URI`; no hosted database is provisioned by the application.
- The Code0 VS Code extension must be used and its actual activities recorded by the developer; this remote workspace cannot operate the user's VS Code extension, so that requirement remains to be completed before claiming compliance.
