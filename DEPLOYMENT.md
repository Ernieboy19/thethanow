# ThethaNow Deployment Guide

This document outlines how to deploy ThethaNow into a production environment. 

The application is fully containerized using Docker, making it portable and easy to run on any Linux VPS (e.g., DigitalOcean, AWS EC2, Linode) or container platform.

## Prerequisites
- Docker & Docker Compose installed on your server.
- A domain name pointing to your server's IP address (optional but recommended for SSL).

## Architecture
The `docker-compose.yml` file sets up the following services:
- **frontend:** Serves the built React SPA using an Nginx alpine container. Runs on port 5173.
- **backend:** The Node.js Express + Socket.io server. Connects to MongoDB. Runs on port 5000.
- **mongo:** A standard MongoDB container with persistent volume storage. Runs on port 27017.

## Production Configuration

### 1. Environment Variables
Create a `.env` file in the root directory (where `docker-compose.yml` is located) with the following production keys:

```env
# backend/.env
PORT=5000
MONGO_URI=mongodb://mongo:27017/whatsapp
JWT_SECRET=your_super_secret_production_key_here
```

*Note: The frontend currently connects to `http://localhost:5000`. Before pushing to production, update the frontend `API_URL` and `SOCKET_URL` references in the code to point to your actual domain name (e.g., `https://api.yourdomain.com`).*

### 2. Building and Running
To launch the entire stack in detached mode:

```bash
docker compose up --build -d
```

To view logs for the backend:
```bash
docker compose logs -f backend
```

## Reverse Proxy & SSL (Recommended)
In a real production environment, you should not expose ports `5173` and `5000` directly. Instead, run a reverse proxy (like Nginx Proxy Manager, Traefik, or Caddy) on the host machine to handle SSL/HTTPS and route traffic.

**Example Nginx Host Config:**
```nginx
server {
    listen 80;
    server_name thethanow.com;

    location / {
        proxy_pass http://localhost:5173;
    }

    location /api/ {
        proxy_pass http://localhost:5000/api/;
    }

    location /socket.io/ {
        proxy_pass http://localhost:5000/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

## Persistent Data
The `docker-compose.yml` file defines a named volume:
```yaml
volumes:
  mongo-data:
```
This ensures that your MongoDB database, including user accounts, profiles, and chat history, is not lost when containers are restarted or rebuilt.
