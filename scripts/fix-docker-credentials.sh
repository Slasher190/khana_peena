#!/bin/bash

# Fix Docker credential helper issue

echo "Fixing Docker credential helper..."

DOCKER_CONFIG="${HOME}/.docker/config.json"

if [ -f "$DOCKER_CONFIG" ]; then
    # Backup original config
    cp "$DOCKER_CONFIG" "${DOCKER_CONFIG}.backup"
    
    # Remove credential helper (temporarily)
    if command -v jq &> /dev/null; then
        jq 'del(.credsStore)' "$DOCKER_CONFIG" > "${DOCKER_CONFIG}.tmp" && mv "${DOCKER_CONFIG}.tmp" "$DOCKER_CONFIG"
        echo "✅ Removed credsStore from Docker config"
    else
        echo "⚠️  jq not found. Please manually edit ~/.docker/config.json and remove 'credsStore' line"
        echo "Or install jq: brew install jq"
    fi
else
    echo "No Docker config found at $DOCKER_CONFIG"
fi

echo ""
echo "Now try running MongoDB again:"
echo "docker run -d --name khana_peena_mongodb -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=admin123 mongo:7.0"

