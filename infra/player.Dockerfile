# Electron Player Dockerfile
FROM node:18-alpine AS base

# Install dependencies for Electron
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    xvfb

# Create app directory
WORKDIR /app

# Copy package files
COPY apps/player/package*.json ./
COPY packages/shared/package*.json ./packages/shared/

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY apps/player/ ./
COPY packages/shared/ ./packages/shared/

# Build the application
RUN npm run build

# Set display for headless mode
ENV DISPLAY=:99

# Create startup script
RUN echo '#!/bin/sh\nXvfb :99 -screen 0 1920x1080x24 &\nexec npm start' > /start.sh && \
    chmod +x /start.sh

EXPOSE 3000

CMD ["/start.sh"]
