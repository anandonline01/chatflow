# Contributing to ChatFlow

Thank you for your interest in contributing to ChatFlow! This document provides guidelines and instructions for contributing.

## Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/yourusername/chatflow.git
   cd chatflow
   ```

2. **Install Dependencies**
   ```bash
   npm install
   cd server && npm install && cd ..
   ```

3. **Set Up Environment**
   ```bash
   cp .env.example .env
   cp server/.env.example server/.env
   # Edit .env files with your configuration
   ```

4. **Start Development**
   ```bash
   # Terminal 1: Backend
   cd server && npm run dev

   # Terminal 2: Frontend
   npm run dev
   ```

## Code Style

- **TypeScript**: Use strict mode
- **Formatting**: Follow existing code style
- **Naming**: camelCase for variables, PascalCase for components
- **Comments**: Document complex logic

## Commit Messages

Use conventional commits:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Formatting
- `refactor:` Code refactoring
- `test:` Tests
- `chore:` Maintenance

Example: `feat: add document upload progress indicator`

## Pull Request Process

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Update documentation if needed
5. Submit PR with clear description

## Questions?

Contact the development team.

