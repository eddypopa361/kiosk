FROM node:18-alpine

# Install system dependencies for Electron
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    xvfb

# Set Chromium path for Electron
ENV CHROMIUM_PATH=/usr/bin/chromium-browser

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S electron -u 1001

# Change ownership
RUN chown -R electron:nodejs /app
USER electron

# Expose port (for development)
EXPOSE 3001

# Start the application
CMD ["npm", "start"]
