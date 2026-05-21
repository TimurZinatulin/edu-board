# Образовательная доска

Интерактивная доска в стиле Miro с drag-and-drop, аутентификацией через Supabase и синхронизацией данных в реальном времени.

## Стек

- **React 19** + **TypeScript** + **Vite 6**
- **React Router v7** — маршрутизация
- **Supabase** — аутентификация (email/password) + база данных (PostgreSQL)
- Нативные Pointer Events — drag-and-drop и pan/zoom без библиотек

---

## Быстрый старт

### 1. Создайте проект в Supabase

1. Зайдите на [supabase.com](https://supabase.com) и создайте новый проект.
2. В **Settings → API** скопируйте `Project URL` и `anon public` ключ.

### 2. Настройте переменные окружения

```bash
cp .env.example .env
```

Откройте `.env` и заполните:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Примените миграцию базы данных

В **Supabase Dashboard → SQL Editor** выполните содержимое файла:

```
supabase/migrations/001_board_items.sql
```

Это создаст таблицу `board_items` с Row Level Security (каждый пользователь видит только свои карточки).

### 4. Установите зависимости и запустите

```bash
npm install
npm run dev
```

Откройте `http://localhost:5173`.

---

## Функциональность

### Аутентификация
- Регистрация по email + пароль
- Вход / выход
- Защищённый маршрут `/board` — перенаправление на `/auth` для незалогиненных

### Доска
| Действие | Управление |
|----------|-----------|
| Перетащить карточку | Левая кнопка мыши |
| Панорама | Пробел + ЛКМ, средняя кнопка, или режим «Рука» |
| Масштаб | Колёсико мыши |
| Редактировать текст | Двойной щелчок по карточке |
| Удалить карточку | Выбрать → Delete / Backspace |

### Синхронизация
- Карточки автоматически сохраняются в Supabase с debounce 800 мс
- При первом входе доска заполняется демо-карточками

---

## Структура проекта

```
src/
├── context/
│   └── AuthContext.tsx      # Auth провайдер и хук useAuth
├── hooks/
│   └── useBoardSync.ts      # Загрузка/сохранение карточек через Supabase
├── lib/
│   ├── supabase.ts          # Supabase клиент
│   └── database.types.ts    # Типы таблиц БД
├── components/
│   ├── BoardCanvas.tsx      # Главный канвас (pan, zoom, DnD)
│   ├── BoardCard.tsx        # Карточка на доске
│   ├── Toolbar.tsx          # Панель инструментов
│   └── ProtectedRoute.tsx   # Обёртка для защищённых маршрутов
├── pages/
│   ├── AuthPage.tsx         # Страница входа/регистрации
│   └── BoardPage.tsx        # Страница доски
└── types.ts                 # Общие типы
supabase/
└── migrations/
    └── 001_board_items.sql  # DDL + RLS политики
```
