/**
 * Quick Test Script for Bridgfy SDK
 *
 * Tests all major SDK features without running a server
 * Run with: npx ts-node test-server/quick-test.ts
 */

import { BridgfyClient, humanToAtomic, atomicToHuman, getChainInfo, isValidAddress } from '../src';

// ANSI colors for better output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message: string, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function section(title: string) {
  console.log('\n' + '='.repeat(60));
  log(title, colors.cyan);
  console.log('='.repeat(60));
}

function success(message: string) {
  log(`✓ ${message}`, colors.green);
}

function error(message: string) {
  log(`✗ ${message}`, colors.red);
}

function info(message: string) {
  log(`ℹ ${message}`, colors.blue);
}

async function main() {
  log('\n🧪 Bridgfy SDK Quick Test\n', colors.cyan);

  // Test 1: Client Initialization
  section('1. Client Initialization');
  try {
    const client = new BridgfyClient({
      apiKey: process.env.BRIDGFY_API_KEY || 'bfy_test_key_demo',
      timeout: 30000,
    });
    success('Client initialized successfully');
    info('API Key: ' + (process.env.BRIDGFY_API_KEY ? 'Set from environment' : 'Using demo key'));
  } catch (err: any) {
    error(`Failed to initialize client: ${err.message}`);
    process.exit(1);
  }

  // Test 2: Utility Functions
  section('2. Utility Functions');

  // Test amount conversions
  const testAmount = '10';
  const atomic = humanToAtomic(testAmount, 6);
  const human = atomicToHuman(atomic, 6);

  if (atomic === '10000000' && human === testAmount) {
    success(`Amount conversion: ${testAmount} → ${atomic} → ${human}`);
  } else {
    error(`Amount conversion failed: expected 10000000, got ${atomic}`);
  }

  // Test chain info
  const polygonInfo = getChainInfo(137);
  if (polygonInfo && polygonInfo.name === 'Polygon') {
    success(`Chain info: ${polygonInfo.name} (${polygonInfo.key})`);
  } else {
    error('Failed to get chain info');
  }

  // Test address validation
  const validAddr = '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8';
  const invalidAddr = 'not-an-address';

  if (isValidAddress(validAddr) && !isValidAddress(invalidAddr)) {
    success('Address validation works correctly');
  } else {
    error('Address validation failed');
  }

  // Test 3: SDK Methods (will fail without real API)
  section('3. SDK API Methods');

  const client = new BridgfyClient({
    apiKey: process.env.BRIDGFY_API_KEY || 'bfy_test_key_demo',
  });

  // Health check
  try {
    info('Testing API connection...');
    const isHealthy = await client.healthCheck();
    if (isHealthy) {
      success('API connection successful');
    } else {
      error('API not reachable');
    }
  } catch (err: any) {
    error(`Health check failed: ${err.message}`);
    info('This is expected if using demo API key');
  }

  // Create deposit intent (will fail with demo key)
  if (process.env.BRIDGFY_API_KEY) {
    try {
      info('Creating deposit intent...');
      const intent = await client.createDepositIntent({
        userId: 'test-user-' + Date.now(),
        targetChainId: 137,
        targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
        targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
      });
      success('Deposit intent created');
      info(`Deposit address: ${intent.depositAddress}`);
      info(`Target chain: ${intent.targetChainKey}`);
      info(`Protocol fee: ${intent.protocolFeeBps / 100}%`);
    } catch (err: any) {
      error(`Create deposit intent failed: ${err.message}`);
    }

    // Simulate deposit
    try {
      info('Simulating deposit...');
      const simulation = await client.simulateDeposit({
        userId: 'test-user-' + Date.now(),
        fromChainId: 8453, // Base
        fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // USDC on Base
        amountInAtomic: humanToAtomic(10, 6),
        overrideTargetChainId: 137, // Polygon
        overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // USDC on Polygon
        overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8', // Target wallet
      });
      success('Deposit simulation complete');
      const outputAmount = atomicToHuman(simulation.amountOutExpectedAtomic, 6);
      const gasFee = atomicToHuman(simulation.gasFeeRaw, 6);
      info(`Input: 10 USDC`);
      info(`Expected output: ${outputAmount} USDC`);
      info(`Gas fee: ${gasFee} USDC`);
      info(`Provider: ${simulation.provider}`);
    } catch (err: any) {
      error(`Simulate deposit failed: ${err.message}`);
    }
  } else {
    log('\n⚠️  Skipping API tests - set BRIDGFY_API_KEY to test real API calls', colors.yellow);
  }

  // Test 4: Error Handling
  section('4. Error Handling');

  try {
    // Try to create client with no API key
    new BridgfyClient({
      apiKey: '',
    });
    error('Should have thrown error for empty API key');
  } catch (err: any) {
    success(`Correctly rejected empty API key: ${err.message}`);
  }

  // Test 5: Type Exports
  section('5. TypeScript Types');

  // Just verify types are exported (TypeScript will catch if they're not)
  const testTypes: {
    BridgfyClient: any;
    humanToAtomic: any;
    atomicToHuman: any;
    getChainInfo: any;
    isValidAddress: any;
  } = {
    BridgfyClient,
    humanToAtomic,
    atomicToHuman,
    getChainInfo,
    isValidAddress,
  };

  success('All main exports are available');
  info(`Exported functions: ${Object.keys(testTypes).join(', ')}`);

  // Summary
  section('Summary');
  log('\n✨ Basic SDK tests completed!', colors.green);

  if (!process.env.BRIDGFY_API_KEY) {
    log('\n💡 To test with real API:', colors.yellow);
    console.log('   1. Get your API key from Bridgfy dashboard');
    console.log('   2. Set environment variable:');
    console.log('      export BRIDGFY_API_KEY="bfy_your_api_key"');
    console.log('   3. Run this script again\n');
  } else {
    log('\n✓ API key is set - real API tests were attempted\n', colors.green);
  }

  log('For interactive testing, run the Express server:', colors.cyan);
  console.log('   npm run test:server\n');
}

// Run the tests
main().catch((err) => {
  error(`\nUnexpected error: ${err.message}`);
  console.error(err);
  process.exit(1);
});
