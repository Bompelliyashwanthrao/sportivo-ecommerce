# SPORTIVO — Full-Stack Sports E-Commerce Platform

> **GEAR UP. GAME ON.**

SPORTIVO is a beginner-friendly, full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** sports e-commerce web application built for selling individual sports equipment, men's & women's sportswear, and complete all-in-one sports kits—including an interactive **8-Step Custom Sports Kit Builder**.

---

## Key Implementation Decisions

1. **Beginner-Friendly MERN Architecture**: Uses clean JavaScript (ES6+), React Context API (`AuthContext`, `CartContext`) instead of complex state libraries, and standard REST APIs organized into `models/`, `controllers/`, `routes/`, and `middleware/`.
2. **Server-Side Security & Validation**:
   - Passwords are salted and hashed with `bcryptjs`.
   - Stateless authentication uses `jsonwebtoken` (JWT) with `protect` and `adminOnly` middleware.
   - Order totals, discounts, and stock availability are validated on the backend in `orderController.js` rather than trusting client-side prices.
3. **Graceful Demo Mode (No MongoDB Credentials Required to Preview)**:
   - If `MONGO_URI` is not yet configured in `backend/.env`, the Express server starts cleanly with a setup warning and `/api/health` reports `dbConnected: false`.
   - The React frontend detects this and runs seamlessly in **Demo Mode** using 51 sample products and 13 complete sports kits, with local cart, wishlist, order placement, and admin preview.
4. **Design System**: High-contrast dark athletic aesthetic (`#101010` primary, `#242424` secondary, `#C6F432` Electric Lime accent, `#F5F5F0` light contrast showcase) paired with **Barlow Condensed** headings and **Inter** body typography.

---

## Project Folder Structure

```text
sportss/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── categoryController.js
│   │   ├── kitController.js
│   │   ├── orderController.js
│   │   ├── productController.js
│   │   └── reviewController.js
│   ├── data/seedData.js
│   ├── middleware/
│   │   ├── adminMiddleware.js
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Category.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   ├── Review.js
│   │   ├── SportsKit.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── kitRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── productRoutes.js
│   │   └── reviewRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── public/images/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CartItem.jsx
│   │   │   ├── CategoryCard.jsx
│   │   │   ├── FilterSidebar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── SearchBar.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── data/demoData.js
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Equipment.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── KitBuilder.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MyOrders.jsx
│   │   │   ├── ProductDetails.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── SportsKits.jsx
│   │   │   ├── Sportswear.jsx
│   │   │   └── Wishlist.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── catalogService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Local Setup & Installation

### 1. Backend Setup

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and update your MongoDB Atlas connection string:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/sportivo?retryWrites=true&w=majority
JWT_SECRET=your_secure_random_secret_here
CLIENT_URL=http://localhost:5173
```

Seed the database with 51 products, 13 complete sports kits, categories, and demo accounts:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`.

---

## Demo Accounts

After running `npm run seed` (or while running in Demo Mode):

- **Customer**: `rahul@sportivo.in` / `Player@123`
- **Admin**: `admin@sportivo.in` / `Admin@123`

---

## GitHub Setup Instructions

```bash
git init
git add .
git commit -m "Initial commit: SPORTIVO full-stack MERN e-commerce platform"
git branch -M main
git remote add origin https://github.com/<your-username>/sportivo-ecommerce.git
git push -u origin main
```

---

## Deployment Guide

### Backend on Render
1. Push your code to GitHub.
2. Create a new **Web Service** on [Render](https://render.com) pointing to your repo with **Root Directory** set to `backend`.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Add Environment Variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `NODE_ENV=production`.

### Frontend on Vercel
1. Import the same GitHub repository in [Vercel](https://vercel.com) with **Root Directory** set to `frontend`.
2. Framework Preset: **Vite**.
3. Add Environment Variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
4. Deploy!
