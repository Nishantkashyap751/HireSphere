# HireSphere

Full-stack Applicant Tracking System (ATS) built with the MERN stack (MongoDB, Express, React, Node.js), Tailwind CSS, Socket.IO, and Cloudinary for file storage.

## Live Demo

- **Frontend:** https://hire-sphere-sage.vercel.app
- **Backend API:** https://hiresphere-api-l1pf.onrender.com

The app is deployed with backend on Render (Node.js) and frontend on Vercel (React), with MongoDB Atlas for data and Cloudinary for file storage.

## Project Structure

```text
├── client/
│   ├── src/
│   │   ├── api/            # Axios client, JWT interceptor, upload URL helper
│   │   ├── components/     # Navbar, JobCard, NotificationBell, ProtectedRoute
│   │   ├── context/        # AuthContext and ToastContext
│   │   ├── pages/          # Role dashboards, jobs, profile, interviews
│   │   ├── App.jsx         # Routes
│   │   └── main.jsx        # React entry point
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── controllers/    # Business logic per module
│   │   ├── middleware/     # JWT auth, role checks, Multer uploads
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express /api/* routes
│   │   ├── scripts/        # Optional demo-data seed script
│   │   ├── app.js          # Express app & middleware
│   │   └── server.js       # HTTP server & Socket.IO setup
│   ├── .env.example
│   └── package.json
├── render.yaml             # Optional Render Blueprint
├── .gitignore
└── package.json            # Root scripts (dev, seed, build)
```

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. Create environment files from the examples:

   ```bash
   copy server\.env.example server\.env
   copy client\.env.example client\.env
   ```

   `server/.env` needs:

   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/hiresphere
   JWT_SECRET=replace-with-a-long-random-string
   CLIENT_URL=http://localhost:5173
   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
   CLOUDINARY_CLOUD_NAME=<cloud_name>
   CLOUDINARY_API_KEY=<api_key>
   CLOUDINARY_API_SECRET=<api_secret>
   SEED_PASSWORD=choose-a-password-for-demo-accounts
   ```

   `client/.env` needs:

   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

   The client runs at `http://localhost:5173` and the API runs at `http://localhost:5000`.

## Optional Demo Data

The app starts with an empty database. To create demo users, companies, jobs, profiles, applications, interviews, feedback, saved jobs, notifications, reports, and activity logs, run:

```bash
npm run seed
```

or:

```bash
npm run seed --prefix server
```

`SEED_PASSWORD` in `server/.env` is used for every seeded account. The script is safe to rerun because it updates the same demo records instead of creating duplicates.

Demo accounts:

| Role      | Email                          |
| --------- | ------------------------------ |
| Admin     | `admin@hiresphere.com`        |
| Recruiter | `recruiter@hiresphere.test`    |
| Recruiter | `recruiter2@hiresphere.test`   |
| Candidate | `candidate@hiresphere.test`    |
| Candidate | `candidate2@hiresphere.test`   |
| Candidate | `candidate3@hiresphere.test`   |

The seed script uploads resumes to Cloudinary instead of local storage.

## Deployment

The live deployment uses:

- **Backend:** Render (Node.js) — https://hiresphere-api-l1pf.onrender.com
- **Frontend:** Vercel (React) — https://hire-sphere-sage.vercel.app
- **Database:** MongoDB Atlas
- **File Storage:** Cloudinary (resumes, profile pictures, company logos)

### Backend on Render

1. Create a Render **Web Service** from the GitHub repo
2. Settings:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
3. Environment Variables:
   ```
   NODE_ENV=production
   MONGO_URI=<your Atlas connection string>
   JWT_SECRET=<long random string>
   CLIENT_URL=https://<your-vercel-app>.vercel.app
   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
   CLOUDINARY_CLOUD_NAME=<cloud_name>
   CLOUDINARY_API_KEY=<api_key>
   CLOUDINARY_API_SECRET=<api_secret>
   ```

### Frontend on Vercel

1. Create a Vercel project from the same GitHub repo
2. Settings:
   - Root Directory: `client`
   - Framework: Vite (auto-detected)
3. Environment Variables (set before deploying):
   ```
   VITE_API_URL=https://<your-render-app>.onrender.com/api
   VITE_SOCKET_URL=https://<your-render-app>.onrender.com
   ```

### Notes

- Render's free tier sleeps after 15 min idle — first request takes ~30s. Use a cron ping (e.g., cron-job.org) every 5-10 min to keep it awake.
- `CLIENT_URL` on Render must exactly match the Vercel domain (no trailing slash) for CORS to work.
- All file uploads go to Cloudinary — no local filesystem storage needed.

## Technology Stack

- **Frontend:** React 18, React Router, Tailwind CSS 4, Socket.IO Client, Axios
- **Backend:** Node.js, Express, Socket.IO, JWT (bcryptjs)
- **Database:** MongoDB (Mongoose ODM) — MongoDB Atlas
- **File Storage:** Cloudinary (resumes, profile pictures, company logos)
- **Deployment:** Render (backend), Vercel (frontend)

## Key Features

- **Role-based access:** Candidates, Recruiters, and Admins with dedicated dashboards
- **Job management:** Create, edit, close, and reopen job postings with applicant tracking
- **Application workflow:** Apply with resume/cover letter, status updates, interview scheduling
- **Resume parsing:** Extract email, phone, and skills from uploaded PDFs
- **Real-time notifications:** WebSocket-based notifications for applications and status changes
- **Company verification:** Admin approval for recruiter companies
- **Interview management:** Schedule, reschedule, complete interviews with structured feedback
- **Offer letters:** Generate downloadable offer letters for selected candidates
- **Admin console:** User/company approval, job moderation, report resolution, activity logs

---

## How to Use the Site

### Candidate / job seeker

1. Open the site and choose **Get started** or **Sign in**.
2. Register as **Job Seeker / Candidate**, or use a seeded candidate account.
3. Browse jobs from the **Jobs** page, use the filters, open a job, save it, or apply with a PDF resume/cover letter.
4. Open **Dashboard** to see application status history and saved jobs. A **Selected** application shows an offer-letter download button.
5. Open **Profile** to update contact details, skills, education, experience, certifications, projects, links, resume, and profile picture. The resume parser can extract email, phone, and common skills from a PDF.
6. Open **Interviews** to view scheduled interviews, download an `.ics` file, and check recruiter feedback.
7. Use the bell icon for notifications and the **Report** button on a job page when needed.

### Recruiter / employer

1. Register as **Recruiter / Employer**.
2. Go to **Company** and register or update the company profile. The company starts as `pending` until an admin approves it.
3. Go to **Manage Jobs** to create, edit, close, reopen, or delete job postings.
4. Go to **Dashboard** for job counts, applicant totals, selection rate, and hiring-funnel status counts.
5. From a job, open **Applicants** to:
   - filter by status or candidate skill
   - view candidate profile and resume
   - update application status
   - save internal recruiter notes
   - schedule interviews
   - download an offer letter for selected candidates
6. Go to **Interviews** to reschedule, complete, cancel, or add structured interview feedback.
7. Use the bell icon for application and interview notifications.

### Admin

Admin accounts cannot be created through public registration. Use the seeded admin account or create one directly in MongoDB.

1. Sign in with the admin account.
2. The navbar shows **Admin**; open `/admin/dashboard`.
3. From the admin console you can:
   - view total users, companies, jobs, and applications
   - approve or reject company verification
   - activate or suspend users
   - remove jobs
   - review and resolve reports
   - inspect recent admin activity logs

Admin moderation is separate from recruiter management: admins do not post jobs or run hiring workflows; they oversee platform safety and verification.
