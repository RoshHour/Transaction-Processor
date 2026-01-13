# Exponent Transaction Processing System

A TypeScript-based transaction processing and statement generation system built with Next.js and MongoDB. This system handles credit card transaction processing with idempotency support and provides merchant statement generation capabilities.

## Overview

This project provides two main APIs:
1. **Transaction Processing API** - Processes credit card transactions with merchant data
2. **Statement Generation API** - Retrieves transaction history for specific merchants

The system is designed to be type-safe, scalable, and follows modern best practices including schema validation with Zod and repository pattern for data access.

## Features

- ✅ **Idempotent Transaction Processing** - Prevents duplicate transactions using idempotency keys
- ✅ **Type-Safe** - Full TypeScript coverage with strict type checking
- ✅ **Schema Validation** - Request validation using Zod
- ✅ **Repository Pattern** - Clean separation of data access logic
- ✅ **MongoDB Integration** - Scalable NoSQL database with Mongoose
- ✅ **Mock Payment Service** - Simulates payment processing with configurable success rates
- ✅ **Merchant Management** - Automatic merchant and address lookup/creation

## Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (with strict mode)
- **Database**: MongoDB with Mongoose ODM
- **Validation**: Zod
- **Runtime**: Node.js

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB instance (local or remote)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd exponent-tx
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
MONGODB_URI=mongodb://localhost:27017/exponent-tx
```

4. Run the development server:
```bash
npm run dev
```

The server will start at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm start
```

## API Documentation

### 1. Transaction Processing API

**Endpoint**: `POST /api/webhooks/transactions`

**Purpose**: Processes credit card transactions for merchants. This endpoint handles the complete transaction lifecycle including merchant lookup/creation, idempotency checks, and payment processing.

#### How It Works

1. **Validation**: Validates incoming request data using Zod schema
2. **Merchant Lookup**: Finds or creates the merchant's address and merchant record
3. **Idempotency Check**: Checks if transaction with same ID and card ID already exists
4. **Transaction Creation**: Creates a pending transaction record
5. **Payment Processing**: Calls mock payment service to process the transaction
6. **Status Update**: Updates transaction status based on payment result
7. **Response**: Returns approval status

#### Request Format

```json
{
  "id": "transaction_123",
  "card_id": "card_123",
  "amount": 100,
  "currency": "usd",
  "merchant_data": {
    "category": "7623",
    "address": {
      "line_1": "123 main st",
      "line_2": "Unit 1",
      "city": "New York",
      "state": "NY",
      "country": "US"
    }
  }
}
```

**Field Descriptions**:
- `id` (string, required): Unique transaction identifier (used for idempotency)
- `card_id` (string, required): Card identifier
- `amount` (number, required): Transaction amount in cents (e.g., 100 = $1.00)
- `currency` (string, required): Currency code - either "usd" or "eur"
- `merchant_data.category` (string, required): 4-digit merchant category code (e.g., "0763", "7623")
- `merchant_data.address` (object, required): Merchant's physical address

#### Response Format

**Success or Failure** (Both return 200 status):
```json
{ "approved": true }
```
or
```json
{ "approved": false }
```

The `approved` field indicates whether the transaction was successfully processed.

#### Example Usage

```bash
curl -X POST http://localhost:3000/api/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "id": "tx_001",
    "card_id": "card_001",
    "amount": 5000,
    "currency": "usd",
    "merchant_data": {
      "category": "5411",
      "address": {
        "line_1": "456 Oak Ave",
        "line_2": "Suite 200",
        "city": "San Francisco",
        "state": "CA",
        "country": "US"
      }
    }
  }'
```

#### Idempotency

The API uses a combination of `id` (transaction ID) and `card_id` to ensure idempotency. If a request with the same ID and card ID is received multiple times, the API returns the result of the original transaction without reprocessing.

---

### 2. Statement Generation API

**Endpoint**: `GET /api/statement`

**Purpose**: Retrieves all transactions for a specific merchant, optionally filtered by date range. This is useful for generating merchant statements, reports, or reconciliation.

#### How It Works

