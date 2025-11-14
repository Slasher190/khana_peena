# MongoDB Manual Docker Commands

## Quick Fix for Credential Issue

### Option 1: Temporarily Remove Credential Helper

```bash
# Backup your Docker config
cp ~/.docker/config.json ~/.docker/config.json.backup

# Edit the file and remove or comment out the "credsStore" line
# Or use the fix script:
./scripts/fix-docker-credentials.sh
```

### Option 2: Run MongoDB Directly (No Credentials Needed for Public Images)

```bash
# Pull image (public images don't need credentials)
docker pull mongo:7.0

# Run MongoDB container
docker run -d \
  --name khana_peena_mongodb \
  --restart unless-stopped \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
  -e MONGO_INITDB_DATABASE=khana_peena_logs \
  -v mongodb_data:/data/db \
  -v mongodb_config:/data/configdb \
  mongo:7.0
```

### Option 3: Use Docker Compose (Recommended)

```bash
# Remove version from docker-compose.yml (it's obsolete)
# Then run:
docker-compose up -d mongodb
```

## Verify MongoDB is Running

```bash
# Check container status
docker ps | grep mongodb

# View logs
docker logs khana_peena_mongodb

# Test connection
docker exec -it khana_peena_mongodb mongosh -u admin -p admin123 --authenticationDatabase admin
```

## Useful Commands

```bash
# Stop MongoDB
docker stop khana_peena_mongodb

# Start MongoDB
docker start khana_peena_mongodb

# Remove container (keeps data in volumes)
docker rm -f khana_peena_mongodb

# Remove everything including volumes
docker rm -f khana_peena_mongodb
docker volume rm mongodb_data mongodb_config
```

## Connection String

Add to your `.env` file:
```
MONGODB_URI=mongodb://admin:admin123@localhost:27017/khana_peena_logs?authSource=admin
```

