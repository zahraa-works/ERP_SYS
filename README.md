# ERP (Enterprise Resource Planning)

## Problem Statement

Managing multi-branch stock, warehouse replenishment, employee access control, and customer ordering across disconnected tools often leads to stock mismatches, delayed restocking, and inconsistent authorization. This application combines internal ERP operations and customer product browsing and ordering into one Next.js (App Router) system backed by MySQL and Prisma ORM, keeping inventory states synchronized and enforcing role-based access and account freeze/reactivation (`isActive`).

## Visual Preview & Dashboard

### Dashboard & System Screens

- **Admin Page (`adminpage`):**
  <img width="1905" height="928" alt="notificationWarehouse" src="https://github.com/user-attachments/assets/9714242d-d480-4117-ad7d-df0bf120f923" />


- **Admin Page Overview (`AdminPage2`):**
  ![Admin Page Overview](./public/image/AdminPge2.jpg)

- **Notifications (`notifications`):**
  ![Notifications](./public/image/notificationWarehouse.jpg)

- **Add Employee (`addemployee`):**
  ![Add Employee](./public/image/addEmployee.jpg)

- **Add Employee (`warehouse`):**
  ![Add Employee](./public/image/warehouse.jpg)


### Visual & Interface Overview

- **Product Catalog & Details:** Browse by category and product type, view branch stock for staff/admin, add warehouse stock (`Main warehouse`) as admin, send restock notifications as warehouse manager, and place orders as a customer.
- **Employees & Access Control:** List employees, toggle account activation/freezing (`isActive`), and manage roles and permissions.

## Scientific & Engineering Value

- **Relational Data Integrity:** Models core domain entities (`Role`, `Permission`, `Employee`, `Branch`, stock records, movements, and orders) with relational constraints so stock updates and orders stay consistent.
- **Layered Access & Account Enforcement:** Combines JWT verification, role/branch checks (`admin`, warehouse manager, customer), and `isActive` validation on both login and status updates, including preventing an admin from freezing their own account.
- **App Router Rendering Discipline:** Separates server data loading and `Suspense` / `connection()` handling from client components to avoid stale state and prerender/build conflicts.
- **Traceable Operational Workflows:** Uses explicit warehouse restock actions and restock request notifications instead of untracked manual balance edits.

## Technologies Used

### 1. Frontend
- **Next.js (App Router):** Page routing, layouts, server components, and client components.
- **React:** State management, effects, modals, and auth context (`AuthContext`).
- **Tailwind CSS:** Responsive layout styling and dark/warm theme design.

### 2. Backend
- **Next.js Route Handlers (`src/app/api/**`):** Server endpoints for catalog data, orders, warehouse replenishment, notifications, employee management, and authentication.
- **Prisma ORM:** Database schema modeling and type-safe queries.
- **MySQL:** Relational database for employees, roles, permissions, branches, inventory, and orders.

### 3. Authentication
- **`jose`:** Creating and verifying JWT tokens stored in HTTP-only cookies.
- **`bcryptjs`:** Password hashing and comparison.
- **RBAC & `isActive` Checks:** Verifying user type, role, branch, and active account status on login and protected routes.

## Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Variables:**
   Create a `.env` file in the project root and add:
   ```env
   DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/YOUR_DATABASE_NAME"
   JWT_SECRET="replace-with-a-strong-secret-key"
   ```

3. **Prepare an empty local development database & generate the Prisma client:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```
   The Prisma models map to the deployed database's existing lowercase table names. Do not run `db push` against production to apply these mappings; they do not change the physical schema.

4. **Run the Application:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

## Environment Variables

| Variable | Description | Required |
| --- | --- | --- |
| `DATABASE_URL` | MySQL connection string used by Prisma | Yes |
| `JWT_SECRET` | Secret key used by `jose` to sign and verify JWT tokens | Yes |

## Project Structure

```text
src/
  app/
    about/
      page.js
    AdminPage/
      addBranch/
      addcategory/
      addemployee/
      addpermissions/
      addproducts/
      addRole/
      addType/
      dashboard/
      employee/
      notification/
      warehouseFinancing/
      page.js
    api/
      admin/
        addBranches/
        addCategory/
        addPermissions/
        addRole/
        addType/
        dashboard/
          route.js
        Product/
        register/
        sales/
          route.js
        warehouseFinancing/
          route.js
      auth/
      branch/
      cart/
        route.js
      getCat/
      getCategory/
      getProduct/
      getType/
      logine/
      logout/
      notifications/
      orders/
      usersRegister/
      warehouse/
    components/
    context/
    lib/
    logine/
    mainpage/
    notification/
    products/
      [id]/
        page.js
      page.js
    usersRegister/
    warehouse/
      notification/
      page.js
    error.js
    favicon.ico
    globals.css
    layout.js
    loading.js
    page.js
  generated/
  middleware.js
prisma/
  schema.prisma
.env
package.json
```
