# --- Сборка ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Продакшен ---
FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Только продакшен-зависимости: dev-пакеты в финальный образ не попадают
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Из сборочной стадии переносим скомпилированный код и статику постеров.
# Исходников в финальном образе нет.
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["node", "dist/main"]
