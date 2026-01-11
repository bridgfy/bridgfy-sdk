#!/bin/bash

# Pre-publish verification script
# Run this before publishing to npm

set -e  # Exit on any error

echo "🔍 Pre-Publication Verification"
echo "================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: package.json not found. Run from project root.${NC}"
    exit 1
fi

# Step 1: Check for uncommitted changes
echo "1️⃣  Checking for uncommitted changes..."
if [[ -n $(git status -s) ]]; then
    echo -e "${YELLOW}⚠️  Warning: You have uncommitted changes${NC}"
    git status -s
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo -e "${GREEN}✓ No uncommitted changes${NC}"
fi
echo ""

# Step 2: Run linter
echo "2️⃣  Running linter..."
if npm run lint; then
    echo -e "${GREEN}✓ Linting passed${NC}"
else
    echo -e "${RED}❌ Linting failed${NC}"
    exit 1
fi
echo ""

# Step 3: Run tests
echo "3️⃣  Running tests..."
if npm test; then
    echo -e "${GREEN}✓ All tests passed${NC}"
else
    echo -e "${RED}❌ Tests failed${NC}"
    exit 1
fi
echo ""

# Step 4: Check coverage
echo "4️⃣  Checking coverage..."
if npm run test:coverage > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Coverage requirements met${NC}"
else
    echo -e "${RED}❌ Coverage check failed${NC}"
    exit 1
fi
echo ""

# Step 5: Build
echo "5️⃣  Building project..."
if npm run build; then
    echo -e "${GREEN}✓ Build successful${NC}"
else
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
fi
echo ""

# Step 6: Check dist contents
echo "6️⃣  Verifying dist/ contents..."
if [ -d "dist" ] && [ -f "dist/index.js" ] && [ -f "dist/index.d.ts" ]; then
    echo -e "${GREEN}✓ Build artifacts present${NC}"
    echo "   Files in dist/:"
    ls -lh dist/ | grep -E '\.(js|d\.ts)$' | wc -l | xargs echo "   Total files:"
else
    echo -e "${RED}❌ Missing required build artifacts${NC}"
    exit 1
fi
echo ""

# Step 7: Check package size
echo "7️⃣  Checking package size..."
SIZE=$(npm pack --dry-run 2>&1 | grep "package size" | awk '{print $3}')
if [ ! -z "$SIZE" ]; then
    echo -e "${GREEN}✓ Package size: $SIZE${NC}"
    # Warn if larger than 100KB
    if [[ "$SIZE" == *"MB"* ]] || [[ "${SIZE%.*}" -gt 100 ]]; then
        echo -e "${YELLOW}⚠️  Warning: Package is quite large${NC}"
    fi
else
    echo "   (Size check skipped)"
fi
echo ""

# Step 8: Verify package contents
echo "8️⃣  Verifying package contents..."
echo "   Running: npm pack --dry-run"
npm pack --dry-run 2>&1 | grep "npm notice" | head -20
echo ""

# Step 9: Security audit
echo "9️⃣  Running security audit..."
if npm audit --audit-level=high; then
    echo -e "${GREEN}✓ No high/critical vulnerabilities${NC}"
else
    echo -e "${YELLOW}⚠️  Security issues found (check above)${NC}"
fi
echo ""

# Success summary
echo ""
echo "================================"
echo -e "${GREEN}✅ All pre-publish checks passed!${NC}"
echo "================================"
echo ""
echo "Ready to publish. Next steps:"
echo ""
echo "1. Update version in package.json:"
echo "   npm version patch|minor|major"
echo ""
echo "2. Update CHANGELOG.md with changes"
echo ""
echo "3. Commit and tag:"
echo "   git add ."
echo "   git commit -m 'chore: release vX.X.X'"
echo "   git tag vX.X.X"
echo "   git push origin main --tags"
echo ""
echo "4. Publish to npm:"
echo "   npm publish --access public"
echo ""
echo "Or create a GitHub Release to trigger automatic publishing."
echo ""
