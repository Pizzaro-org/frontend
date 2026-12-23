# Pizzaro — онлайн-сервис для заказа пиццы

Веб-приложение для заказа пиццы с доставкой. Каталог с настраиваемыми позициями, корзина, оформление заказа, личный кабинет и админ-панель для управления меню и заказами.

---

## О проекте

Pizzaro — фронтенд на Next.js для шести сервисов Go. Разделено на клиентскую часть и админ-панель.

**Клиентская часть**

- **Меню** — секции с карточками блюд, варианты размера, добавки и модальное окно конфигурации
- **Корзина** — добавление позиций, изменение количества, расчёт итоговой суммы
- **Оформление заказа** — адрес доставки, выбор времени, способ оплаты
- **Профиль** — данные пользователя, сохранённые адреса, история заказов
- **Авторизация** — вход по email через одноразовый OTP-код

**Админ-панель**

- **Меню** — CRUD секций и продуктов, загрузка изображений, гибкая JSON-схема вариантов и добавок
- **Заказы** — список заказов с пагинацией, смена статуса (Принято → Готовится → Доставляется → Доставлено)

**Стек**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Sass](https://img.shields.io/badge/Sass-1.93-CC6699?logo=sass&logoColor=white)

![NextAuth.js](https://img.shields.io/badge/NextAuth.js-4-000000)

![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

---

## Скриншоты

| Меню |
|------|
| ![Меню](docs/screenshots/menu.png) |
| ![Меню](docs/screenshots/menu-popup.png) |

| Корзина и оформление |
|----------------------|
| ![Корзина](docs/screenshots/cart.png) |
| ![Оформление заказа](docs/screenshots/checkout.png) |

| Профиль |
|---------|
| ![Профиль](docs/screenshots/profile.png) |

| Админ-панель |
|--------------|
| ![Управление меню](docs/screenshots/admin-menu.png) |
| ![Заказы](docs/screenshots/admin-orders.png) |

---

## Запуск

Для Kind используйте [инструкцию infra](https://github.com/Pizzaro-org/infra). values.yaml в корне задаёт DNS-имена сервисов, порт и ссылку на Secret. Образ собирается из frontend/.Dockerfile.

Через HAProxy сайт доступен по адресу http://pizzaro.localhost, интерфейс Mailpit — http://mail.pizzaro.localhost. Весь путь / сайта, включая /api, обслуживает Next.js. Go-сервисы через Ingress не публикуются.

Для отдельной разработки скопируйте .env.example в .env.local и задайте адреса шести API, доступные из контейнера, и серверные токены. Выполните `docker compose -f docker-compose.dev.yml up`. Не публикуйте секреты в NEXT_PUBLIC_*.

## Границы приложения

Next.js хранит сессии NextAuth, отображает страницы и проверяет доступ перед передачей запросов Go-сервисам. Каталог, заказы, профили, проверка учётных данных, письма и изображения обслуживаются отдельными API. Корзина остаётся в localStorage. Проверка процесса доступна по /api/health.
