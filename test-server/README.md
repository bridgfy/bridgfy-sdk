# Bridgfy SDK Test Server

A simple Express server to test and demonstrate Bridgfy SDK functionality.

## Quick Start

```bash
# Install dependencies
cd test-server
npm install

# Run the server
npm start

# Or with hot reload
npm run dev
```

## Testing with Real API

Set your API key as an environment variable:

```bash
export BRIDGFY_API_KEY="bfy_your_api_key_here"
npm start
```

## Available Endpoints

### 1. Health Checks

**Server Health:**
```bash
curl http://localhost:3000/health
```

**SDK API Connection:**
```bash
curl http://localhost:3000/sdk/health
```

### 2. Create Deposit Intent

```bash
curl -X POST http://localhost:3000/deposit-intent \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-123",
    "targetChainId": 137,
    "targetTokenAddress": "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
    "targetAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb8"
  }'
```

### 3. Get Deposit Intent

```bash
curl http://localhost:3000/deposit-intent/test-user-123
```

### 4. Simulate Deposit

```bash
curl -X POST http://localhost:3000/simulate \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-123",
    "fromChainId": 8453,
    "fromTokenAddress": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    "amount": "10",
    "overrideTargetChainId": 137,
    "overrideTargetTokenAddress": "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
    "overrideTargetAddress": "0x742D35cC6634C0532925A3b844bc9E7595f0BEb8"
  }'
```

### 5. Get User Executions

```bash
# All executions
curl http://localhost:3000/executions/test-user-123

# With pagination
curl "http://localhost:3000/executions/test-user-123?limit=10&offset=0"

# Filter by status
curl "http://localhost:3000/executions/test-user-123?status=SUCCESS"
```

### 6. Get Specific Execution

```bash
curl http://localhost:3000/executions/test-user-123/exec_abc123
```

### 7. Poll Execution Status

```bash
curl -X POST http://localhost:3000/executions/test-user-123/exec_abc123/poll \
  -H "Content-Type: application/json" \
  -d '{"timeout": 30000}'
```

### 8. Utility Endpoints

**Get Supported Chains:**
```bash
curl http://localhost:3000/chains
```

**Convert Amounts:**
```bash
# Human to Atomic
curl -X POST http://localhost:3000/convert \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 10,
    "decimals": 6,
    "direction": "toAtomic"
  }'

# Atomic to Human
curl -X POST http://localhost:3000/convert \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "10000000",
    "decimals": 6,
    "direction": "toHuman"
  }'
```

## Testing with Postman

Import this into Postman for easy testing:

```json
{
  "info": {
    "name": "Bridgfy SDK Test Server",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    },
    {
      "key": "userId",
      "value": "test-user-123"
    }
  ]
}
```

## Example Flow

1. **Check SDK connection:**
   ```bash
   curl http://localhost:3000/sdk/health
   ```

2. **Create deposit intent:**
   ```bash
   curl -X POST http://localhost:3000/deposit-intent \
     -H "Content-Type: application/json" \
     -d '{"userId":"user-123","targetChainId":137,"targetTokenAddress":"0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174","targetAddress":"0x742D35cC6634C0532925A3b844bc9E7595f0BEb8"}'
   ```

3. **Simulate a deposit:**
   ```bash
   curl -X POST http://localhost:3000/simulate \
     -H "Content-Type: application/json" \
     -d '{"userId":"user-123","fromChainId":8453,"fromTokenAddress":"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913","amount":"10","overrideTargetChainId":137,"overrideTargetTokenAddress":"0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174","overrideTargetAddress":"0x742D35cC6634C0532925A3b844bc9E7595f0BEb8"}'
   ```

4. **Check executions:**
   ```bash
   curl http://localhost:3000/executions/user-123
   ```

## Testing with Mock API

If you don't have a real API key, the server will still run but API calls will fail. You can:

1. Test utility endpoints (chains, convert)
2. Test the error handling
3. Modify the code to use mock responses

## Environment Variables

- `BRIDGFY_API_KEY` - Your Bridgfy API key
- `PORT` - Server port (default: 3000)

## Next Steps

- Add your real API endpoint URL in `server.ts`
- Set your API key
- Test all endpoints
- Monitor console logs for SDK behavior
- Check response formats and error handling
