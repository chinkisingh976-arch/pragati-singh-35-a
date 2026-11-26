# Experiment 11: Express and MongoDB Product API

This project provides RESTful CRUD routes for products with `name`, `price`, and `description`, stored in MongoDB.

## Run

1. Start MongoDB Community Server.
2. From this folder, run `npm install` and `npm start`.
3. By default, the API connects to `mongodb://127.0.0.1:27017/productDB` and listens on port `3000`.

To use a different MongoDB URI or port, set `MONGO_URI` or `PORT` before starting the server.

## Routes

| Method | URL | Purpose |
| --- | --- | --- |
| `POST` | `/products` | Create a product with `name`, `price`, and `description` |
| `GET` | `/products` | List all products |
| `GET` | `/products/:id` | Read a product by its MongoDB `_id` |
| `PUT` | `/products/:id` | Update one or more product fields |
| `DELETE` | `/products/:id` | Delete a product |

Send JSON with the `Content-Type: application/json` header. Product IDs are the MongoDB `_id` values returned by create/read requests.
