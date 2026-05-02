# Sber Nexus: Чек-лист развертывания (v1.0)

## 1. Окружение (Environment Variables)
Убедитесь, что файл `.env.production` содержит следующие переменные:
- `NODE_ENV`: `production`
- `NEXT_PUBLIC_API_URL`: URL вашего API-сервера.
- `DATABASE_URL`: Строка подключения к базе данных (PostgreSQL/MongoDB).
- `JWT_SECRET`: Секретный ключ для подписи токенов.
- `LOCAL_LLM_URL`: URL локального LLM-сервера (например `http://local-llm:8080`).
- `OPENAI_API_KEY`: ключ OpenAI (для облачной модели наставника).
- `OPENAI_MODEL`: (опционально) модель, например `gpt-4o-mini`.
- `CSP_NONCE`: (Опционально) для CSP политик.

---

## 2. Предварительные требования
- Node.js >= 18.0.0
- Docker & Docker Compose (для контейнеризированного деплоя)
- Nginx (в качестве Reverse Proxy с поддержкой SSL/TLS)

---

## 3. Процесс сборки и деплоя
1. **Установка зависимостей**:
   ```bash
   npm install --production
   ```
2. **Запуск тестов**:
   ```bash
   npm test
   ```
3. **Сборка приложения**:
   ```bash
   npm run build
   ```
4. **Запуск Docker контейнера**:
   ```bash
   docker-compose up -d --build
   ```

### Локальная LLM (для демо)
LLM запускается отдельным профилем, чтобы не перегружать память на слабых машинах.

- Запуск с LLM:
  ```bash
  docker-compose --profile llm up -d --build
  ```
- Запуск без LLM:
  ```bash
  docker-compose up -d --build
  ```

---

## 4. Безопасность (Security)
- [x] Проверка Content Security Policy (CSP) в `middleware.ts`.
- [x] Настройка заголовков `X-Frame-Options`, `X-Content-Type-Options`, `HSTS`.
- [x] Валидация входных данных через `Zod` в API-эндпоинтах.
- [x] Логирование ошибок в `src/lib/logger.ts`.

---

## 5. Бэкап и мониторинг
- **Бэкап БД**: Настройте ежедневный дамп базы данных.
- **Мониторинг**: Используйте Sentry для отслеживания ошибок и Prometheus/Grafana для мониторинга производительности.
- **Логи**: Хранение логов в течение минимум 30 дней.
