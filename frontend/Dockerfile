# --- Сборка ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

# npm не доустанавливает платформенные необязательные зависимости из lock-файла,
# сгенерированного на другой ОС (https://github.com/npm/cli/issues/4828),
# поэтому бинарный пакет rollup для Alpine ставится отдельно.
RUN npm ci && npm install --no-save @rollup/rollup-linux-x64-musl

COPY . .
RUN npm run build

# --- Публикация сборки ---
# Финальный образ содержит только собранный dist: ни исходников, ни node_modules.
# При старте контейнер копирует сборку в общий volume, откуда её раздаёт nginx,
# и завершает работу.
FROM alpine:3.20 AS production

WORKDIR /app

COPY --from=builder /app/dist ./dist

CMD ["sh", "-c", "rm -rf /output/* && cp -r /app/dist/. /output/ && echo 'Сборка фронтенда скопирована в volume'"]
