# PetCare – Appointment Booking and Pet Marketplace

Full-stack application using React + Vite, Node.js + Express, and MySQL (XAMPP/phpMyAdmin).

## Included features

- Separate role-based Admin, Doctor, and User dashboards
- Login redirects users to the correct dashboard based on their database role
- Admin: view accounts, manage doctor availability, update appointment status, approve/reject pet sale listings
- Doctor: view appointments assigned to their linked doctor profile, view owner/pet details, confirm and complete appointments
- User: manage pet profiles, book and view appointments, browse approved pet listings, submit pet listings for approval, mark approved listings as sold
- JWT authentication and bcrypt password hashing

## Requirements

- Node.js 18+
- XAMPP with Apache and MySQL running (phpMyAdmin is used to run SQL)
- VS Code

## A. Existing database upgrade (for an existing PetCare installation)

1. Start XAMPP and start **Apache** and **MySQL**.
2. Open `http://localhost:8080/phpmyadmin`.
3. Select the `petcare` database on the left.
4. Click **Import** and choose `database/petcare_upgrade_roles_marketplace.sql`, then click **Import/Go**.
   - Alternatively, open the file, copy its SQL, paste it in the database **SQL** tab, and click **Go**.
5. This one-time upgrade adds the `doctor` role, links the doctor account to the first doctor profile, and creates the pet marketplace table.
6. The migration expects an existing account with email `doctor@gmail.com`. If your doctor login uses another email, edit that email in the migration before running it, or update the doctor profile link manually.

**Important:** Run the upgrade file only once on an existing database. Do not re-import `petcare.sql` into your existing database because that is the initial schema file.

## B. Set the three account roles

Register the three accounts through the PetCare registration page first. Then run this in phpMyAdmin → `petcare` → SQL, replacing the sample emails if needed:

```sql
UPDATE users SET role='admin' WHERE email='admin@gmail.com';
UPDATE users SET role='doctor' WHERE email='doctor@gmail.com';
UPDATE users SET role='user' WHERE email='user@gmail.com';
```

Sign out and sign back in after changing a role so the login token is refreshed.

## C. Backend setup

Open a VS Code terminal in the `backend` folder:

```bash
npm install
```

Copy `.env.example` to `.env`. Set your own MySQL password and a private JWT secret. Do not share your `.env` file.

Start the backend:

```bash
npm run dev
```

Backend: `http://localhost:5000`  
Health check: `http://localhost:5000/api/health`

## D. Frontend setup

Open a second VS Code terminal in the `frontend` folder:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Dashboard URLs

- Admin: `http://localhost:5173/admin`
- Doctor: `http://localhost:5173/doctor`
- User: `http://localhost:5173/dashboard`
- Pet marketplace (user login): `http://localhost:5173/marketplace`

Routes are role-protected. A logged-in account cannot open another role's dashboard.

## Doctor profile assignment

The upgrade migration links `doctor@gmail.com` to the first doctor row in the `doctors` table. If you need to link another doctor account/profile, update the `doctors.user_id` field in phpMyAdmin. A doctor can only see appointments assigned to their linked doctor profile.

## Marketplace notes

- User listings start as `pending`.
- Admin must approve a listing before it appears in the public marketplace.
- Buyers contact sellers using the contact information provided in the listing.
- Online payments and delivery workflows are not included.

## Security and project notes

This is an educational starter project. Before public deployment, add stronger validation, rate limiting, audit logs, HTTPS, backups, image upload moderation, and a secure payment provider if online payments are required.
