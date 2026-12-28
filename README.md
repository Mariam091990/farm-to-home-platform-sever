# KrishiHaat – Backend API

The backend API for **KrishiHaat**, a farm-to-home harvest pre-order platform that connects farmers and operators directly with buyers. It provides authentication support, batch management, order processing, payment integration, and administrative functionality.

## 🚀 Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js 5
- **Language:** TypeScript
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** Better Auth
- **Payment Gateway:** Stripe
- **Package Manager:** pnpm
- **Deployment:** Vercel

## ✨ Core Features

### Authentication and Authorization
- Authentication integration with Better Auth.
- Role-based access control for Admin, Operator, and Buyer.
- Protected API routes for authorized users.

### Batch Management
- Create and manage harvest batches.
- Store crop, operator, farm, harvest, and pricing information.
- Track total and available harvest quantities.
- Manage batch statuses: Open, Dispatched, Delivered, and Cancelled.

### Order Management
- Process buyer pre-orders.
- Validate available batch quantities.
- Store buyer and delivery information.
- Track order and payment statuses.

### Payment Integration
- Stripe Checkout Session integration.
- Secure Stripe webhook handling.
- Verify payment events and update payment and order records.
- Update available batch quantities after successful payment.

### Admin Features
- Retrieve and monitor batches.
- View payment transactions.
- Monitor payment statuses and transaction records.
- Access administrative API endpoints.

## 📁 Project Structure

text
farm-to-home-platform-server/
├── src/
│   ├── config/
│   ├── modules/
│   │   ├── batch/
│   │   ├── user/
│   │   ├── crop/
│   │   ├── order/
│   │   └── payment/
│   ├── middlewares/
│   ├── routes/
│   ├── utils/
│   └── server.ts
├── .env
├── .gitignore
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json


*The structure above is a high-level overview. Add or adjust folders to match the actual source tree.*

## ⚙️ Environment Variables

Create a `.env` file in the backend project root.

env
PORT=8080
DATABASE_URL=your_mongodb_connection_string
CLIENT_URL=http://localhost:3000

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

BETTER_AUTH_SECRET=your_better_auth_secret
INTERNAL_API_SECRET=your_internal_api_secret


Replace the placeholder values with your actual configuration. Never commit the `.env` file or expose secret values publicly.

## 🛠️ Installation and Setup

### 1. Clone the repository

bash
git clone [https://github.com/Mariam091990/farm-to-home-platform-sever.git]


### 2. Navigate to the project directory

bash
cd farm-to-home-platform-server


### 3. Install dependencies

bash
pnpm install


### 4. Configure environment variables

Create the `.env` file and configure the required environment variables.

### 5. Start the development server

bash
pnpm dev


The backend API will run at:

text
http://localhost:8080


## 🔗 API Base URL

text
/api/v1


### Main API Modules

| Module | Endpoint |
|---|---|
| Batches | `/api/v1/batches` |
| Users | `/api/v1/users` |
| Crops | `/api/v1/crops` |
| Orders | `/api/v1/orders` |
| Payments | `/api/v1/payments` |

### Payment Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/payments/checkout` | Create Stripe Checkout Session |
| POST | `/api/v1/payments/webhook` | Handle Stripe webhook events |
| GET | `/api/v1/payments/` | Retrieve buyer payment history |
| GET | `/api/v1/payments/admin` | Retrieve all payment transactions |

Protected endpoints require the appropriate authorization.

## 💳 Stripe Webhook Configuration

For local payment testing, install and authenticate the Stripe CLI.

Run the following command:

bash
stripe listen --events checkout.session.completed,checkout.session.expired,payment_intent.payment_failed --forward-to localhost:8080/api/v1/payments/webhook


Copy the webhook signing secret provided by Stripe CLI into the backend `.env` file:

env
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret


The webhook endpoint processes Stripe payment events and updates the corresponding payment and order records.

## 🔄 Payment Workflow

1. A buyer selects an available harvest batch.
2. The backend validates the order and available quantity.
3. A Stripe Checkout Session is created.
4. The buyer completes payment through Stripe.
5. Stripe sends a webhook event to the backend.
6. The backend verifies the webhook signature.
7. Payment and order statuses are updated.
8. The available batch quantity is updated after successful payment.

## 🌐 Deployment

The backend can be deployed to Vercel or another Node.js-compatible hosting platform.

Configure the required environment variables in the hosting platform before deployment.

Important deployment settings include:

- MongoDB connection string.
- Stripe secret key.
- Stripe webhook signing secret.
- Better Auth secret.
- Client URL.
- Internal API secret.

Configure the Stripe webhook endpoint to use the deployed backend URL:

text
https://YOUR_BACKEND_DOMAIN/api/v1/payments/webhook


## 🔐 Security

- Keep all environment variables and credentials private.
- Never expose Stripe secret keys in frontend code.
- Verify Stripe webhook signatures before processing events.
- Protect administrative endpoints using authorization middleware.
- Validate incoming API requests before database operations.
- Keep `.env` and other sensitive configuration files out of version control.

## 👩‍💻 Author

KrishiHaat – Farm-to-Home Harvest Pre-Order Platform

Developed as a full-stack project using Next.js, Express.js, TypeScript, MongoDB, and Stripe.