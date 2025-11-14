#!/bin/bash

# Script to stop MongoDB container

CONTAINER_NAME="khana_peena_mongodb"

echo "Stopping MongoDB container..."

if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    docker stop ${CONTAINER_NAME}
    echo "✅ MongoDB container stopped"
else
    echo "Container ${CONTAINER_NAME} is not running"
fi

