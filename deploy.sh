#!/bin/bash

# WebRTC Server Deployment Script
# Reverse proxy handled by Apache2
# Usage: ./deploy.sh [deploy|logs|stop|restart|status]

set -e

FRONTEND_DOMAIN="webrtc.megabit.tw"
BACKEND_DOMAIN="webrtc-server.megabit.tw"

case "$1" in
  deploy)
    echo "=== Deploying with Docker Compose ==="
    docker compose -f docker-compose.prod.yml up -d --build

    echo ""
    echo "Deployment complete!"
    echo ""
    echo "Container ports:"
    echo "  - Frontend: localhost:19080"
    echo "  - Backend:  localhost:19081"
    echo ""
    echo "Configure Apache2 reverse proxy:"
    echo "  - $FRONTEND_DOMAIN -> localhost:19080"
    echo "  - $BACKEND_DOMAIN  -> localhost:19081"
    ;;

  logs)
    echo "=== Showing logs ==="
    docker compose -f docker-compose.prod.yml logs -f
    ;;

  stop)
    echo "=== Stopping services ==="
    docker compose -f docker-compose.prod.yml down
    ;;

  restart)
    echo "=== Restarting services ==="
    docker compose -f docker-compose.prod.yml restart
    ;;

  status)
    echo "=== Service status ==="
    docker compose -f docker-compose.prod.yml ps
    ;;

  *)
    echo "WebRTC Server Deployment Script"
    echo "Reverse proxy: Apache2 (external)"
    echo ""
    echo "Usage: $0 {deploy|logs|stop|restart|status}"
    echo ""
    echo "Commands:"
    echo "  deploy   - Build and deploy all services"
    echo "  logs     - Show container logs"
    echo "  stop     - Stop all services"
    echo "  restart  - Restart all services"
    echo "  status   - Show service status"
    exit 1
    ;;
esac
