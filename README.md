# HireSphere

Full-stack Applicant Tracking System (ATS) built with the MERN stack (MongoDB, Express, React, Node.js), Tailwind CSS, and Socket.IO.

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
| Admin     | `admin@hiresphere.test`        |
| Recruiter | `recruiter@hiresphere.test`    |
| Recruiter | `recruiter2@hiresphere.test`   |
| Candidate | `candidate@hiresphere.test`    |
| Candidate | `candidate2@hiresphere.test`   |
| Candidate | `candidate3@hiresphere.test`   |

The seed script also generates simple PDF resumes under `server/uploads/`. That folder is gitignored.

## Deploying to Render

The repository includes `render.yaml`, which creates two services:

- `hiresphere-api`: Node.js API on Render's free web-service plan.
- `hiresphere-web`: React static site built by Vite.

### Blueprint deployment

1. Push this repository to GitHub or GitLab.
2. Create a MongoDB Atlas cluster and database user.
3. In Atlas **Network Access**, allow Render traffic. For a demo you can temporarily allow `0.0.0.0/0`; restrict it later if your Render plan provides stable outbound IPs.
4. In Render, choose **New → Blueprint** and select the repository.
5. When Render prompts for secret values, provide:
   - `MONGO_URI`: your MongoDB Atlas connection string
   - `SEED_PASSWORD`: password for the demo accounts, if you want seeded data
6. Render automatically generates `JWT_SECRET` and connects `CLIENT_URL`, `VITE_API_URL`, and `VITE_SOCKET_URL` between the two services.
7. After deployment, run the seed script against the same `MONGO_URI`:

   ```bash
   npm run seed --prefix server
   ```

   You can also use Render Shell on the API service if it is available.

### Manual deployment

If you do not use the Blueprint:

1. Create a Render **Web Service** for `server/`:
   - Build command: `npm ci`
   - Start command: `npm start`
   - Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, optional `SEED_PASSWORD`
2. Create a Render **Static Site** for `client/`:
   - Build command: `npm ci && npm run build`
   - Publish directory: `dist`
   - Environment variables:
     - `VITE_API_URL=https://your-api-service.onrender.com` or `https://your-api-service.onrender.com/api`
     - `VITE_SOCKET_URL=https://your-api-service.onrender.com`
3. Set the API service's `CLIENT_URL` to the static site's URL.
4. Redeploy the static site after changing `VITE_*` variables because Vite embeds them at build time.

Notes:

- Render's free API service sleeps after inactivity, so the first request can take a while.
- Uploaded files are stored under `server/uploads`. On Render's free plan that filesystem is ephemeral, so uploaded resumes/images may disappear after a restart or redeploy unless you add persistent storage or external file storage.
- The current password-reset flow returns the reset token in the API response so the demo UI can work without email delivery. Replace it with email-based reset before using the app with real users.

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
