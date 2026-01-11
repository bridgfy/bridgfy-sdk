# Changelog

All notable changes to the Bridgfy SDK will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-04

### Added
- Initial release of Bridgfy SDK
- `BridgfyClient` class for API interactions
- Deposit intent creation and management
- Deposit simulation with fee preview
- Execution tracking and history
- Automatic polling for execution status
- Wait for new executions
- Comprehensive TypeScript types and interfaces
- Utility functions for common operations:
  - `atomicToHuman` - Convert atomic units to human-readable
  - `humanToAtomic` - Convert human-readable to atomic units
  - `getTokenDecimals` - Get decimals for common tokens
  - `getChainInfo` - Get chain information by ID
  - `getExplorerUrl` - Generate block explorer URLs
  - Status checking helpers
  - Address and chain ID validation
- Custom error classes:
  - `BridgfyApiError` - API errors with detailed information
  - `BridgfyConfigError` - Configuration errors
  - `BridgfyNetworkError` - Network errors
  - `BridgfyTimeoutError` - Timeout errors
- Constants for supported chains and tokens
- Complete documentation with examples
- Quick start guide
- Example files demonstrating common use cases

### Features
- Full TypeScript support with complete type definitions
- Promise-based async/await API
- Automatic retry handling for failed executions
- Configurable polling intervals and timeouts
- Real-time status updates via callbacks
- Support for all Bridgfy-supported chains (Ethereum, Polygon, Base, Arbitrum, Avalanche)
- Environment-based configuration
- Comprehensive error handling and validation

[1.0.0]: https://github.com/bridgfy/bridgfy-backend/releases/tag/sdk-v1.0.0
