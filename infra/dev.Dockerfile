# Multi-stage build for production optimization
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY apps/admin/package*.json ./apps/admin/
COPY packages/shared/package*.json ./packages/shared/

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Development stage
FROM base AS development
WORKDIR /app
COPY package*.json ./
COPY apps/admin/package*.json ./apps/admin/
COPY packages/shared/package*.json ./packages/shared/

# Install all dependencies including dev dependencies
RUN npm install

# Copy source code
COPY . .

# Generate Prisma client
RUN cd apps/admin && npx prisma generate

EXPOSE 3000
CMD ["npm", "run", "dev", "--prefix", "apps/admin"]

# Build stage
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/admin/node_modules ./apps/admin/node_modules
COPY . .

# Generate Prisma client
RUN cd apps/admin && npx prisma generate

# Build the application
RUN cd apps/admin && npm run build

# Production stage
FROM base AS production
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built application
COPY --from=builder /app/apps/admin/public ./apps/admin/public
COPY --from=builder --chown=nextjs:nodejs /app/apps/admin/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/admin/.next/static ./apps/admin/.next/static

# Copy Prisma files
COPY --from=builder /app/apps/admin/prisma ./apps/admin/prisma
COPY --from=deps /app/apps/admin/node_modules/.prisma ./apps/admin/node_modules/.prisma

# Create uploads directory
RUN mkdir -p /app/apps/admin/public/uploads && chown -R nextjs:nodejs /app/apps/admin/public/uploads

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "apps/admin/server.js"]
