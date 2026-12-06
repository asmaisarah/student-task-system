# Student Task System

## 1. Project Overview

Student Task System is a web-based task management application developed to help students organise, manage and keep track of their academic tasks.

The application allows students to create individual accounts and manage their tasks through a personalised dashboard. Each user has their own private task records, ensuring that their information is separated from other users.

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
- Git and GitHub

## 3. Main Features

### User Authentication
- User registration and login.
- Secure authentication using Supabase.
- Individual accounts for each student.
- Logout functionality.

### Task Management
- Create new tasks.
- Edit existing task details.
- Set task priorities (High, Medium and Low).
- Assign due dates to tasks.
- Mark tasks as completed.
- Delete tasks.
- Automatically organise tasks according to due dates and priorities.

### Dashboard
- Display total tasks.
- Display pending and completed tasks.
- Show overall task completion progress.
- Provide a quick overview of upcoming tasks.

### Profile Management
- Update username.
- Update full name.
- Upload a profile picture.
- Display the user's registered email address.

### Security
- User-specific task records.
- Row Level Security (RLS) policies.
- Users can only access and manage their own tasks and profile information.

### Responsive Interface
- Responsive layout for desktop, tablet and mobile devices.

## 4. Project Structure

```text
student-task-system/
│
├── public/
│
├── src/
│   ├── pages/
│   │   ├── Login.jsx
│   │   └── Dashboard.jsx
│   │
│   ├── App.jsx
│   ├── App.css
│   └── supabaseClient.js
│
├── .env.local
├── .gitignore
├── index.html
├── package.json
└── README.md
```

*Note: The structure above shows the main project files. Additional files may be present depending on the final implementation.*

## 5. Prerequisites

Before running the application, make sure you have installed:

- Node.js
- npm
- Git
- Visual Studio Code

A Supabase account and project are also required.

## 6. Installation and Setup Instructions

### Step 1: Clone the Repository

Open a terminal and run:

```bash
git clone YOUR_GITHUB_REPOSITORY_LINK
```

Navigate into the project directory:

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

After creating the project, obtain the following credentials from the Supabase project settings:

- Project URL
- Publishable Key

Create a `.env.local` file in the root directory of the project.

Add the following environment variables:

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Replace the placeholder values with your own Supabase credentials.

### Step 4: Configure the Database

Create the required database tables in the Supabase SQL Editor.

The application uses two main tables:

**profiles**
- id
- username
- full_name
- avatar_url
- created_at
- updated_at

**tasks**
- id
- user_id
- title
- priority
- due_date
- completed
- created_at
- updated_at

Enable Row Level Security (RLS) for both tables and configure policies to ensure that authenticated users can only access their own records.

The tasks table uses the authenticated user's ID as the owner of each task.

### Step 5: Configure Supabase Storage

Create a storage bucket named:

```text
avatars
```

Configure the bucket and its storage policies to allow users to upload and manage their own profile pictures.

### Step 6: Run the Application

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

The application is now ready to use.

## 7. Build and Deployment Instructions

To create a production build, run:

```bash
npm run build
```

The production files will be generated in the `dist` directory.

The application can be deployed using a hosting platform such as Vercel or Netlify.

For deployment:

1. Push the project to GitHub.
2. Import the GitHub repository into your chosen hosting platform.
3. Configure the build command as `npm run build`.
4. Configure the output directory as `dist`.
5. Add the Supabase Project URL and Publishable Key as environment variables.
6. Deploy the application.

Make sure the Supabase project is configured correctly before testing the deployed application.

## 8. Backend Integration

The application uses Supabase as its backend service.

**Supabase Authentication** manages user registration, login and authenticated sessions.

**Supabase PostgreSQL Database** stores student profile information and task records.

**Row Level Security (RLS)** protects user data by ensuring that database operations are restricted to records owned by the authenticated user.

**Supabase Storage** stores profile pictures uploaded by users.

Together, these services allow the application to provide individual student accounts, task management functionality and secure access to user-specific information.

## 9. Security and Data Privacy

The application implements Row Level Security (RLS) to prevent users from accessing or modifying another student's records.

For the tasks table, access policies use the authenticated user's ID to verify ownership.

For example:

```sql
auth.uid() = user_id
```

This condition ensures that a user can only access task records associated with their own account.

The profiles table also applies user-specific access policies.

## 10. Author

**Project:** Student Task System  
**Course:** SSE3308 - Web Development  
**Institution:** Universiti Putra Malaysia

---

**Note:** Never upload your `.env.local` file or expose private credentials in the GitHub repository.