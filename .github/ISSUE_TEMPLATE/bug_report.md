---
name: Bug Report
about: Report a bug or unexpected behavior
title: '[BUG] '
labels: bug
assignees: ''
---

## Bug Description

A clear and concise description of what the bug is.

## To Reproduce

Steps to reproduce the behavior:

1. Initialize client with '...'
2. Call method '...'
3. See error

## Expected Behavior

A clear and concise description of what you expected to happen.

## Actual Behavior

What actually happened instead.

## Code Sample

```typescript
// Minimal code sample to reproduce the issue
import { BridgfyClient } from '@bridgfy/sdk';

const client = new BridgfyClient({
  apiKey: 'bfy_...',
});

// Your code here
```

## Error Message

```
Paste the full error message here
```

## Environment

- **SDK Version**: [e.g., 1.0.0]
- **Node.js Version**: [e.g., 18.17.0]
- **Operating System**: [e.g., macOS 14.0, Ubuntu 22.04]
- **Package Manager**: [e.g., npm 9.6.7, yarn 1.22.19]

## Additional Context

Add any other context about the problem here (e.g., network conditions, API rate limits, etc.).

## Possible Solution

If you have ideas on how to fix the issue, please share them here.
