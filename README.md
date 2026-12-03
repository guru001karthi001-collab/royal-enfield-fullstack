# Royal Enfield-inspired Full Stack Showroom (Learning Project)

A React + Tailwind CSS + Node.js/Express + MongoDB showroom demo. It is an independent educational project and is not affiliated with Royal Enfield.

## Included features

- Sign up, login, JWT authentication and logout; current account profile + token are stored together in `localStorage.user`.
- Public motorcycle catalogue with search, category filter, price sorting, details and featured bikes.
- User wishlist and compare up to three motorcycles (browser localStorage, separated by account ID).
- Authenticated test-ride requests and a personal dashboard showing bookings and wishlist.
- Rider reviews with 1–5 star ratings; one review per user per motorcycle (subsequent submission updates it).
- Admin dashboard: create, edit and delete motorcycles; view test-ride requests and update their status.
- Admin role protection on backend routes, password hashing, request validation, Helmet and rate limiting.
- Tailwind CSS styling throughout the frontend.


## smpt mail function add it 

## Requirements

- Node.js 18+ and npm
- MongoDB running locally or a MongoDB Atlas connection string

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`: set `MONGO_URI` and a unique random `JWT_SECRET` (at least 32 characters). Then run:

```bash
npm run seed-bikes
npm run dev
```

.env access for frontend ;
VITE_API_URL=http://localhost:5000/api

.env access for backend;
PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/royal_enfield_showroom

JWT_SECRET=your_long_random_secret

CLIENT_URL=http://localhost:5173,http://localhost:5174

ADMIN_NAME=Showroom Admin
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=your_admin_password

CLOUDINARY_CLOUD_NAME= hxz37wzk
CLOUDINARY_API_KEY=238537172115874
CLOUDINARY_API_SECRET=fzhuGevILl72JJMopsmlglMMpdk



SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=karthiklogu49@gmail.com
SMTP_PASS=bccn xphs pllp aahh



Backend health check: `http://localhost:5000/api/health`

## 2. Create an admin account

In another terminal, from the `backend` folder:

```bash
npm run create-admin
```

Follow the prompts. Use the admin account to sign in on the frontend. Do not expose admin creation credentials or give users the ability to self-select the admin role.

## 3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

## Main routes 

- `/` — showroom and motorcycle catalogue
- `/login`, `/signup` — authentication
- `/bikes/:id` — motorcycle details, test ride request and reviews
- `/dashboard` — signed-in user's profile, bookings and wishlist
- `/admin` — admin-only motorcycle and booking management

## API overview

- `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/bikes`, `GET /api/bikes/:id`; admin `POST`, `PUT /:id`, `DELETE /:id`
- Authenticated `POST /api/bookings`, `GET /api/bookings/mine`; admin `GET /api/bookings`, `PATCH /api/bookings/:id/status`
- `GET /api/reviews/:bikeId`; authenticated `POST /api/reviews/:bikeId`

## Notes before production

- Bike photos are added with image URLs in the admin form. For production, use a managed image service such as Cloudinary and validate uploaded file types/size.
- Test-ride bookings are requests only; no live dealership calendar, SMS/email confirmation or payment gateway is connected.
- Password reset email/OTP, production deployment, HTTPS, MongoDB backups, audit logging and formal privacy/terms pages should be added before real customer use.
- Demo bike prices and sample descriptions are placeholders. Verify current model details and pricing with an authorised showroom before publishing.
- Configure `CLIENT_URL` and `VITE_API_URL` for your deployed frontend/backend domains before deployment.



