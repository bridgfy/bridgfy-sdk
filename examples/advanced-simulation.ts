/**
 * Advanced Simulation Example
 *
 * This example shows how to:
 * 1. Compare routes across different chains
 * 2. Find the best route for a user
 * 3. Calculate minimum deposit amounts
 */

import {
  BridgfyClient,
  humanToAtomic,
  atomicToHuman,
  ChainId,
  BridgfyApiError,
  CHAINS,
} from '../src';

async function main() {
  const client = new BridgfyClient({
    apiKey: process.env.BRIDGFY_API_KEY || 'bfy_your_api_key_here',
  });

  const userId = 'example-user-123';

  try {
    // 1. Compare routes across different destination chains
    console.log('Comparing routes across different chains...\n');

    const fromChainId = 8453; // Base
    const fromToken = 'USDC';
    const amount = '10000000'; // 10 USDC

    const destinationChains = [
      ChainId.Ethereum,
      ChainId.Polygon,
      ChainId.Arbitrum,
      ChainId.Avalanche,
    ];

    const simulations: Array<{
      chain: string;
      chainKey: string;
      output: string;
      gasFee: string;
      provider: string;
      simulation: any;
    }> = [];

    for (const targetChainId of destinationChains) {
      try {
        const simulation = await client.simulateDeposit({
          userId,
          fromChainId,
          fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // USDC on Base
          amountInAtomic: amount,
          overrideTargetChainId: targetChainId,
          overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // Use appropriate USDC address
          overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8', // Target wallet
        });

        simulations.push({
          chain: CHAINS[targetChainId].name,
          chainKey: simulation.targetChainKey,
          output: atomicToHuman(simulation.amountOutExpectedAtomic, 6),
          gasFee: atomicToHuman(simulation.gasFeeRaw, 6),
          provider: simulation.provider,
          simulation,
        });
      } catch (error) {
        if (error instanceof BridgfyApiError) {
          console.log(`   ⚠️  ${CHAINS[targetChainId].name}: ${error.message}`);
        }
      }
    }

    // Sort by best output
    simulations.sort((a, b) => parseFloat(b.output) - parseFloat(a.output));

    console.log('✅ Route comparison:\n');
    simulations.forEach((sim, i) => {
      console.log(`   ${i + 1}. ${sim.chain}`);
      console.log(`      Output: ${sim.output} USDC`);
      console.log(`      Gas Fee: ${sim.gasFee} USDC`);
      console.log(`      Provider: ${sim.provider}`);
      console.log('');
    });

    if (simulations.length > 0) {
      console.log(
        `🏆 Best route: ${simulations[0].chain} with ${simulations[0].output} USDC output\n`
      );
    }

    // 2. Find minimum deposit amount
    console.log('Finding minimum viable deposit amount...\n');

    let minAmount = 1; // Start with 1 USDC
    let viable = false;

    while (minAmount <= 100 && !viable) {
      try {
        await client.simulateDeposit({
          userId,
          fromChainId: 8453,
          fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // USDC on Base
          amountInAtomic: humanToAtomic(minAmount, 6),
          overrideTargetChainId: 137, // Polygon
          overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // USDC on Polygon
          overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8', // Target wallet
        });

        viable = true;
        console.log(`✅ Minimum deposit: ${minAmount} USDC\n`);
      } catch (error) {
        if (
          error instanceof BridgfyApiError &&
          error.details?.errorCode === 'FAILED_INSUFFICIENT_AFTER_FEES'
        ) {
          minAmount += 0.5; // Increment by 0.5 USDC
        } else {
          throw error; // Other error, re-throw
        }
      }
    }

    // 3. Detailed fee breakdown for optimal route
    if (simulations.length > 0) {
      console.log('Detailed fee breakdown for best route:\n');

      const best = simulations[0].simulation;
      const input = atomicToHuman(best.amountInAtomic, 6);
      const output = atomicToHuman(best.amountOutExpectedAtomic, 6);
      const gasFee = atomicToHuman(best.gasFeeRaw, 6);
      const forSwap = atomicToHuman(best.amountForSwapAtomic, 6);

      // Calculate protocol fee
      const inputNum = parseFloat(input);
      const forSwapNum = parseFloat(forSwap);
      const gasFeeNum = parseFloat(gasFee);
      const protocolFee = (inputNum - forSwapNum - gasFeeNum).toFixed(6);

      console.log(`   Input Amount: ${input} USDC`);
      console.log(`   Protocol Fee: ${protocolFee} USDC`);
      console.log(`   Gas Fee: ${gasFee} USDC`);
      console.log(`   Amount for Swap: ${forSwap} USDC`);
      console.log(`   Expected Output: ${output} USDC`);
      console.log(`   Bridge/Swap Fee: ${(forSwapNum - parseFloat(output)).toFixed(6)} USDC`);
      console.log('');

      // Calculate total fees
      const totalFees = (inputNum - parseFloat(output)).toFixed(6);
      const feePercentage = ((parseFloat(totalFees) / inputNum) * 100).toFixed(2);

      console.log(`   Total Fees: ${totalFees} USDC (${feePercentage}%)`);
      console.log(`   Slippage Tolerance: ${best.policy.slippageBps / 100}%`);
      console.log(`   Max Duration: ${best.policy.maxDurationSeconds}s`);
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    if (error.details) {
      console.error('   Details:', error.details);
    }
  }
}

main();
