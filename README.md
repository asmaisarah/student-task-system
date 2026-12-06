# Student Task System

A web-based task management application designed to help students organise, manage and keep track of their academic tasks.

## 1. Project Overview

The Student Task System allows students to create individual accounts and manage their academic tasks through a personalised dashboard.

Users can create, edit, complete and delete tasks, set task priorities and due dates, and monitor their task completion progress.

The application uses Supabase as its backend service to manage user authentication, store application data and protect individual student records.

### Live Demo

The Student Task System is deployed and accessible online:

**Live Application:** https://student-task-system-umber.vercel.app


## 2. Technologies Used

### Frontend
- React
- Vite
- JavaScript
- HTML
- CSS

### Backend
- Supabase Authentication
- Supabase PostgreSQL Database
- Supabase Row Level Security (RLS)
- Supabase Storage

### Development Tools
- Visual Studio Code
- Node.js
- npm
- Git
- GitHub

## 3. Main Features

### User Authentication
- User registration and login.
- Individual student accounts.
- Authentication session management.
- Logout functionality.

### Task Management
- Create new tasks.
- Edit existing tasks.
- Set task priorities: High, Medium and Low.
- Assign due dates.
- Mark tasks as completed.
- Delete tasks.
- Automatically sort tasks according to due dates and priorities.
- Search and filter tasks.

### Dashboard
- Display total tasks.
- Display pending tasks.
- Display completed tasks.
- Show overall task completion progress.
- Provide an overview of upcoming tasks.

### Profile Management
- Update username.
- Update full name.
- Upload a profile picture.
- Display the registered email address.

### Security
- Individual user accounts.
- User-specific task records.
- Row Level Security (RLS) policies.
- Users can only access and manage their own task records.

### Responsive Interface
- Responsive layout for desktop, tablet and mobile devices.

## 4. Project Structure

```text
student-task-system/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   └── Login.jsx
│   │
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   └── supabaseClient.js
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── SUPABASE_AVATAR_SETUP.md
└── vite.config.js
```

*Note: The structure above shows the main application files. Generated folders such as `node_modules` and `dist`, and local environment files, are not included in the GitHub repository.*

## 5. Prerequisites

Before running the application, install:

- Node.js and npm
- Git
- Visual Studio Code (recommended)

A Supabase account and project are also required.

## 6. Installation and Setup Instructions

### Step 1: Clone the Repository

Open a terminal and run:

```bash
git clone YOUR_GITHUB_REPOSITORY_LINK
```

Navigate to the project folder:

```bash
cd student-task-system
```

### Step 2: Install Dependencies

Run:

```bash
npm install
```

### Step 3: Configure Supabase

Create a Supabase project at:

https://supabase.com/

Obtain the following from your Supabase project:

- Project URL
- Publishable Key

Create a `.env.local` file in the root directory of the project.

Add the following environment variables:

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Replace the placeholder values with your own Supabase credentials.

Do not upload `.env.local` to GitHub.

### Step 4: Configure the Database

Set up the required database tables in the Supabase SQL Editor.

The application uses two main tables:

**profiles**
- `id`
- `username`
- `full_name`
- `avatar_url`
- `created_at`
- `updated_at`

**tasks**
- `id`
- `user_id`
- `title`
- `priority`
- `due_date`
- `completed`
- `created_at`
- `updated_at`

Enable Row Level Security (RLS) and configure the required policies for both tables.

The policies should ensure that authenticated users can only access and manage their own records.

### Step 5: Configure Supabase Storage

Create a storage bucket named:

```text
avatars
```

Configure the bucket and its storage policies to allow users to upload and manage their own profile pictures.

Refer to `SUPABASE_AVATAR_SETUP.md` for the avatar storage setup instructions.

### Step 6: Run the Application

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

http://localhost:5173

The application is now ready to use.

## 7. Build and Deployment Instructions

To generate a production build, run:

```bash
npm run build
```

The production files will be generated in the `dist` directory.

The application can be deployed using a hosting platform such as Vercel or Netlify.

General deployment steps:

1. Push the project to GitHub.
2. Import the GitHub repository into your chosen hosting platform.
3. Set the build command to `npm run build`.
4. Set the output directory to `dist`.
5. Add the Supabase Project URL and Publishable Key as environment variables in the hosting platform.
6. Deploy the application.

Make sure the Supabase project and its authentication settings are configured correctly before testing the deployed application.

## 8. Backend Integration

The application uses Supabase as its backend service.

**Supabase Authentication** manages user registration, login and authenticated sessions.

**Supabase PostgreSQL Database** stores student profile information and task records.

**Row Level Security (RLS)** restricts database access according to the authenticated user's identity and record ownership.

**Supabase Storage** stores profile pictures uploaded by users.

Together, these services allow students to manage their tasks while keeping each user's records separate.

## 9. Security and Data Privacy

Row Level Security (RLS) is enabled on the `profiles` and `tasks` tables.

For the tasks table, the ownership condition uses:

```sql
auth.uid() = user_id
```

This checks whether the currently authenticated user's ID matches the `user_id` associated with a task.

The application uses appropriate policies for viewing, creating, updating and deleting task records.

This ensures that students cannot access or modify another student's tasks through the database.

## 10. Author

**Project:** Student Task System  
**Course:** SSE3308 - Web Development  
**Institution:** Universiti Putra Malaysia

---

**Security Note:** Never upload `.env.local` or expose private credentials in the GitHub repository.