1. **Validation**: Validates query parameters using Zod schema
2. **Merchant Lookup**: Finds the merchant based on category and address
3. **Transaction Query**: Retrieves all transactions for the merchant
4. **Date Filtering**: Optionally filters by start and end date
5. **Response**: Returns array of transaction records

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `category` | string | Yes | 4-digit merchant category code |
| `address1` | string | Yes | Merchant address line 1 |
| `address2` | string | No | Merchant address line 2 |
| `city` | string | Yes | Merchant city |
| `state` | string | Yes | 2-character state code |
| `country` | string | Yes | Country code |
| `start_date` | string (ISO 8601) | No | Start date for filtering transactions |
| `end_date` | string (ISO 8601) | No | End date for filtering transactions |

#### Response Format

Returns an array of transaction objects:

```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "merchantId": "507f191e810c19729de860ea",
    "dateCreated": "2026-01-13T10:30:00.000Z",
    "cardId": "card_123",
    "amount": 100,
    "currency": "usd",
    "idempotentKey": "transaction_123",
    "status": "success",
    "reason": null
  }
]
```

**Field Descriptions**:
- `id` (string): Database record ID
- `merchantId` (string): Merchant's database ID
- `dateCreated` (string): Transaction creation timestamp (ISO 8601)
- `cardId` (string): Card identifier used in transaction
- `amount` (number): Transaction amount in cents
- `currency` (string): Currency code ("usd" or "eur")
- `idempotentKey` (string): Original transaction ID from request
- `status` (string): Transaction status - "pending", "failed", or "success"
- `reason` (string | null): Failure reason if status is "failed"

#### Example Usage

**Get all transactions for a merchant:**
```bash
curl "http://localhost:3000/api/statement?category=5411&address1=456%20Oak%20Ave&address2=Suite%20200&city=San%20Francisco&state=CA&country=US"
```

**Get transactions for a date range:**
```bash
curl "http://localhost:3000/api/statement?category=5411&address1=456%20Oak%20Ave&city=San%20Francisco&state=CA&country=US&start_date=2026-01-01T00:00:00Z&end_date=2026-01-31T23:59:59Z"
```

**Empty result:**
If no merchant is found or no transactions exist, returns an empty array:
```json
[]
```

---

## Database Schema

### Collections

#### Addresses
Stores physical addresses for merchants.

```typescript
{
  _id: ObjectId,
  address1: string,          // Required
  address2: string | null,   // Optional
  city: string,              // Required
  state: string,             // Required, 2 characters
  country: string            // Required
}
```

**Indexes**:
- `{ address1: 1, city: 1, state: 1, country: 1 }` - For fast address lookups

---

#### Merchants
Stores merchant information with a reference to their address.

```typescript
{
  _id: ObjectId,
  addressId: ObjectId,       // Foreign key to Addresses
  category: string           // Required, exactly 4 digits
}
```

**Indexes**:
- `{ addressId: 1, category: 1 }` - Unique compound index to prevent duplicate merchants

---

#### Transactions
Stores all transaction records.

```typescript
{
  _id: ObjectId,
  merchantId: ObjectId,                    // Foreign key to Merchants
  dateCreated: Date,                       // Default: now
  cardId: string,                          // Required
  amount: number,                          // Required, in cents
  currency: 'usd' | 'eur',                // Required
  idempotentKey: string,                   // Required, original transaction ID
  status: 'pending' | 'failed' | 'success', // Required
  reason: string | null,                   // Failure reason
  clientId: string                         // Optional
}
```

**Indexes**:
- `{ idempotentKey: 1, cardId: 1 }` - Unique compound index for idempotency
- `{ merchantId: 1, dateCreated: 1 }` - For efficient merchant statement queries

---

## Project Structure

