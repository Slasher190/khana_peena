#!/bin/bash

# Script to start MongoDB in Docker for logging

CONTAINER_NAME="khana_peena_mongodb"
IMAGE="mongo:7.0"
PORT="27017"
MONGO_USER="admin"
MONGO_PASS="admin123"
MONGO_DB="khana_peena_logs"

echo "Starting MongoDB container for logging..."

# Check if container already exists
if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "Container ${CONTAINER_NAME} already exists."
    
    # Check if it's running
    if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
        echo "Container ${CONTAINER_NAME} is already running."
        docker ps | grep ${CONTAINER_NAME}
    else
        echo "Starting existing container..."
        docker start ${CONTAINER_NAME}
        sleep 2
        docker ps | grep ${CONTAINER_NAME}
    fi
else
    echo "Creating new MongoDB container..."
    
    # Create volumes if they don't exist
    docker volume create mongodb_data 2>/dev/null || true
    docker volume create mongodb_config 2>/dev/null || true
    
    # Pull image first (handle credential issues)
    echo "Pulling MongoDB image..."
    docker pull ${IMAGE} || {
        echo "Warning: Could not pull image. Trying to run with existing image or pulling without credentials..."
        docker pull ${IMAGE} --platform linux/amd64 2>/dev/null || true
    }
    
    # Run MongoDB container
    docker run -d \
        --name ${CONTAINER_NAME} \
        --restart unless-stopped \
        -p ${PORT}:27017 \
        -e MONGO_INITDB_ROOT_USERNAME=${MONGO_USER} \
        -e MONGO_INITDB_ROOT_PASSWORD=${MONGO_PASS} \
        -e MONGO_INITDB_DATABASE=${MONGO_DB} \
        -v mongodb_data:/data/db \
        -v mongodb_config:/data/configdb \
        ${IMAGE}
    
    echo "Waiting for MongoDB to be ready..."
    sleep 5
    
    # Check if container is running
    if docker ps | grep -q ${CONTAINER_NAME}; then
        echo "✅ MongoDB container started successfully!"
        echo "Connection URI: mongodb://${MONGO_USER}:${MONGO_PASS}@localhost:${PORT}/${MONGO_DB}?authSource=admin"
        docker ps | grep ${CONTAINER_NAME}
    else
        echo "❌ Failed to start MongoDB container"
        docker logs ${CONTAINER_NAME}
        exit 1
    fi
fi

echo ""
echo "MongoDB is ready for logging!"
echo "To view logs: docker logs ${CONTAINER_NAME}"
echo "To stop: docker stop ${CONTAINER_NAME}"
echo "To remove: docker rm -f ${CONTAINER_NAME}"

