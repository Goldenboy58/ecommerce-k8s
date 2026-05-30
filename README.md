# Ecommerce Microservices on Kubernetes

A microservices-based ecommerce backend with Orders, Payments, and Products services deployed on Kubernetes.

## Architecture

```
                        ┌─────────────────┐
                        │  Ingress (Nginx) │
                        └────────┬────────┘
               ┌─────────────────┼─────────────────┐
               ▼                 ▼                  ▼
      ┌────────────────┐ ┌──────────────┐ ┌─────────────────┐
      │ Orders Service │ │  Payments    │ │ Products Service│
      │   (port 8080)  │ │  Service     │ │   (port 8080)   │
      └───────┬────────┘ │ (port 8080)  │ └────────┬────────┘
              │          └──────┬───────┘           │
              └────────────┬───┘                    │
                           ▼                        │
                  ┌─────────────────┐               │
                  │   MongoDB       │◄──────────────┘
                  │  (mongo-service)│
                  └─────────────────┘
                  ┌─────────────────┐
                  │     Redis       │
                  │ (redis-service) │
                  └─────────────────┘
```

## Services

| Service | Route | NodePort | Database |
|---|---|---|---|
| Orders | `GET/POST/PUT/DELETE /orders` | 30080 | `orders` |
| Payments | `GET/POST/PUT/DELETE /payments` | 30081 | `payments` |
| Products | `GET/POST/PUT/DELETE /products` | 30082 | `products` |

## Project Structure

```
ecommerce-k8s/
├── Orders-Service/          # Orders microservice
│   ├── index.js
│   ├── package.json
│   └── Dockerfile
├── Payments-service/        # Payments microservice
│   ├── index.js
│   ├── package.json
│   └── Dockerfile
├── product-service/         # Products microservice
│   ├── index.js
│   ├── package.json
│   └── Dockerfile
├── kubernetes-deployments/  # Main K8s manifests
│   ├── orders-deployment.yaml
│   ├── payments-deployment.yaml
│   ├── products-deployments.yaml
│   ├── orders-service.yaml
│   ├── payments-service.yaml
│   ├── products-service.yaml
│   ├── Services-deployments.yaml
│   ├── ecommerce-ingress.yaml
│   └── Ingress.yaml
├── k8s-manifests/           # Alternative K8s manifests
│   ├── orders-deployment.yaml
│   ├── payments-deployment.yaml
│   ├── products-deployment.yaml
│   ├── orders-hpa.yaml
│   ├── payments-hpa.yaml
│   ├── products-hpa.yaml
│   ├── redis-mongo.yaml
│   └── ingress.yaml
├── manifests/
│   └── Horizontal Pod Autoscaler (HPA)/
│       ├── orders-hpa.yaml
│       ├── payments-hpa.yaml
│       └── products-hpa.yaml
├── build-and-push.sh        # Build & push Docker images
├── orders-deployment.yaml   # Root-level combined manifests
├── payments-deployment.yaml
└── products-deployment.yaml
```

## Prerequisites

- Docker
- Kubernetes cluster (or Docker Desktop with Kubernetes enabled)
- kubectl
- Nginx Ingress Controller

## Getting Started

### 1. Clone the repository

```bash
git clone git@gitlab.com:Goldenboy58/password-manager.git
cd ecommerce-k8s
```

### 2. Build and push Docker images

```bash
chmod +x build-and-push.sh
./build-and-push.sh
```

### 3. Deploy MongoDB and Redis

```bash
kubectl apply -f k8s-manifests/redis-mongo.yaml
```

### 4. Deploy the services

```bash
kubectl apply -f kubernetes-deployments/orders-deployment.yaml
kubectl apply -f kubernetes-deployments/payments-deployment.yaml
kubectl apply -f kubernetes-deployments/products-deployments.yaml
```

### 5. Deploy the services (K8s Services)

```bash
kubectl apply -f kubernetes-deployments/orders-service.yaml
kubectl apply -f kubernetes-deployments/payments-service.yaml
kubectl apply -f kubernetes-deployments/products-service.yaml
```

### 6. Deploy Ingress

```bash
kubectl apply -f kubernetes-deployments/ecommerce-ingress.yaml
```

### 7. Deploy HPA

```bash
kubectl apply -f k8s-manifests/orders-hpa.yaml
kubectl apply -f k8s-manifests/payments-hpa.yaml
kubectl apply -f k8s-manifests/products-hpa.yaml
```

### 8. Add local DNS (for ecommerce.local)

```bash
echo "127.0.0.1 ecommerce.local" | sudo tee -a /etc/hosts
```

## API Endpoints

### Orders
| Method | Endpoint | Description |
|---|---|---|
| GET | `/orders` | Get all orders |
| GET | `/orders/:id` | Get order by ID |
| POST | `/orders` | Create a new order |
| PUT | `/orders/:id` | Update an order |
| DELETE | `/orders/:id` | Delete an order |

**Example payload:**
```json
{
  "product": "Laptop",
  "quantity": 2,
  "status": "pending"
}
```

### Payments
| Method | Endpoint | Description |
|---|---|---|
| GET | `/payments` | Get all payments |
| GET | `/payments/:id` | Get payment by ID |
| POST | `/payments` | Create a new payment |
| PUT | `/payments/:id` | Update a payment |
| DELETE | `/payments/:id` | Delete a payment |

**Example payload:**
```json
{
  "orderId": "abc123",
  "amount": 999.99,
  "status": "pending",
  "method": "card"
}
```

### Products
| Method | Endpoint | Description |
|---|---|---|
| GET | `/products` | Get all products |
| GET | `/products/:id` | Get product by ID |
| POST | `/products` | Create a new product |
| PUT | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Delete a product |

**Example payload:**
```json
{
  "name": "Laptop",
  "price": 999.99,
  "stock": 50,
  "description": "A powerful laptop"
}
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `8080` | Port the service listens on |
| `MONGO_URL` | `mongodb://mongo-service:27017/<db>` | MongoDB connection string |

## Autoscaling

All services have HPA configured:
- Min replicas: 2
- Max replicas: 5
- CPU threshold: 70%
- Memory threshold: 80%

## Verify Deployment

```bash
# Check all pods are running
kubectl get pods

# Check services
kubectl get services

# Check HPA
kubectl get hpa

# Check ingress
kubectl get ingress
```

## Tech Stack

- **Runtime:** Node.js 18
- **Framework:** Express.js
- **Database:** MongoDB 6
- **Cache:** Redis 7
- **Container:** Docker (node:18-alpine)
- **Orchestration:** Kubernetes
- **Ingress:** Nginx
