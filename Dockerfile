# --- ETAPA 1: Instalación de dependencias ---
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml* ./
RUN pnpm i --frozen-lockfile

# --- ETAPA 2: Construcción (Build) ---
FROM node:20-alpine AS builder
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# --- INYECCIÓN DE VARIABLES PARA NEXT_PUBLIC ---
# Railway pasará estos valores durante el build si los tienes en el panel

# Solo para que Next.js no explote al compilar:
ARG NEXTAUTH_URL="https://farma.medizins.com" 
ARG NEXTAUTH_SECRET="dummy_secret_para_compilar" 
ARG AUTH_TRUST_HOST="true"

# Esta SÍ debe ser real si la usas en el navegador (NEXT_PUBLIC)
ARG NEXT_PUBLIC_API_URL


# Los convertimos en variables de entorno para que Next.js los vea al compilar
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXTAUTH_URL=$NEXTAUTH_URL
ENV NEXTAUTH_SECRET=$NEXTAUTH_SECRET
ENV AUTH_TRUST_HOST=$AUTH_TRUST_HOST
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm run build

# --- ETAPA 3: Ejecución (Runner) ---
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Volvemos a declarar las variables de entorno para el tiempo de ejecución (Runtime)
ARG NEXT_PUBLIC_API_URL
ARG NEXTAUTH_URL
ARG NEXTAUTH_SECRET
ARG AUTH_TRUST_HOST

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXTAUTH_URL=$NEXTAUTH_URL
ENV NEXTAUTH_SECRET=$NEXTAUTH_SECRET
ENV AUTH_TRUST_HOST=$AUTH_TRUST_HOST

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

ENV PORT 8080
EXPOSE 8080

CMD ["node", "server.js"]