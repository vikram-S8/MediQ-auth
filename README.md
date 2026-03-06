# MediQ Secure Authentication System
This is a secure authentication backend built for the MediQ platform, handling `patient`, `admin`, and `lab_person` roles. The system features email verification and an admin approval flow.

## Features
- **User Roles:** `patient`, `admin`, `lab_person`.
- **Email Verification:** A mock email is sent to the console containing a verification link upon registration. User cannot login until they verify.
- **Admin Approval:** Only the `admin` role is auto-approved. `patient` and `lab_person` roles enter a pending state after email verification until an admin approves them.
- **JWT Authentication:** Secure stateless authentication.

## Setup Instructions

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables:**
   A `.env` file is already provided. Ensure MongoDB is running locally on `mongodb://localhost:27017/mediq`.

3. **Run the Server:**
   ```bash
   node server.js
   ```

4. **Default Admin:**
   When the server starts against a fresh database, it automatically generates a super admin account:
   - **Email:** `admin@mediq.com`
   - **Password:** `admin123`

## API Endpoints

### Auth `(Public)`
- `POST /api/auth/register` - Register a new user (`name`, `email`, `password`, `role`). 
- `GET /api/auth/verify-email/:token` - Hit this endpoint (link in console) to verify email.
- `POST /api/auth/login` - Login (`email`, `password`). Will fail if email isn't verified or admin hasn't approved. Returns JWT token.

### Admin `(Protected: Requires Admin Token)`
Pass the token as `Authorization: Bearer <TOKEN>` in headers.
- `GET /api/admin/pending` - Get a list of users who have verified their email but are awaiting admin approval.
- `PUT /api/admin/approve/:id` - Approve a pending user by their `_id`.
- `DELETE /api/admin/decline/:id` - Decline and delete a pending user by their `_id`.

## Hackathon Testing Flow
1. Start the server.
2. Login with `admin@mediq.com` / `admin123` and save the token.
3. Register a new `patient` user.
4. Check the server console for the `[MOCK EMAIL]` output. Copy the verify link and make a `GET` request. 
5. The patient can try to `POST /api/auth/login` now but they'll get a `Your account is pending admin approval` error.
6. Using the Admin token, call `GET /api/admin/pending` to get the patient's ID.
7. Using the Admin token, call `PUT /api/admin/approve/<ID>`.
8. The patient can now successfully `POST /api/auth/login`.
