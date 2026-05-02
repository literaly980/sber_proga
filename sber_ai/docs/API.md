# Sber Nexus API Documentation (v1.0)
## OpenAPI 3.0.0 Specification (Summary)

### Base URL: `/api`

---

### **1. AI Mentor API**
`POST /mentor`
Отправляет сообщение ИИ-наставнику и получает контекстный ответ.

**Request Body:**
```json
{
  "message": "string (min: 1)",
  "context": "string (optional)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "response": "string"
}
```

---

### **2. Community API**
`GET /community`
Получает список последних постов из сообщества учебного заведения.

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "user": "string",
      "text": "string",
      "time": "string",
      "likes": "number",
      "comments": "number",
      "avatar": "string"
    }
  ]
}
```

`POST /community`
Создает новый пост в сообществе.

**Request Body:**
```json
{
  "user": "string",
  "text": "string",
  "avatar": "string"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": { "id": "...", ... }
}
```

---

### **Error Handling**
Все API возвращают стандартные коды ошибок:
- `400 Bad Request`: Ошибка валидации данных (Zod).
- `500 Internal Server Error`: Ошибка на стороне сервера.

Логирование всех запросов осуществляется через `src/lib/logger.ts`.
