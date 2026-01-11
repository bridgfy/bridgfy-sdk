# Security Policy

## Supported Versions

We release patches for security vulnerabilities in the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to: **security@bridgfy.com**

You should receive a response within 48 hours. If for some reason you do not, please follow up via email to ensure we received your original message.

### What to Include

Please include the following information in your report:

- Type of vulnerability
- Full paths of source file(s) related to the vulnerability
- Location of the affected source code (tag/branch/commit or direct URL)
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the vulnerability, including how an attacker might exploit it

### What to Expect

1. **Acknowledgment**: We'll acknowledge receipt of your vulnerability report within 48 hours.

2. **Communication**: We'll keep you informed about our progress in addressing the vulnerability.

3. **Validation**: We'll validate the vulnerability and determine its impact.

4. **Fix Development**: We'll develop and test a fix.

5. **Release**: We'll release a security patch and publicly disclose the vulnerability.

6. **Credit**: We'll credit you for the discovery (unless you prefer to remain anonymous).

## Security Best Practices

When using the Bridgfy SDK, please follow these security best practices:

### API Key Management

- **Never commit API keys** to version control
- **Use environment variables** to store API keys
- **Rotate API keys** regularly
- **Use different API keys** for development, staging, and production
- **Restrict API key permissions** to the minimum required

```typescript
// ✅ Good - Use environment variables
const client = new BridgfyClient({
  apiKey: process.env.BRIDGFY_API_KEY
});

// ❌ Bad - Hard-coded API key
const client = new BridgfyClient({
  apiKey: 'bfy_live_1234567890'
});
```

### Network Security

- Always use HTTPS endpoints (default in SDK)
- Validate SSL certificates
- Implement request timeouts
- Handle network errors gracefully

### Error Handling

- Don't expose sensitive information in error messages
- Log errors securely
- Sanitize user input before logging

```typescript
try {
  const intent = await client.createDepositIntent({...});
} catch (error) {
  // ✅ Good - Log error without exposing API key
  console.error('Failed to create intent:', error.message);
  
  // ❌ Bad - Might expose sensitive data
  console.error('Error:', error);
}
```

### Dependency Security

- Keep dependencies up to date
- Regularly run `npm audit`
- Monitor for security advisories
- Use lock files (`package-lock.json`)

### Data Privacy

- Don't log sensitive user data
- Encrypt sensitive data at rest
- Follow data protection regulations (GDPR, CCPA, etc.)
- Implement proper access controls

## Security Updates

Security updates are released as soon as possible after a vulnerability is confirmed. We recommend:

- **Subscribe** to repository releases
- **Enable Dependabot** alerts
- **Regularly update** to the latest version
- **Review** CHANGELOG.md for security fixes

## Vulnerability Disclosure Policy

We follow a **coordinated disclosure** approach:

1. Security vulnerabilities are privately reported
2. We develop and test a fix
3. We release a security patch
4. We publicly disclose the vulnerability after users have had time to update

**Disclosure Timeline:**
- Day 0: Vulnerability reported
- Day 1-2: Acknowledgment sent
- Day 3-7: Validation and impact assessment
- Day 8-30: Fix development and testing
- Day 31+: Patch release and public disclosure

## Known Security Limitations

The Bridgfy SDK:

- Requires a secure connection to the API (HTTPS)
- Depends on the security of your API key
- Does not provide end-to-end encryption of data
- Relies on the security of underlying Node.js and npm ecosystem

## Contact

- **Security Email**: security@bridgfy.com
- **General Support**: support@bridgfy.com
- **Documentation**: https://docs.bridgfy.com

## Recognition

We maintain a security hall of fame for researchers who responsibly disclose vulnerabilities:

<!-- Security Researchers will be listed here -->

Thank you for helping keep Bridgfy SDK and our users safe!
