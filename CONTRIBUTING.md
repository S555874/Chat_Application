# Contributing to ChatterBox

Thank you for your interest in contributing! Here's how to get started.

---

## Development Setup

1. Fork and clone the repository
2. Follow the setup instructions in [README.md](README.md)
3. Create a new branch for your feature or fix:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Code Style

- **TypeScript** for all source files
- **Prettier** for formatting — config in `.prettierrc`
- **ESLint** for linting — configs in `backend/.eslintrc.json` and `frontend/.eslintrc.json`
- Run linting before committing:
  ```bash
  # Backend
  cd backend && npm run lint:fix

  # Frontend
  cd frontend && npm run lint:fix
  ```

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add group chat creation
fix: resolve socket reconnection issue
docs: update API endpoint table
style: format message component
refactor: extract auth middleware
test: add user model unit tests
chore: update dependencies
```

## Pull Requests

1. Ensure all tests pass: `npm test`
2. Update documentation if needed
3. Keep PRs focused — one feature or fix per PR
4. Fill out the PR template with a clear description

## Reporting Issues

- Use GitHub Issues
- Include steps to reproduce, expected vs actual behaviour
- Attach screenshots for UI issues

---

Thank you for helping make ChatterBox better!
