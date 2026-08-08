# --- Сборка ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .
RUN npm run build

# --- Публикация сборки ---
FROM alpine:3.20 AS production

WORKDIR /app

COPY --from=builder /app/dist ./dist

CMD ["sh", "-c", "rm -rf /output/* && cp -r /app/dist/. /output/ && echo 'Сборка фронтенда скопирована в volume'"]