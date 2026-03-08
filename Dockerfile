# --- ETAPA 1: Instalación de dependencias ---
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Instalamos pnpm globalmente
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copiamos archivos de definición de paquetes
COPY package.json pnpm-lock.yaml* ./
# Instalamos dependencias (frozen-lockfile asegura que sea exacto al lock)
RUN pnpm i --frozen-lockfile

# --- ETAPA 2: Construcción (Build) ---
FROM node:20-alpine AS builder
WORKDIR /app

# Habilitamos pnpm también en esta etapa
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1
RUN pnpm run build

# --- ETAPA 3: Ejecución (Runner) ---
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiamos lo necesario del modo standalone
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

ENV PORT 8080
EXPOSE 8080

CMD ["node", "server.js"]