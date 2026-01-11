/**
 * Polling Example
 * 
 * This example demonstrates how to:
 * 1. Wait for a new execution
 * 2. Poll until it completes
 * 3. Handle different status outcomes
 */

import { BridgfyClient, getStatusMessage, getExplorerUrl } from '../src';

async function main() {
  const client = new BridgfyClient({
    apiKey: process.env.BRIDGFY_API_KEY || 'bfy_your_api_key_here'
  });

  const userId = 'example-user-123';

  try {
    console.log('Waiting for new execution...');
    console.log('(This simulates waiting after a user sends a deposit)\n');

    // Wait for a new execution to be detected
    const execution = await client.waitForExecution(userId, {
      timeout: 120000, // 2 minutes
      interval: 3000, // Check every 3 seconds
      onUpdate: (exec) => {
        console.log(`📡 New execution detected: ${exec.id}`);
        console.log(`   Status: ${exec.status}`);
      }
    });

    console.log('\n✅ Execution detected, now polling for completion...\n');

    // Poll until the execution completes
    const completed = await client.pollExecution(userId, execution.id, {
      timeout: 300000, // 5 minutes
      interval: 5000, // Check every 5 seconds
      onUpdate: (exec) => {
        const message = getStatusMessage(exec.status, exec.retryable, exec.retryCount);
        console.log(`⏱️  ${new Date().toLocaleTimeString()} - ${message}`);
        
        if (exec.txHash) {
          const explorerUrl = getExplorerUrl(exec.fromChainId, exec.txHash);
          console.log(`   🔗 View on explorer: ${explorerUrl}`);
        }
      }
    });

    console.log('\n' + '='.repeat(60));
    
    // Handle final status
    if (completed.status === 'SUCCESS') {
      console.log('✅ TRANSFER SUCCESSFUL!');
      console.log(`   From: ${completed.fromTokenSymbol} on ${completed.fromChainKey}`);
      console.log(`   To: ${completed.toTokenSymbol} on ${completed.toChainKey}`);
      console.log(`   Amount In: ${completed.amountIn}`);
      console.log(`   Amount Out: ${completed.amountOutExpected}`);
      console.log(`   Completed: ${completed.completedAt}`);
      
      if (completed.txHash) {
        const explorerUrl = getExplorerUrl(completed.fromChainId, completed.txHash);
        console.log(`   Transaction: ${explorerUrl}`);
      }
    } else {
      console.log('❌ TRANSFER FAILED');
      console.log(`   Status: ${completed.status}`);
      console.log(`   Error Code: ${completed.lastErrorCode}`);
      console.log(`   Error Message: ${completed.lastErrorMessage}`);
      
      if (completed.retryable) {
        console.log(`   Retry Count: ${completed.retryCount}`);
        console.log('   Note: System will automatically retry');
      }
    }

    console.log('='.repeat(60));

  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    if (error.name === 'BridgfyTimeoutError') {
      console.error('   The operation timed out. The execution may still be processing.');
    }
  }
}

main();
