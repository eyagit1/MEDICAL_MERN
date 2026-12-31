# Medical Clinic (MERN)

Web application to manage the doctors, patients, appointments and consultation reports of a clinic.

## Technologies

| Part | Tools |
|---|---|
| Database | MongoDB, Mongoose |
| Back end | Node.js, Express, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv` |
| Front end | React, Vite, React Router, Redux Toolkit, Context API, Axios |
| AI | Google Gemini (`@google/genai`), called only by Express |
| Hosting | MongoDB Atlas, Render, Vercel |

## The 5 models

| Model | Content | Relation |
|---|---|---|
| `User` | name, email, hashed password, role (`user` or `admin`) | |
| `PatientFile` | birth date, phone, blood type, allergies | 1:1 with `User` |
| `Doctor` | name, specialty, presentation, `patients: [User]` | **N:N** with `User` |
| `Appointment` | date, reason, status | 1:N from `User` and from `Doctor` |
| `Report` | diagnosis, treatment | 1:1 with `Appointment` |

## Roles

- **Patient (`user`)**: fills in a medical file, joins or leaves doctors, books, changes or deletes appointments, reads their own reports, changes their name and password.
- **Administrator (`admin`)**: manages doctors, sees and deletes patients, confirms or cancels appointments, writes and edits reports.

Registration always creates a patient. The admin is created by `npm run seed`.

## Run locally

Copy `back/.env.example` to `back/.env` and fill it in (including `ADMIN_PASSWORD`).

```bash
# Terminal 1
cd back
npm install
npm run seed    # once: creates the admin and 3 doctors
npm run dev     # http://localhost:5000

# Terminal 2
cd front
npm install
npm run dev     # http://localhost:5173
```

## API

| Method | Route | Access |
|---|---|---|
| POST | `/api/users/register`, `/api/users/login` | Public |
| GET, PUT | `/api/users/profile` | Logged in |
| GET | `/api/users` | Admin |
| DELETE | `/api/users/:id` | Admin |
| POST | `/api/files` | Logged in |
| GET, PUT, DELETE | `/api/files/me` | Logged in |
| GET | `/api/files` | Admin |
| GET | `/api/doctors`, `/api/doctors/:id` | Public |
| GET | `/api/doctors/mine` | Logged in |
| POST | `/api/doctors` | Admin |
| PUT, DELETE | `/api/doctors/:id` | Admin |
| GET | `/api/doctors/:id/patients` | Admin |
| POST, DELETE | `/api/doctors/:id/patients` | Patient (join, leave) |
| GET, POST | `/api/appointments` | Logged in |
| GET, DELETE | `/api/appointments/:id` | Owner or admin |
| PUT | `/api/appointments/:id` | Owner |
| PUT | `/api/appointments/:id/status` | Admin |
| GET | `/api/reports`, `/api/reports/:id` | Owner or admin |
| POST | `/api/reports` | Admin |
| PUT, DELETE | `/api/reports/:id` | Admin |
| POST | `/api/ai/bio` | Admin |
| GET | `/api/health` | Public |

## Deployment

1. **Atlas**: create a free M0 cluster, a database user, and allow `0.0.0.0/0` in Network Access. Copy the connection string and add the database name `/clinic`.
2. **Render** (Web Service): root directory `back`, build `npm install`, start `npm start`. Variables: `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGINS`, `GEMINI_API_KEY` (optional), `GEMINI_MODEL`.
3. **Admin**: put the Atlas string in your local `back/.env`, then run `npm run seed` once.
4. **Vercel**: root directory `front`, preset Vite. Variable: `VITE_API_URL=https://<your-api>.onrender.com/api`.
5. On Render, set `CORS_ORIGINS` to the Vercel URL (no trailing slash).

## Online links

- Front end: _to add_
- API: _to add_
