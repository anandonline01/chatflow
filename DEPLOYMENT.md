# ChatFlow Deployment Guide

This guide covers deploying ChatFlow to production using Docker.

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- 2GB+ RAM available
- 10GB+ disk space
- Domain name (optional, for production)

## Quick Deployment

```bash
# 1. Clone repository
git clone https://github.com/yourusername/chatflow.git
cd chatflow

# 2. Configure environment
cp .env.example .env
cp server/.env.example server/.env
# Edit both .env files with your values

# 3. Start services
docker-compose up -d

# 4. Check status
docker-compose ps
docker-compose logs -f
```

## Production Configuration

### 1. Environment Variables

Create `.env` files with production values:

```bash
# .env (root)
VITE_API_URL=https://api.yourdomain.com

# server/.env
NODE_ENV=production
JWT_SECRET=<generate-strong-secret>
OPENAI_API_KEY=<your-key>
PINECONE_API_KEY=<your-key>
POSTGRES_PASSWORD=<strong-password>
CORS_ORIGIN=https://yourdomain.com
```

### 2. Generate JWT Secret

```bash
openssl rand -base64 32
```

### 3. Update docker-compose.yml

Set production ports and volumes:

```yaml
services:
  frontend:
    ports:
      - "80:80"
      - "443:443"  # If using HTTPS
  backend:
    ports:
      - "3000:3000"
  postgres:
    ports:
      - "127.0.0.1:5432:5432"  # Only localhost
```

### 4. SSL/HTTPS Setup

Use Nginx reverse proxy or Let's Encrypt:

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com
```

### 5. Start Services

```bash
docker-compose up -d
```

## Monitoring

### Health Checks

```bash
# Backend health
curl http://localhost:3000/api/health

# Frontend health
curl http://localhost/health
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Resource Usage

```bash
docker stats
```

## Backup

### Database Backup

```bash
# Create backup
docker-compose exec postgres pg_dump -U postgres chatflow > backup.sql

# Restore backup
docker-compose exec -T postgres psql -U postgres chatflow < backup.sql
```

### Automated Backups

Add to crontab:

```bash
0 2 * * * cd /opt/chatflow && docker-compose exec -T postgres pg_dump -U postgres chatflow > backups/backup-$(date +\%Y\%m\%d).sql
```

## Updates

```bash
# Pull latest code
git pull

# Rebuild and restart
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Or use CI/CD (recommended)
```

## Scaling

### Horizontal Scaling

```yaml
services:
  backend:
    deploy:
      replicas: 3
  frontend:
    deploy:
      replicas: 2
```

### Database Optimization

- Use connection pooling
- Add read replicas
- Enable query caching

## Troubleshooting

### Services Won't Start

```bash
# Check logs
docker-compose logs

# Check ports
netstat -tulpn | grep -E '80|3000|5432'

# Restart services
docker-compose restart
```

### Database Issues

```bash
# Check connection
docker-compose exec postgres psql -U postgres -d chatflow

# Reset database (WARNING: deletes data)
docker-compose down -v
docker-compose up -d postgres
# Wait for startup, then run schema
```

### Performance Issues

```bash
# Check resource usage
docker stats

# Increase memory limits in docker-compose.yml
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 2G
```

## Security Checklist

- [ ] Strong JWT secret (32+ characters)
- [ ] Secure PostgreSQL password
- [ ] HTTPS enabled
- [ ] CORS configured correctly
- [ ] Firewall rules set
- [ ] Regular backups scheduled
- [ ] Dependencies updated
- [ ] Environment variables secured
- [ ] API keys rotated regularly

## Support

For deployment issues, see:
- [README.md](README.md)
- [CUSTOMER_USER_GUIDE.md](CUSTOMER_USER_GUIDE.md)
- GitHub Issues

