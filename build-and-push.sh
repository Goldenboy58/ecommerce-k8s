#!/bin/bash
set -e

echo "Logging in to Docker Hub..."
docker login

echo "Building images..."
docker build -t hushtech1/orders:latest ./Orders-Service
docker build -t hushtech1/payments:latest ./Payments-service
docker build -t hushtech1/products:latest ./product-service

echo "Pushing images..."
docker push hushtech1/orders:latest
docker push hushtech1/payments:latest
docker push hushtech1/products:latest

echo "All images built and pushed successfully!"
