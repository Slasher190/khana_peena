# MongoDB Setup for Logging

## Quick Start

### Option 1: Using Docker Commands (Recommended)

```bash
# Start MongoDB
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

# Check if running
docker ps | grep khana_peena_mongodb

# View logs
docker logs khana_peena_mongodb

# Stop MongoDB
docker stop khana_peena_mongodb

# Start existing container
docker start khana_peena_mongodb

# Remove container (data will be preserved in volumes)
docker rm -f khana_peena_mongodb
```

### Option 2: Using Scripts

```bash
# Start MongoDB
./scripts/start-mongodb.sh

# Stop MongoDB
./scripts/stop-mongodb.sh
```

### Option 3: Using Docker Compose

```bash
# Start MongoDB
docker-compose up -d mongodb

# Stop MongoDB
docker-compose stop mongodb

# View logs
docker-compose logs -f mongodb
```

## Connection Details

- **Host**: localhost
- **Port**: 27017
- **Database**: khana_peena_logs
- **Username**: admin
- **Password**: admin123
- **Connection URI**: `mongodb://admin:admin123@localhost:27017/khana_peena_logs?authSource=admin`

## Troubleshooting

### If Docker credential error occurs:

1. **Fix credential helper**:
   ```bash
   # Remove credential helper from Docker config
   cat ~/.docker/config.json
   # Remove or comment out "credsStore" or "credHelpers" section
   ```

2. **Or use docker-compose** (handles credentials better):
   ```bash
   docker-compose up -d
   ```

3. **Or pull image manually first**:
   ```bash
   docker pull mongo:7.0
   docker run -d --name khana_peena_mongodb -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=admin123 mongo:7.0
   ```

### Check MongoDB is running:

```bash
# Check container status
docker ps | grep mongodb

# Test connection
docker exec -it khana_peena_mongodb mongosh -u admin -p admin123 --authenticationDatabase admin
```

### Access MongoDB Shell:

```bash
docker exec -it khana_peena_mongodb mongosh -u admin -p admin123 --authenticationDatabase admin

# Then in mongo shell:
use khana_peena_logs
db.logs.find().limit(5)
```

## Environment Variable

Add to your `.env` file:

```
MONGODB_URI=mongodb://admin:admin123@localhost:27017/khana_peena_logs?authSource=admin
```