```
exponent-tx/
├── app/
│   └── api/
│       ├── statement/
│       │   └── route.ts          # Statement generation endpoint
│       └── webhooks/
│           └── transactions/
│               └── route.ts      # Transaction processing endpoint
├── src/
│   ├── lib/
│   │   └── mongodb.ts           # Database connection handler
│   ├── models/
│   │   ├── Address.ts           # Address Mongoose model
│   │   ├── Merchant.ts          # Merchant Mongoose model
│   │   └── Transaction.ts       # Transaction Mongoose model
│   ├── repositories/
│   │   ├── AddressRepository.ts    # Address data access layer
│   │   ├── MerchantRepository.ts   # Merchant data access layer
│   │   └── TransactionRepository.ts # Transaction data access layer
│   ├── schemas/
│   │   ├── statementSchema.ts      # Zod schema for statement API
│   │   └── transactionSchema.ts    # Zod schema for transaction API
│   ├── services/
│   │   └── PaymentService.ts       # Mock payment processing service
│   └── types/
│       └── global.d.ts             # Global TypeScript types
├── .env.example                    # Environment variables template
├── package.json
├── tsconfig.json                   # TypeScript configuration
└── README.md
```

## Key Concepts

### Repository Pattern

The project uses the repository pattern to separate data access logic from business logic. Each entity (Address, Merchant, Transaction) has its own repository class that handles all database operations.

Benefits:
- Clean separation of concerns
- Easy to test and mock
- Centralized data access logic
- Type-safe database operations

### Idempotency

Transaction processing is idempotent, meaning the same request can be sent multiple times safely. The system uses a combination of `id` (transaction ID) and `card_id` to identify duplicate requests.

**Flow**:
1. Client sends transaction request with unique `id`
2. System checks if transaction with same `id` + `card_id` exists
3. If exists, returns the original result
4. If not, processes the transaction and stores result
5. Future requests with same `id` + `card_id` return cached result

### Mock Payment Service

The `PaymentService` simulates a real payment processor with:
- 90% success rate
- Random failure reasons (Insufficient funds, Card declined, etc.)
- Simulated API latency (50-150ms)

In production, this would be replaced with actual payment gateway integration (Stripe, PayPal, etc.).

## Development

### Type Safety

The project uses strict TypeScript configuration:
- `noImplicitAny: true` - All variables must have explicit types
- `strictNullChecks: true` - Null and undefined are handled explicitly
- `noUncheckedIndexedAccess: true` - Array access returns `T | undefined`

### Validation

All API requests are validated using Zod schemas before processing. This ensures:
- Type safety at runtime
- Clear error messages for invalid data
- Automatic TypeScript type inference
- Self-documenting API contracts

### Error Handling

Both APIs follow a consistent error handling pattern:
- Validation failures return safe default responses
- Database errors are logged and return safe defaults
- No sensitive information is leaked in responses
- All errors are caught and handled gracefully

## Testing

To test the APIs manually, you can use the provided curl examples or tools like Postman.

**Testing Transaction Processing:**
```bash
# Successful transaction
curl -X POST http://localhost:3000/api/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test_tx_001",
    "card_id": "test_card_001",
    "amount": 1000,
    "currency": "usd",
    "merchant_data": {
      "category": "5812",
      "address": {
        "line_1": "123 Test St",
        "city": "Test City",
        "state": "CA",
        "country": "US"
      }
    }
  }'

# Test idempotency - send same request again
# Should return same result without reprocessing
```

**Testing Statement Generation:**
```bash
# Get all transactions for the test merchant
curl "http://localhost:3000/api/statement?category=5812&address1=123%20Test%20St&city=Test%20City&state=CA&country=US"
```

## Production Considerations

Before deploying to production, consider:

1. **Replace Mock Payment Service** - Integrate with real payment gateway
2. **Add Authentication** - Secure APIs with API keys or OAuth
3. **Rate Limiting** - Implement rate limiting to prevent abuse
4. **Monitoring** - Add application monitoring and alerting
5. **Logging** - Implement structured logging for better observability
6. **Database Indexes** - Review and optimize indexes based on query patterns
7. **Error Handling** - Enhance error responses with proper error codes
8. **Data Validation** - Add additional business rule validations
9. **Testing** - Add unit and integration tests
10. **Security** - Implement security headers, CORS policies, etc.

## Contributing

1. Ensure all code is properly typed (no `any` types)
2. Follow the existing code structure and patterns
3. Validate all inputs using Zod schemas
4. Use the repository pattern for data access
5. Handle errors gracefully
6. Update documentation for API changes
