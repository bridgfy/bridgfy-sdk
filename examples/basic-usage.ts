/**
 * Basic Usage Example
 *
 * This example shows the fundamental operations:
 * 1. Creating a deposit intent
 * 2. Simulating a deposit
 * 3. Checking executions
 */

import { BridgfyClient, humanToAtomic, atomicToHuman } from '../src';

async function main() {
  // Initialize client with your API key
  const client = new BridgfyClient({
    apiKey: process.env.BRIDGFY_API_KEY || 'bfy_your_api_key_here',
  });

  const userId = 'example-user-123';
  const destinationAddress = '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8';

  try {
    // 1. Create deposit intent
    console.log('Creating deposit intent...');
    const intent = await client.createDepositIntent({
      userId,
      targetChainId: 137, // Polygon
      targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // USDC on Polygon
      targetAddress: destinationAddress,
    });

    console.log('✅ Deposit intent created!');
    console.log(`   Deposit Address: ${intent.depositAddress}`);
    console.log(`   Target Chain: ${intent.targetChainKey}`);
    console.log(`   Protocol Fee: ${intent.protocolFeeBps / 100}%`);
    console.log(`   Gas Sponsored: ${intent.sponsoredGas}`);

    // 2. Simulate a deposit
    console.log('\nSimulating deposit of 10 USDC from Base...');
    const simulation = await client.simulateDeposit({
      userId,
      fromChainId: 8453, // Base
      fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // USDC on Base
      amountInAtomic: humanToAtomic(10, 6), // 10 USDC
      overrideTargetChainId: 137, // Polygon
      overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // USDC on Polygon
      overrideTargetAddress: destinationAddress,
    });

    const expectedOutput = atomicToHuman(simulation.amountOutExpectedAtomic, 6);
    const gasFee = atomicToHuman(simulation.gasFeeRaw, 6);

    console.log('✅ Simulation complete!');
    console.log(`   Expected Output: ${expectedOutput} USDC`);
    console.log(`   Gas Fee: ${gasFee} USDC`);
    console.log(`   Provider: ${simulation.provider}`);
    console.log(`   Gas Sponsored: ${simulation.gasFeeSkipReason !== 'NONE'}`);

    // 3. Check executions
    console.log('\nFetching execution history...');
    const executions = await client.getExecutions(userId, { limit: 5 });

    if (executions.length === 0) {
      console.log('No executions found for this user yet.');
    } else {
      console.log(`✅ Found ${executions.length} execution(s):`);
      executions.forEach((exec, i) => {
        console.log(`   ${i + 1}. ${exec.id}`);
        console.log(`      Status: ${exec.status}`);
        console.log(`      Route: ${exec.fromChainKey} → ${exec.toChainKey}`);
        console.log(`      Tokens: ${exec.fromTokenSymbol} → ${exec.toTokenSymbol}`);
        if (exec.txHash) {
          console.log(`      TX Hash: ${exec.txHash}`);
        }
      });
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    if (error.details) {
      console.error('   Details:', error.details);
    }
  }
}

main();
