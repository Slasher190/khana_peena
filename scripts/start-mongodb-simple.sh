#!/bin/bash

# Simple MongoDB startup script (bypasses credential issues)

CONTAINER_NAME="khana_peena_mongodb"

echo "Starting MongoDB with Docker..."

# Remove existing container if it exists
docker rm -f ${CONTAINER_NAME} 2>/dev/null || true

# Create volumes
docker volume create mongodb_data 2>/dev/null || true
docker volume create mongodb_config 2>/dev/null || true

# Start MongoDB using docker-compose (handles credentials better)
cd "$(dirname "$0")/.."
docker-compose up -d mongodb

# Wait a bit
sleep 3

# Check status
if docker ps | grep -q ${CONTAINER_NAME}; then
    echo "✅ MongoDB is running!"
    docker ps | grep ${CONTAINER_NAME}
    echo ""
    echo "Connection URI: mongodb://admin:admin123@localhost:27017/khana_peena_logs?authSource=admin"
else
    echo "❌ Failed to start MongoDB"
    echo "Trying alternative method..."
    
    # Alternative: Try without credential helper
    export DOCKER_CONFIG="${HOME}/.docker"
    docker run -d \
        --name ${CONTAINER_NAME} \
        -p 27017:27017 \
        -e MONGO_INITDB_ROOT_USERNAME=admin \
        -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
        -e MONGO_INITDB_DATABASE=khana_peena_logs \
        -v mongodb_data:/data/db \
        mongo:7.0 2>&1 || {
        echo ""
        echo "Please run manually:"
        echo "docker run -d --name khana_peena_mongodb -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=admin123 mongo:7.0"
    }
fi

