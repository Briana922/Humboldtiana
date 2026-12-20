# Imagen de producción de HUMBOLDTIANA (Next.js en modo servidor).
FROM node:20-bookworm-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

FROM deps AS build
COPY . .
RUN npm run build

FROM node:20-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY --from=build /app ./
EXPOSE 3000
# Aplica migraciones pendientes, carga los datos DEMO solo si la base está vacía y arranca el servidor.
CMD ["sh", "-c", "npx prisma migrate deploy && npm run db:seed:if-empty && npm run start"]
