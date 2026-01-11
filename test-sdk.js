/**
 * Quick SDK Test
 * 
 * This script verifies the SDK loads correctly and basic functionality works.
 * Run with: node test-sdk.js
 */

const { 
  BridgfyClient, 
  humanToAtomic, 
  atomicToHuman,
  getTokenDecimals,
  getChainInfo,
  isValidAddress,
  ChainId,
  CHAINS
} = require('./dist/index');

console.log('🧪 Testing Bridgfy SDK...\n');

// Test 1: Client initialization
console.log('1. Testing client initialization...');
try {
  const client = new BridgfyClient({
    apiKey: 'bfy_test_key_12345'
  });
  console.log('   ✅ Client created successfully');
} catch (error) {
  console.log('   ❌ Error:', error.message);
}

// Test 2: Invalid API key format
console.log('\n2. Testing API key validation...');
try {
  const client = new BridgfyClient({
    apiKey: 'invalid_key'
  });
  console.log('   ❌ Should have thrown error');
} catch (error) {
  console.log('   ✅ Correctly rejected invalid API key');
}

// Test 3: Utility functions
console.log('\n3. Testing utility functions...');

// humanToAtomic
const atomic = humanToAtomic(10, 6);
console.log(`   humanToAtomic(10, 6) = "${atomic}"`);
console.log(`   ✅ Expected "10000000": ${atomic === '10000000' ? 'PASS' : 'FAIL'}`);

// atomicToHuman
const human = atomicToHuman('10000000', 6);
console.log(`   atomicToHuman("10000000", 6) = "${human}"`);
console.log(`   ✅ Expected "10": ${human === '10' ? 'PASS' : 'FAIL'}`);

// getTokenDecimals
const decimals = getTokenDecimals('USDC');
console.log(`   getTokenDecimals("USDC") = ${decimals}`);
console.log(`   ✅ Expected 6: ${decimals === 6 ? 'PASS' : 'FAIL'}`);

// getChainInfo
const chain = getChainInfo(137);
console.log(`   getChainInfo(137) = ${chain?.name}`);
console.log(`   ✅ Expected "Polygon": ${chain?.name === 'Polygon' ? 'PASS' : 'FAIL'}`);

// isValidAddress
const validAddr = isValidAddress('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb8');
const invalidAddr = isValidAddress('not-an-address');
console.log(`   isValidAddress(valid) = ${validAddr}`);
console.log(`   isValidAddress(invalid) = ${invalidAddr}`);
console.log(`   ✅ Address validation: ${validAddr && !invalidAddr ? 'PASS' : 'FAIL'}`);

// Test 4: Constants
console.log('\n4. Testing constants...');
console.log(`   ChainId.Polygon = ${ChainId.Polygon}`);
console.log(`   ✅ Expected 137: ${ChainId.Polygon === 137 ? 'PASS' : 'FAIL'}`);

console.log(`   Number of supported chains: ${Object.keys(CHAINS).length}`);
console.log(`   ✅ Expected 5: ${Object.keys(CHAINS).length === 5 ? 'PASS' : 'FAIL'}`);

// Test 5: Types are exported
console.log('\n5. Testing exports...');
const expectedExports = [
  'BridgfyClient',
  'BridgfyApiError',
  'humanToAtomic',
  'atomicToHuman',
  'ChainId',
  'CHAINS'
];

const allExported = expectedExports.every(exp => require('./dist/index')[exp] !== undefined);
console.log(`   All main exports available: ${allExported ? '✅ PASS' : '❌ FAIL'}`);

console.log('\n✨ SDK basic tests complete!\n');
console.log('To test with real API:');
console.log('  1. Set BRIDGFY_API_KEY environment variable');
console.log('  2. Run: node examples/basic-usage.js');
