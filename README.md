# ✝️ Prayer Request Platform

A production-ready church prayer request web application built with React (Vite), Firebase, and Tailwind CSS.

---

## 🚀 Getting Started

### 1. Prerequisites

- Node.js 18+ installed
- A Firebase project (free tier works fine)

---

### 2. Clone / Download

```bash
cd prayer-platform
```

---

### 3. Install Dependencies

```bash
npm install
```

---

### 4. Set Up Firebase

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (or use an existing one)
3. Enable **Firestore Database** (start in test mode or production mode)
4. Enable **Authentication → Email/Password** sign-in method
5. Create your admin user:
   - Go to **Authentication → Users → Add User**
   - Enter an email and password for the admin account
6. Go to **Project Settings → Your apps → Web app** and copy the config

---

### 5. Configure Firebase

Open `src/services/firebase.js` and replace the placeholder values:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
}
```

---

### 6. Set Up Firestore Rules (Recommended)

In the Firebase console → Firestore → Rules, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /prayerRequests/{docId} {
      // Anyone can create a request (public form)
      allow create: if true;
      // Only authenticated users (admins) can read, update, delete
      allow read, update, delete: if request.auth != null;
    }
    match /confessions/{docId} {
      // Anyone can create a confession (public form)
      allow create: if true;
      // Anyone can read approved confessions
      allow read: if resource.data.status == 'approved';
      // Only authenticated users (admins) can read all, update, delete
      allow read, update, delete: if request.auth != null;
    }
  }
}
```

---

### 7. Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📁 Project Structure

```
src/
|-- components/          # Reusable UI components
|   |-- ConfirmDialog.jsx
|   |-- EmptyState.jsx
|   |-- PrayerModal.jsx        # Prayer sending modal
|   |-- PrayerRequestCard.jsx
|   |-- SkeletonCard.jsx
|   |-- Spinner.jsx
|   |-- StatusBadge.jsx
|   |-- ThemeToggle.jsx
|   `-- Toast.jsx
|-- context/
|   `-- AuthContext.jsx  # Firebase auth state
|-- hooks/
|   `-- usePrayerRequests.js  # Real-time Firestore subscription
|-- layouts/
|   `-- DashboardLayout.jsx   # Admin sidebar layout
|-- pages/
|   |-- ConfessionFormPage.jsx   # Submit confessions/testimonies
|   |-- ConfessionsPage.jsx      # View confessions/testimonies
|   |-- AdminConfessionsPage.jsx # Admin manage confessions
|   |-- LandingPage.jsx
|   |-- LoginPage.jsx
|   |-- RequestFormPage.jsx
|   `-- DashboardPage.jsx
|-- services/
|   |-- authService.js         # Login / logout
|   |-- firebase.js            # Firebase init <- configure this
|   |-- confessions.js         # Confessions Firestore CRUD
|   `-- prayerRequests.js      # Prayer requests Firestore CRUD
|-- App.jsx                    # Routes
|-- main.jsx
`-- index.css                  # Design tokens + global styles
```

---

## 🗺️ Routes

| Path                | Description              | Access     |
|---------------------|--------------------------|------------|
| `/`                 | Landing page             | Public     |
| `/request`          | Submit prayer request    | Public     |
| `/confessions`      | View confessions/testimonies | Public     |
| `/confession-form`  | Submit confession/testimony | Public     |
| `/admin/login`      | Admin login              | Public     |
| `/admin/dashboard`  | Admin dashboard          | Protected  |
| `/admin/confessions`| Manage confessions/testimonies | Protected  |

---

## ✨ Features

### Public
- Beautiful landing page with call-to-action
- Prayer request form with:
  - Optional name field
  - Anonymous toggle
  - Form validation
  - Loading state & success confirmation
- Confessions & Testimonies feature:
  - Submit confessions or testimonies anonymously or with name
  - View approved confessions and testimonies
  - Send prayers to support others
  - Filter by type (confession/testimony)
  - Real-time prayer messages display

### Admin Dashboard
- Protected route (Firebase Auth)
- Real-time Firestore updates
- Prayer requests management:
  - Filter by: All / Pending / Prayed
  - Full-text search by name or message
  - Mark requests as Prayed / Pending
  - Delete requests with confirmation dialog
  - Pagination (12 per page)
- Confessions & Testimonies management:
  - Review and approve/reject submissions
  - Filter by type (confession/testimony)
  - Add pastoral responses
  - Delete inappropriate content
  - Real-time submission updates
- Stats summary cards
- Mobile-responsive sidebar

### UI/UX
- Dark / Light mode toggle (persisted in localStorage)
- Skeleton loading states
- Toast notifications
- Smooth animations & transitions
- Fully responsive (mobile, tablet, desktop)
- Accessible form labels and focus states

---

## 🏗️ Build for Production

```bash
npm run build
```

Output goes to the `dist/` folder. Deploy to Vercel, Netlify, Firebase Hosting, etc.

### Deploy to Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # set public dir to "dist", SPA: yes
npm run build
firebase deploy
```

---

## 🔒 Security Notes

- Never expose admin credentials in the client
- Set proper Firestore security rules (see step 6)
- Consider adding rate limiting for public request submissions
- For production, restrict Firebase API key usage in Google Cloud Console

---

## 🛠️ Tech Stack

| Technology       | Purpose                        |
|------------------|-------------------------------|
| React 18 + Vite  | Frontend framework             |
| React Router 6   | Client-side routing            |
| Firebase Auth    | Admin authentication           |
| Cloud Firestore  | Real-time database             |
| Tailwind CSS     | Utility-first styling          |
| react-hot-toast  | Toast notifications            |
| date-fns         | Date formatting                |
| Google Fonts     | Playfair Display + DM Sans     |
