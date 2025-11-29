<p align="center">
  <img src="https://cdn-icons-png.flaticon.com/512/2881/2881142.png" alt="API Logo" width="96" height="96" />
</p>

<h1 align="center">Warehouse API</h1>

<p align="center">
  <strong>Warehouse & Inventory REST API</strong><br/>
  Items, vendors, stock levels, and audit logs — secured with JWT auth, backed by a JSON datastore, and shipped as a clean Node.js + Express backend.
</p>

<p align="center">
  <a href="https://nodejs.org">
    <img src="https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white" alt="Node.js" />
  </a>
  <a href="https://expressjs.com/">
    <img src="https://img.shields.io/badge/Express-5-black?logo=express&logoColor=white" alt="Express" />
  </a>
  <a href="#">
    <img src="https://img.shields.io/badge/Auth-JWT-orange" alt="JWT Auth" />
  </a>
  <a href="#">
    <img src="https://img.shields.io/badge/Data-Items%2C%20Vendors%2C%20Stock-blueviolet" alt="Items Vendors Stock" />
  </a>
  <a href="#">
    <img src="https://img.shields.io/badge/Tools-Admin%20Reset%20%2B%20Seed-ff69b4" alt="Admin Reset and Seed" />
  </a>
</p>

<p align="center">
  <sub>
    Clone → <code>npm install</code> → <code>npm run dev</code> → hit auth, items, vendors, stock, and admin utilities straight from Postman.
  </sub>
</p>

<p align="center">
  <sub>Clone → <code>npm install</code> → <code>npm run dev</code> → start breaking warehouses in Postman.</sub>
</p>

---

## 1. Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express 5
- **Auth**: JSON Web Tokens (JWT) + `bcryptjs`
- **Config**: `dotenv`
- **Logging**: custom middleware using `morgan`
- **Validation**: `express-validator`
- **Persistence**: JSON file `src/database/data.json` via `readData` / `writeData`

---

## 2. Project Structure

```text
.
├── package.json
├── .env
├── src
│   ├── app.js                # Express app: routes, middleware, JSON pretty-print
│   ├── server.js             # Entry point: loads env, starts HTTP server
│   ├── controllers
│   │   ├── adminController.js   # reset + seed utilities
│   │   ├── itemController.js    # items + filtering/sorting/pagination + stock
│   │   ├── userController.js    # register/login
│   │   ├── vendorController.js  # vendor CRUD with delete guard
│   │   └── stockLogController.js
│   ├── routes
│   │   ├── adminRoutes.js    # /api/admin
│   │   ├── itemRoutes.js     # /api/items
│   │   ├── userRoutes.js     # /api/users
│   │   ├── vendorRoutes.js   # /api/vendors
│   │   └── stockLogRoutes.js # /api/stock-logs
│   ├── middleware
│   │   ├── auth.js           # JWT auth
│   │   ├── role.js           # role-based access control
│   │   ├── logger.js         # request logging
│   │   ├── 404handler.js     # 404 handler
│   │   └── errorHandler.js   # error responses
│   └── database
│       ├── db.js             # read/write/reset helpers
│       └── data.json         # JSON datastore
```

---

## 3. Getting Started

### 3.1. Install Dependencies

```powershell
cd "d:\Warehouse Api"
npm install
```

### 3.2. Environment Variables

Create or edit `.env` in the project root:

```env
PORT=6767               # or any free port you prefer
JWT_SECRET=mujimuji     # change for something secret in real use
```

### 3.3. Run the API

```powershell
cd "d:\Warehouse Api"

# Development (auto-reload using nodemon)
npm run dev

# Or plain Node
npm start
```

Server will log something like:

```text
Server is running on port http://localhost:6767
```

Base URL: `http://localhost:6767`

Health check:

```http
GET /
→ { "message": "Welcome to the Warehouse API" }
```

---

## 4. Authentication & Roles

### 4.1. Register

```http
POST /api/users/register
Content-Type: application/json
```

Body:

```json
{
  "name": "Admin User",
  "email": "admin@warehouse.com",
  "password": "admin123",
  "role": "admin"   // optional: "admin" or "staff"; defaults to "staff"
}
```

