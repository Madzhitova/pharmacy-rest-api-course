# PharmaPlus — REST API и веб-интерфейс аптечного каталога

Серверное приложение на **Node.js (ES Modules)**, **Express.js**, **Prisma ORM** и **PostgreSQL** с клиентским веб-интерфейсом для просмотра каталога лекарственных препаратов, управления ассортиментом и оформления заказов[cite: 1, 2].

## Стек технологий

* **Среда выполнения:** Node.js (ES Modules)
* **Веб-фреймворк:** Express.js
* **База данных:** PostgreSQL
* **ORM и миграции:** Prisma ORM (`prisma`, `@prisma/client`)
* **Аутентификация и безопасность:** `bcryptjs` (хеширование паролей), `jsonwebtoken` (JWT), `dotenv`, `cors`
* **Клиентская часть:** HTML5, CSS3, Vanilla JavaScript[cite: 1, 2]

## Структура проекта

```text
├── prisma/
│   ├── migrations/       # Миграции базы данных
│   ├── schema.prisma     # Модели данных и связи Prisma
│   └── seed.js           # Скрипт начального наполнения БД
├── public/               # Клиентский веб-интерфейс
├── src/
│   ├── config/           # Настройки окружения и клиент Prisma
│   ├── controllers/      # Обработчики HTTP-запросов
│   ├── middleware/       # Проверка JWT, ролей и обработка ошибок
│   ├── routes/           # Маршруты REST API
│   ├── services/         # Бизнес-логика, запросы и транзакции
│   ├── utils/            # Вспомогательные классы и утилиты
│   ├── app.js            # Конфигурация Express-приложения
│   └── server.js         # Точка входа и запуск сервера
├── .env.example          # Пример переменных окружения
├── .gitignore            # Исключения Git (`node_modules`, `.env`)
├── package.json          # Зависимости и скрипты запуска
└── README.md