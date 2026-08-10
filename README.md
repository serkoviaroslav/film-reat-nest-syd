# FILM!

Сервис бронирования билетов в кинотеатр: афиша фильмов, расписание сеансов и покупка мест в зале.

## Задеплоенное приложение

* Приложение: http://film-serkov.nomorepartiessite.ru
* API: http://film-serkov.nomorepartiessite.ru/api/afisha/films

## Стек

* **Бэкенд** — NestJS, TypeORM, PostgreSQL
* **Фронтенд** — React, Vite, TypeScript
* **Инфраструктура** — Docker, Docker Compose, nginx, GitHub Actions

## Структура проекта

```
backend/                    — API на NestJS
frontend/                   — SPA на React
nginx/                      — конфигурация веб-сервера
docker-compose.yml          — локальный запуск со сборкой образов
docker-compose.prod.yml     — запуск на сервере из образов в реестре
```

## Переменные окружения

Файл `.env` в корне проекта создаётся из `.env.example`.

| Переменная | Описание |
| --- | --- |
| `DATABASE_DRIVER` | Тип драйвера СУБД, `postgres` |
| `DATABASE_HOST` | Адрес базы данных. В Docker Compose — имя сервиса `database` |
| `DATABASE_PORT` | Порт базы данных |
| `DATABASE_NAME` | Имя базы данных |
| `DATABASE_USERNAME` | Пользователь базы данных |
| `DATABASE_PASSWORD` | Пароль пользователя базы данных |
| `PORT` | Порт, на котором бэкенд принимает запросы |
| `LOGGER_TYPE` | Формат логов: `dev`, `json` или `tskv` |
| `PGADMIN_DEFAULT_EMAIL` | Логин для входа в pgAdmin |
| `PGADMIN_DEFAULT_PASSWORD` | Пароль для входа в pgAdmin |

Для запуска бэкенда без Docker используется отдельный файл `backend/.env`
с примером в `backend/.env.example`.

## Запуск в Docker

```bash
cp .env.example .env
docker compose up -d --build
```

После сборки будут доступны:

* приложение — http://localhost
* pgAdmin — http://localhost:8080

Базу данных нужно наполнить тестовыми данными. Через pgAdmin подключитесь
к серверу `database` и выполните в Query Tool файлы из `backend/test`
в следующем порядке:

1. `prac.init.sql` — создание таблиц
2. `prac.films.sql` — фильмы
3. `prac.shedules.sql` — расписание сеансов

## Локальный запуск бэкенда

```bash
cd backend
npm ci
cp .env.example .env
npm run start:dev
```

В `backend/.env` укажите `DATABASE_HOST=localhost`. База данных должна быть
запущена и доступна по указанному адресу.

## Логирование

Формат логов выбирается переменной `LOGGER_TYPE`:

* `dev` — читаемый цветной вывод для разработки;
* `json` — записи в формате JSON;
* `tskv` — записи в формате Tab-Separated Key-Value.

## Тесты

```bash
cd backend
npm test
```

Тестами покрыты форматирование логгеров, выбор логгера по переменной окружения
и контроллеры фильмов и заказов.

## Линтинг

```bash
cd backend
npm run lint
```

## Сборка и публикация образов

При коммитах в ветку `main` GitHub Actions запускает тесты бэкенда, а затем
собирает и публикует три образа в GitHub Container Registry:

* `ghcr.io/serkoviaroslav/film-backend`
* `ghcr.io/serkoviaroslav/film-frontend`
* `ghcr.io/serkoviaroslav/film-nginx`

## Развёртывание на сервере

На сервере используется `docker-compose.prod.yml` — он отличается отсутствием
контекста сборки: образы загружаются из реестра. Файл вместе с заполненным
`.env` копируется в рабочую директорию на сервере:

```bash
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```

Порт pgAdmin доступен только на локальном интерфейсе сервера. Для доступа
к нему используется SSH-туннель:

```bash
ssh -L 8080:localhost:8080 yc-user@84.252.128.119
```

После подключения панель открывается по адресу http://localhost:8080.
