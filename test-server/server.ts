/**
 * Test Express Server for Bridgfy SDK
 *
 * This server demonstrates and tests all SDK functionality
 * Run with: npm run test-server
 */

import express from 'express';
import { BridgfyClient, humanToAtomic, atomicToHuman, getChainInfo } from '../src';

const app = express();
app.use(express.json());

// Initialize SDK client
const client = new BridgfyClient({
  apiKey: process.env.BRIDGFY_API_KEY || 'bfy_test_key_demo',
  baseUrl: 'https://api.bridgfy.xyz', // Use your actual API URL
  timeout: 30000,
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Test SDK health check
app.get('/sdk/health', async (req, res) => {
  try {
    const isHealthy = await client.healthCheck();
    res.json({
      success: true,
      healthy: isHealthy,
      message: isHealthy ? 'SDK connected to API' : 'SDK cannot reach API',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Create deposit intent
app.post('/deposit-intent', async (req, res) => {
  try {
    const { userId, targetChainId, targetTokenAddress, targetAddress } = req.body;

    // Validate inputs
    if (!userId || !targetChainId || !targetTokenAddress || !targetAddress) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: userId, targetChainId, targetTokenAddress, targetAddress',
      });
    }

    const intent = await client.createDepositIntent({
      userId,
      targetChainId,
      targetTokenAddress,
      targetAddress,
    });

    const chainInfo = getChainInfo(targetChainId);

    res.json({
      success: true,
      intent,
      instructions: {
        message: `Send funds to the deposit address below`,
        depositAddress: intent.depositAddress,
        targetChain: chainInfo?.name || 'Unknown',
        protocolFee: `${intent.protocolFeeBps / 100}%`,
        gasSponsored: intent.sponsoredGas,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      details: error.details || null,
    });
  }
});

// Get deposit intent
app.get('/deposit-intent/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const intent = await client.getDepositIntent(userId);

    res.json({
      success: true,
      intent,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message,
    });
  }
});

// Simulate deposit
app.post('/simulate', async (req, res) => {
  try {
    const {
      userId,
      fromChainId,
      fromTokenAddress,
      amount,
      overrideTargetChainId,
      overrideTargetTokenAddress,
      overrideTargetAddress,
    } = req.body;

    if (!userId || !fromChainId || !fromTokenAddress || !amount) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: userId, fromChainId, fromTokenAddress, amount',
      });
    }

    if (!overrideTargetChainId || !overrideTargetTokenAddress || !overrideTargetAddress) {
      return res.status(400).json({
        success: false,
        error:
          'Missing override parameters: overrideTargetChainId, overrideTargetTokenAddress, overrideTargetAddress',
      });
    }

    // Determine decimals based on token address (simplified - in production you'd look this up)
    // Common USDC addresses have 6 decimals, most others have 18
    const usdcAddresses = [
      '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // Base USDC
      '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // Polygon USDC
      '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // Ethereum USDC
    ];
    const decimals = usdcAddresses.some(
      (addr) => addr.toLowerCase() === fromTokenAddress.toLowerCase()
    )
      ? 6
      : 18;
    const amountInAtomic = humanToAtomic(amount, decimals);

    const simulation = await client.simulateDeposit({
      userId,
      fromChainId,
      fromTokenAddress,
      amountInAtomic,
      overrideTargetChainId,
      overrideTargetTokenAddress,
      overrideTargetAddress,
    });

    // Convert back to human-readable for display
    const inputAmount = atomicToHuman(simulation.amountInAtomic, decimals);
    const outputAmount = atomicToHuman(simulation.amountOutExpectedAtomic, decimals);
    const gasFee = atomicToHuman(simulation.gasFeeRaw, decimals);

    const fromChain = getChainInfo(fromChainId);
    const toChain = getChainInfo(simulation.targetChainId);

    res.json({
      success: true,
      simulation: {
        route: {
          from: `${fromChain?.name} (${simulation.fromTokenSymbol})`,
          to: `${toChain?.name} (${simulation.targetTokenSymbol})`,
        },
        amounts: {
          input: `${inputAmount} ${simulation.fromTokenSymbol}`,
          output: `${outputAmount} ${simulation.targetTokenSymbol}`,
          gasFee: `${gasFee} ${simulation.fromTokenSymbol}`,
        },
        provider: simulation.provider,
        policy: simulation.policy,
      },
      raw: simulation,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      details: error.details || null,
    });
  }
});

