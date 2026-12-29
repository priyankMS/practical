# Product Inventory Server

Express 5 and MongoDB (Mongoose) API for the Product Inventory System.

## Setup

Needs Node 20.19+ and a MongoDB database (local or Atlas).

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | start with nodemon |
| `npm start` | start with node |
| `npm run seed` | sync indexes and insert the categories (safe to run again) |
| `npm test` | run the unit and API tests |

## Tests

```bash
npm test
```

Uses the Node built-in test runner and an in-memory MongoDB (`mongodb-memory-server`), so no database setup is needed and no real data is touched. The first run downloads a MongoDB binary, which is cached after that.

- `tests/unit`: pagination and shared helpers.
- `tests/api`: every endpoint, including validation rules, duplicate names, pagination, search, the category filter and error responses.

## Environment

| Variable | Description |
| --- | --- |
| `APP_NAME` | application name |
| `APP_MODE` | `development` or `production`. In production, indexes are not built automatically, so run `npm run seed` once on deploy |
| `PORT` | server port |
| `ALLOWED_ORIGINS` | comma separated list of origins allowed by CORS |
| `MONGO_URI` | MongoDB connection string, including the database name |

## Layout

| Folder | Purpose |
| --- | --- |
| `routes/Admin` | route, validator, controller |
| `controllers/` | thin handlers built with `controllers/handle.js` |
| `services/` | business logic and queries |
| `validators/` | request validation with express-validator |
| `resources/` | response shapes |
| `models/` | Mongoose schemas and indexes |
| `seeders/` | category seeder, data in `config/categories.js` |
| `middleware/` | request logging, 404, error handler |
| `helpers/`, `utils/` | response, pagination and small shared functions |
| `config/` | constants, database connection, logger |
| `app.js` | the Express app, used by `index.js` and by the tests |
| `tests/` | unit tests and API tests |

Import with `@/` from the project root.

## Endpoints

Base path: `/api/admin`

| Method | Path | Description |
| --- | --- | --- |
| GET | `/categories` | all categories, sorted by name |
| GET | `/products` | paginated product list |
| GET | `/products/:id` | one product |
| POST | `/products` | create a product |
| PUT | `/products/:id` | update a product |
| DELETE | `/products/:id` | delete a product |

### List query

| Param | Description |
| --- | --- |
| `page` | page number, default `1` |
| `per_page` | items per page, default `10`, max `100` |
| `search` | case-insensitive match on the product name |
| `categories` | comma separated category ids. A product is returned if it has any of them |

Products are sorted by newest first.

### Product body

| Field | Rule |
| --- | --- |
| `name` | required, unique (case-insensitive), max 50 characters |
| `description` | required, max 1000 characters |
| `quantity` | required, whole number from 0 to 2147483647 |
| `categories` | required, array of at least one valid category id |

### Response format

```json
{ "code": 200, "message": "Products fetched", "data": {} }
```

Errors:

```json
{ "code": 422, "message": "Name is required", "error": ["Name is required"] }
```

| Code | Meaning |
| --- | --- |
| 201 | created |
| 400 | malformed JSON |
| 404 | product or route not found |
| 409 | a product with this name already exists |
| 422 | validation failed |
| 500 | unexpected error |

## Database

- `categories`: unique index on `name`.
- `products`: `categories` holds category ObjectIds.
  - unique, case-insensitive index on `name`
  - index on `created_at, _id` for the default list
  - index on `categories, created_at, _id` for the category filter