Rules:
- `name`, `email`, `password` are required.
- If `role` is missing/invalid, the user is created as `staff`.

### 4.2. Login

```http
POST /api/users/login
Content-Type: application/json
```

Body:

```json
{
  "email": "admin@warehouse.com",
  "password": "admin123"
}
```

Success response:

```json
{
  "message": "Login successful",
  "token": "<JWT_TOKEN>"
}
```

JWT payload example:

```json
{
  "user": { "id": 1, "role": "admin" },
  "iat": 1732850000,
  "exp": 1732853600
}
```

### 4.3. Using the Token

Every protected endpoint requires:

```http
Authorization: Bearer <JWT_TOKEN>
```

Roles used in the API:
- `admin` – full access, including destructive actions and admin tools.
- `staff` – can create/update items and adjust stock but not perform admin-only actions.

---

## 5. Data Model (JSON File)

The JSON datastore in `src/database/data.json` roughly looks like:

```json
{
  "users": [],
  "items": [],
  "vendors": [],
  "stockLogs": []
}
```

All controllers read/write through `readData()` / `writeData()` from `src/database/db.js`.

---

## 6. Items API

**Base path:** `/api/items`

All item routes require authentication.

### 6.1. List Items with Filtering / Sorting / Pagination

```http
GET /api/items
Authorization: Bearer <token>
```

Query params (all optional):
- `category` – filter by exact category (e.g. `Electronics`)
- `vendor_id` – `number`, only items from a specific vendor
- `min_price`, `max_price` – numeric price range
- `min_stock`, `max_stock` – numeric stock range
- `sort` – field name to sort by (`price`, `name`, `stock`, etc.)
- `order` – `asc` (default) or `desc`
- `page` – page number (default `1`)
- `limit` – items per page (default `10`)

Example:

```http
GET /api/items?category=Electronics&min_stock=10&sort=price&order=asc&page=1&limit=20
```

Response:

```json
{
  "page": 1,
  "limit": 20,
  "total": 3,
  "items": [
    {
      "id": 1,
      "name": "Gaming Laptop RTX 4090",
      "price": 2499.99,
      "category": "Electronics",
      "vendor_id": 1,
      "stock": 25,
      "description": "High-end gaming laptop with RTX 4090 GPU",
      "createdAt": "2025-11-28T00:00:00.000Z"
    }
  ]
}
```

### 6.2. Create Item *(admin, staff)*

```http
POST /api/items
Authorization: Bearer <admin_or_staff_token>
Content-Type: application/json
```

Body:

```json
{
  "name": "Wireless Mouse",
  "price": 29.99,
  "category": "Electronics",
  "vendor_id": 1,
  "stock": 150,
  "description": "Ergonomic wireless mouse"
}
```

### 6.3. Get Item by ID

```http
GET /api/items/:id
Authorization: Bearer <token>
```

### 6.4. Update Item *(admin, staff)*

```http
PUT /api/items/:id
Authorization: Bearer <admin_or_staff_token>
Content-Type: application/json
```

### 6.5. Delete Item *(admin)*

```http
DELETE /api/items/:id
Authorization: Bearer <admin_token>
```

### 6.6. Update Stock *(admin, staff)*

```http
POST /api/items/:id/stock
Authorization: Bearer <admin_or_staff_token>
Content-Type: application/json
```

Body:

```json
{
  "quantity": -5,
  "reason": "Customer return"
}
```

Notes:
- `quantity` can be positive (add stock) or negative (remove stock).
- A `stockLog` entry is created for every change (with timestamp and optional `user_id`).

### 6.7. Get Stock for an Item

```http
GET /api/items/:id/stock
Authorization: Bearer <token>
```

---

## 7. Vendors (Warehouses)

**Base path:** `/api/vendors`

All vendor routes require authentication; writes are restricted to `admin`.

### 7.1. List Vendors

```http
GET /api/vendors
Authorization: Bearer <token>
```

### 7.2. Create Vendor *(admin)*