// Get executions for a user
app.get('/executions/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit, offset, status } = req.query;

    const executions = await client.getExecutions(userId, {
      limit: limit ? parseInt(limit as string) : undefined,
      offset: offset ? parseInt(offset as string) : undefined,
      status: status as any,
    });

    res.json({
      success: true,
      count: executions.length,
      executions: executions.map((exec) => ({
        id: exec.id,
        status: exec.status,
        route: `${exec.fromChainKey} → ${exec.toChainKey}`,
        tokens: `${exec.fromTokenSymbol} → ${exec.toTokenSymbol}`,
        amounts: {
          in: exec.amountIn,
          expectedOut: exec.amountOutExpected,
        },
        txHash: exec.txHash,
        createdAt: exec.createdAt,
        completedAt: exec.completedAt,
      })),
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Get specific execution
app.get('/executions/:userId/:executionId', async (req, res) => {
  try {
    const { userId, executionId } = req.params;

    const execution = await client.getExecution(userId, executionId);

    if (!execution) {
      return res.status(404).json({
        success: false,
        error: 'Execution not found',
      });
    }

    res.json({
      success: true,
      execution,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Poll execution (with timeout for demo)
app.post('/executions/:userId/:executionId/poll', async (req, res) => {
  try {
    const { userId, executionId } = req.params;
    const { timeout = 30000 } = req.body;

    const execution = await client.pollExecution(userId, executionId, {
      interval: 2000,
      timeout: Math.min(timeout, 60000), // Max 60s for HTTP request
      onUpdate: (exec) => {
        console.log(`[POLL UPDATE] ${exec.id}: ${exec.status}`);
      },
    });

    res.json({
      success: true,
      execution,
      finalStatus: execution.status,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Utility: Get supported chains
app.get('/chains', (req, res) => {
  const chains = [1, 137, 8453, 42161, 43114].map((id) => getChainInfo(id));
  res.json({
    success: true,
    chains,
  });
});

// Utility: Convert amounts
app.post('/convert', (req, res) => {
  try {
    const { amount, decimals, direction } = req.body;

    if (!amount || decimals === undefined || !direction) {
      return res.status(400).json({
        success: false,
        error: 'Required: amount, decimals, direction (toAtomic|toHuman)',
      });
    }

    const result =
      direction === 'toAtomic'
        ? humanToAtomic(amount, decimals)
        : atomicToHuman(amount.toString(), decimals);

    res.json({
      success: true,
      input: amount,
      output: result,
      decimals,
      direction,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\n🚀 Bridgfy SDK Test Server running on http://localhost:${PORT}`);
  console.log(`\nAvailable endpoints:`);
  console.log(`  GET  /health                           - Server health check`);
  console.log(`  GET  /sdk/health                       - SDK API connection test`);
  console.log(`  GET  /chains                           - List supported chains`);
  console.log(`  POST /deposit-intent                   - Create deposit intent`);
  console.log(`  GET  /deposit-intent/:userId           - Get deposit intent`);
  console.log(`  POST /simulate                         - Simulate a deposit`);
  console.log(`  GET  /executions/:userId               - Get user executions`);
  console.log(`  GET  /executions/:userId/:executionId  - Get specific execution`);
  console.log(`  POST /executions/:userId/:id/poll      - Poll execution status`);
  console.log(`  POST /convert                          - Convert amounts`);
  console.log(`\nSet BRIDGFY_API_KEY environment variable to test with real API\n`);
});
