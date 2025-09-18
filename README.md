# VapeFleet - Age-Restricted Vape Delivery Platform

Production-grade, multi-tenant platform for age-restricted vape product delivery with full compliance, KYC/age verification, and real-time tracking.

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend Apps                              │
├─────────────────┬────────────────┬─────────────┬─────────────────┤
│ Consumer App    │ Courier App    │ Merchant    │ Admin Dashboard │
│ (React Native)  │ (React Native) │ Web Portal  │ (Next.js)       │
│                 │                │ (Next.js)   │                 │
└────────┬────────┴───────┬────────┴──────┬──────┴────────┬────────┘
         │                │               │               │
         └────────────────┴───────────────┴───────────────┘
                                  │
                         ┌────────▼────────┐
                         │   API Gateway   │
                         │    (NestJS)     │
                         └────────┬────────┘
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        │                         │                         │
┌───────▼──────┐        ┌─────────▼─────────┐    ┌─────────▼────────┐
│ Auth Service │        │ Dispatch Service  │    │ Payment Service  │
│              │        │ (Order Assignment)│    │    (Stripe)      │
└──────────────┘        └───────────────────┘    └──────────────────┘
        │                         │                         │
        └─────────────────────────┼─────────────────────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    │             │             │
            ┌───────▼────┐ ┌─────▼──────┐ ┌───▼────┐
            │ PostgreSQL │ │   Redis    │ │   S3   │
            │  (PostGIS) │ │   Cache    │ │ Storage│
            └────────────┘ └────────────┘ └────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- pnpm 8.15+

### One-Command Setup

```bash
# Clone and setup
git clone https://github.com/your-org/vapefleet.git
cd vapefleet

# Install dependencies and setup
pnpm install
cp .env.example .env

# Start infrastructure
docker-compose up -d

# Run migrations and seed data
pnpm db:migrate
pnpm db:seed

# Start all services
pnpm dev
```

### Service URLs

- **API**: http://localhost:4000
- **Swagger Docs**: http://localhost:4000/api/docs
- **Merchant Portal**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3001
- **Consumer App**: http://localhost:8081 (Expo)
- **Courier App**: http://localhost:8082 (Expo)
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **LocalStack S3**: http://localhost:4566
- **MailHog**: http://localhost:8025

## 📱 Mobile Apps

### Consumer App
```bash
cd apps/consumer-app
pnpm install
pnpm expo start
```

Features:
- Age verification flow
- Product browsing with filters
- Real-time order tracking
- ID scan at delivery
- Ratings & reviews

### Courier App
```bash
cd apps/courier-app
pnpm install
pnpm expo start
```

Features:
- Background check & KYC
- Order offer management
- Turn-by-turn navigation
- Proof of delivery capture
- Earnings dashboard

## 🔐 Compliance & Security

### Age Verification
- **Signup**: DOB collection + Terms acceptance
- **KYC**: Government ID scan + selfie liveness check
- **Checkout**: Age re-verification
- **Delivery**: ID scan + selfie match

### Data Security
- PII encryption at rest (AES-256)
- Signed URLs for document access
- RBAC with JWT auth
- Audit logging for all sensitive operations
- PCI-compliant payment processing

### Compliance Features
- Per-market operating hours
- Geofencing for delivery zones
- Max quantity limits
- No porch drop-off enforcement
- Signature requirements
- Age-restricted product flags

## 🧪 Testing

```bash
# Unit tests
pnpm test

# E2E tests
pnpm test:e2e

# Load testing
pnpm test:load
```

### Test Accounts

| Role | Email | Password | Age | KYC Status |
|------|-------|----------|-----|------------|
| Consumer (21+) | john@example.com | test123 | 25 | Approved |
| Consumer (Under 21) | jane@example.com | test123 | 19 | Rejected |
| Courier | driver@example.com | test123 | 30 | Approved |
| Merchant | store@example.com | test123 | - | Approved |
| Admin | admin@example.com | test123 | - | - |

## 📊 Database Schema

Key models:
- **User**: Core user with role-based access
- **Kyc**: Age/identity verification records
- **Order**: Order lifecycle with status tracking
- **Delivery**: Proof of delivery with ID/selfie
- **Market**: Per-region compliance rules

See [Database ERD](./docs/database-erd.png)

## 🔄 Order Flow

```mermaid
sequenceDiagram
    Consumer->>API: Create Order
    API->>API: Verify Age & Address
    API->>Payment: Process Payment
    API->>Merchant: Notify New Order
    Merchant->>API: Accept Order
    API->>Dispatch: Find Courier
    Dispatch->>Courier: Send Offer
    Courier->>API: Accept Delivery
    API->>Consumer: Track Order
    Courier->>API: Arrive at Delivery
    API->>Consumer: Request ID
    Consumer->>API: Submit ID + Selfie
    API->>KYC: Verify Match
    KYC->>API: Approved
    Courier->>API: Complete Delivery
    API->>Consumer: Order Complete
```

## 🚢 Deployment

### AWS Infrastructure

```bash
cd infra/terraform
terraform init
terraform plan -var-file=prod.tfvars
terraform apply
```

### Environment Variables

Critical production variables:
- `DATABASE_URL`: PostgreSQL connection
- `JWT_SECRET`: Strong random key
- `KYC_PROVIDER`: persona|trulioo|veratad
- `STRIPE_SECRET_KEY`: Production Stripe key
- `S3_BUCKET`: Production S3 bucket

## 📈 Monitoring

- **Metrics**: Prometheus + Grafana
- **Logs**: CloudWatch / ELK Stack
- **APM**: DataDog / New Relic
- **Uptime**: PagerDuty alerts

## 🛡 Security Considerations

1. **Never** store unencrypted PII
2. **Always** verify age at multiple touchpoints
3. **Implement** rate limiting on all endpoints
4. **Use** signed URLs for document access
5. **Rotate** JWT secrets regularly
6. **Monitor** for suspicious KYC patterns
7. **Enforce** HTTPS everywhere

## 📝 API Documentation

Full OpenAPI specification available at:
- Development: http://localhost:4000/api/docs
- Production: https://api.vapefleet.com/docs

Key endpoints:
- `POST /auth/signup` - User registration with age gate
- `POST /kyc/verify` - Initiate KYC verification
- `GET /products` - Browse products (age-gated)
- `POST /orders` - Create order (requires KYC)
- `WS /tracking` - Real-time order tracking
- `POST /delivery/proof` - Submit delivery proof

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

## 📄 License

This project is proprietary and confidential.

## 🆘 Support

- Technical: tech@vapefleet.com
- Compliance: compliance@vapefleet.com
- Security: security@vapefleet.com

---

Built with security, compliance, and scalability in mind.