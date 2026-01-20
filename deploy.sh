#!/bin/bash

# WebRTC Server Deployment Script
# SSL handled by Cloudflare Flexible SSL
# Usage: ./deploy.sh [build|deploy|logs|stop]

set -e

FRONTEND_DOMAIN="webrtc.megabit.tw"
BACKEND_DOMAIN="webrtc-server.megabit.tw"

case "$1" in
  build)
    echo "=== Building frontend ==="
    cd client
    npm ci
    npm run build
    cd ..
    echo "Frontend build complete!"
    ;;

  deploy)
    echo "=== Deploying with Docker Compose ==="

    # Build frontend first
    $0 build

    # Start containers
    docker-compose -f docker-compose.prod.yml up -d --build

    echo ""
    echo "Deployment complete!"
    echo "Frontend: https://$FRONTEND_DOMAIN"
    echo "Backend:  https://$BACKEND_DOMAIN"
    ;;

  logs)
    echo "=== Showing logs ==="
    docker-compose -f docker-compose.prod.yml logs -f
    ;;

  stop)
    echo "=== Stopping services ==="
    docker-compose -f docker-compose.prod.yml down
    ;;

  restart)
    echo "=== Restarting services ==="
    docker-compose -f docker-compose.prod.yml restart
    ;;

  status)
    echo "=== Service status ==="
    docker-compose -f docker-compose.prod.yml ps
    ;;

  *)
    echo "WebRTC Server Deployment Script"
    echo "SSL: Cloudflare Flexible SSL"
    echo ""
    echo "Usage: $0 {build|deploy|logs|stop|restart|status}"
    echo ""
    echo "Commands:"
    echo "  build    - Build frontend application"
    echo "  deploy   - Build and deploy all services"
    echo "  logs     - Show container logs"
    echo "  stop     - Stop all services"
    echo "  restart  - Restart all services"
    echo "  status   - Show service status"
    exit 1
    ;;
esac
