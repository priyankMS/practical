# Product Inventory Admin

React and Vite admin panel for the Product Inventory System. It talks to the API in `../server`.

## Setup

Needs Node 20.19+ and the server running.

```bash
npm install
cp .env.example .env
npm run dev
```

The app runs on `http://localhost:5173`. Add that origin to `ALLOWED_ORIGINS` in the server `.env`.

| Script | Purpose |
| --- | --- |
| `npm run dev` | start the dev server |
| `npm run build` | production build into `dist/` |
| `npm run preview` | serve the production build |

## Environment

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API base URL, default `http://localhost:5050/api/admin` |

## Features

- Product list with name, category tags and added on date.
- Numbered pagination.
- Search by name and a multi-select category filter. A product shows if it has any of the selected categories.
- Add and edit a product in a modal. Name is required, unique and up to 50 characters. Description, quantity and at least one category are required.
- Delete with a confirmation box.
- Client-side validation that matches the server rules, plus server errors shown in the form.
- Toast messages for success and failure.

## Layout

| Folder | Purpose |
| --- | --- |
| `src/pages` | `ProductList` |
| `src/components` | modals, category select, pagination, layout |
| `src/api` | axios client and API calls |
| `src/hooks` | `useDebounce` |
| `src/utils` | validation rules, error and date helpers |
