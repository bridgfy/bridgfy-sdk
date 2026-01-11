# Contributing to Bridgfy SDK

Thank you for your interest in contributing to the Bridgfy SDK! We welcome contributions from the community.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Testing](#testing)
- [Submitting Changes](#submitting-changes)
- [Coding Standards](#coding-standards)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct. Please be respectful and professional in all interactions.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/bridgfy-sdk.git
   cd bridgfy-sdk
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/bridgfy/bridgfy-sdk.git
   ```

## Development Setup

### Prerequisites

- Node.js >= 14.0.0
- npm >= 7.0.0

### Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test
```

### Available Scripts

- `npm run build` - Build TypeScript
- `npm run dev` - Watch mode for development
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check formatting
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage

## Making Changes

### 1. Create a Branch

```bash
git checkout -b feature/my-new-feature
# or
git checkout -b fix/my-bug-fix
```

Branch naming conventions:

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation changes
- `refactor/` - Code refactoring
- `test/` - Test improvements
- `chore/` - Maintenance tasks

### 2. Make Your Changes

- Write clean, maintainable code
- Follow the existing code style
- Add/update tests for your changes
- Update documentation as needed

### 3. Commit Your Changes

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat: add new deposit simulation option"
git commit -m "fix: correct timeout handling in polling"
git commit -m "docs: update README with new examples"
```

Commit types:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

## Testing

### Writing Tests

- Write tests for all new features
- Update tests when modifying existing features
- Aim for 80%+ code coverage
- Use descriptive test names

Test file structure:

```typescript
describe('FeatureName', () => {
  describe('methodName', () => {
    it('should do something specific', () => {
      // Arrange
      // Act
      // Assert
    });
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- client.test.ts
```

### Coverage Requirements

- Minimum coverage: 80%
- All new code must include tests
- PRs that reduce coverage will not be merged

## Submitting Changes

### 1. Keep Your Branch Updated

```bash
git fetch upstream
git rebase upstream/main
```

### 2. Run Quality Checks

Before submitting, ensure:

```bash
# Linting passes
npm run lint

# Formatting is correct
npm run format:check

# Tests pass
npm test

# Build succeeds
npm run build
```

### 3. Push to Your Fork

```bash
git push origin feature/my-new-feature
```

### 4. Create Pull Request

1. Go to the repository on GitHub
2. Click "New Pull Request"
3. Select your branch
4. Fill out the PR template completely
5. Link any related issues
6. Request review

### PR Requirements

- [ ] All tests pass
- [ ] Code coverage maintained/improved
- [ ] Linting passes
- [ ] Documentation updated
- [ ] CHANGELOG.md updated (for notable changes)
- [ ] PR template filled out completely

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Provide proper type annotations
- Avoid `any` types when possible
- Use interfaces for public APIs

### Style Guide

We use ESLint and Prettier for code style:

- Single quotes for strings
- 2 spaces for indentation
- Semicolons required
- 100 character line length
- Trailing commas in ES5+ contexts

### Documentation

- Use JSDoc comments for public APIs
- Include `@param`, `@returns`, `@throws` tags
- Provide usage examples in comments
- Keep README.md up to date

Example:

````typescript
/**
 * Create a deposit intent for a user
 *
 * @param request - Deposit intent configuration
 * @returns Created deposit intent with unique address
 * @throws {BridgfyApiError} If API request fails
 *
 * @example
 * ```typescript
 * const intent = await client.createDepositIntent({
 *   userId: 'user-123',
 *   targetChainId: 137,
 *   targetTokenAddress: '0x...',
 *   targetAddress: '0x...'
 * });
 * ```
 */
async createDepositIntent(request: CreateDepositIntentRequest): Promise<DepositIntent>
````

## Reporting Bugs

Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md):

1. Clear description of the bug
2. Steps to reproduce
3. Expected vs actual behavior
4. Code sample
5. Environment details
6. Error messages

## Suggesting Features

Use the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md):

1. Clear description of the feature
2. Use case explanation
3. Proposed API design
4. Alternatives considered

## Questions?

- Open a [Discussion](https://github.com/bridgfy/bridgfy-sdk/discussions)
- Check existing [Issues](https://github.com/bridgfy/bridgfy-sdk/issues)
- Contact: support@bridgfy.xyz

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