```http
POST /api/vendors
Authorization: Bearer <admin_token>
Content-Type: application/json
```

Body:

```json
{
  "name": "Main Warehouse",
  "contact_email": "main@warehouse.com",
  "phone": "+1-555-0100",
  "address": "123 Main St, City, State 12345"
}
```

### 7.3. Get Vendor by ID

```http
GET /api/vendors/:id
Authorization: Bearer <token>
```

### 7.4. Update Vendor *(admin)*

```http
PUT /api/vendors/:id
Authorization: Bearer <admin_token>
Content-Type: application/json
```

### 7.5. Delete Vendor *(admin, guarded)*

```http
DELETE /api/vendors/:id
Authorization: Bearer <admin_token>
```

Business rule:
- You **cannot delete a vendor** if there are items with `vendor_id` pointing to it.
- API returns `400` with `"Cannot delete vendor with associated items"` in that case.

---

## 8. Admin Utilities

**Base path:** `/api/admin`

All admin routes require:

```http
Authorization: Bearer <admin_token>
```

### 8.1. Reset Database

```http
DELETE /api/admin/reset
Authorization: Bearer <admin_token>
```

- Calls `resetData()` to wipe `users`, `items`, `vendors`, and `stockLogs`.
- Response:

```json
{
  "message": "Database reset successfully. All users, items, vendors, and logs have been cleared."
}
```

### 8.2. Seed Database with Template Data

```http
POST /api/admin/seed
Authorization: Bearer <admin_token>
```

Adds:
- Users (if DB has no users yet):
  - `admin@warehouse.com` / `admin123` (role: `admin`)
  - `staff@warehouse.com` / `admin123` (role: `staff`)
- Multiple template vendors (Tech supplies, office furniture, industrial equipment)
- Multiple template items across electronics, furniture, tools, and safety categories.

Sample response:

```json
{
  "message": "Database seeded successfully",
  "added": {
    "users": 2,
    "vendors": 3,
    "items": 9
  }
}
```

**Recommended demo flow:**
1. `DELETE /api/admin/reset`
2. `POST /api/admin/seed`
3. `POST /api/users/login` with `admin@warehouse.com` / `admin123`
4. Call `GET /api/vendors`, `GET /api/items`, etc.

---

## 9. Error Handling & Logging

- All controllers throw or pass errors to a centralized `errorHandler` middleware.
- Typical error shape:

```json
{
  "message": "Invalid credentials"
}
```

- `404handler` is used for unknown routes.
- `logger` middleware logs incoming requests (method, path, status, etc.).
- `app.set('json spaces', 2)` is enabled so JSON responses are pretty in Postman.

---

## 10. Quick Postman Cheatsheet

Assuming `PORT=6767` and using seeded data:

1. **Seed (optional but recommended)**
   - `POST http://localhost:6767/api/admin/seed`

2. **Login as admin**
   - `POST http://localhost:6767/api/users/login`
   - Body: `{ "email": "admin@warehouse.com", "password": "admin123" }`
   - Copy `token` from response.

3. **Use token for protected routes**
   - Add header: `Authorization: Bearer <token>`
   - `GET http://localhost:6767/api/vendors`
   - `GET http://localhost:6767/api/items?sort=price&order=asc`
   - `POST http://localhost:6767/api/items` (create item)
   - `POST http://localhost:6767/api/items/:id/stock` (adjust stock)

4. **Reset & reseed when needed**
   - `DELETE http://localhost:6767/api/admin/reset`
   - `POST http://localhost:6767/api/admin/seed`

---

## 11. What This Project Is Great For

- Practicing Postman and REST API workflows.
- Testing JWT-based auth + role-based access control.
- Quickly spinning up realistic warehouse/inventory data with the `/api/admin/seed` endpoint.
- Using a simple JSON-backed data layer without needing a database.

If you want to add a frontend later, this README gives you all the endpoints and rules you need to build a clean dashboard on top of this API.

---

_Built to be cloned, tweaked, and shipped. Drop it into GitHub, open Postman, and you’ve got a complete warehouse backend ready to play with._
