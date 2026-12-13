# Course Learning Platform

An Udemy-style learning platform built as a client-side React application. Students can browse courses, view course details and lesson previews, track their enrollments, and watch course lectures.

## Features

- Responsive home page and searchable course catalogue
- Course details with pricing, ratings, sections, lecture durations, and free video previews
- Student sign-in and account management with Clerk
- Enrollment list with course duration and progress display
- Course player with expandable sections and lecture selection
- Five-star course ratings

## Technology

- **React 19** for the user interface
- **Vite 8** for local development and production builds
- **React Router 7** for client-side routes
- **Tailwind CSS 3** for styling
- **Clerk React** for authentication
- **rc-progress** for enrollment progress indicators

## Requirements

- Node.js and npm
- A Clerk application and its publishable key

## Run locally

The frontend is in the `client` directory.

```bash
cd client
npm install
```

Create a `client/.env` file and add your Clerk publishable key:

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key
```

Do not commit `.env` or secret keys. The `.env` file is ignored by Git.

Start the development server:

```bash
npm run dev
```

## Available commands

Run these from `client`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create the production build in `client/dist` |
| `npm run preview` | Preview the production build locally |

## Main routes

| Route | Page |
| --- | --- |
| `/` | Home |
| `/course-list` | Course catalogue |
| `/course-list/:input` | Search results |
| `/course/:id` | Course details and previews |
| `/my-enrollments` | Signed-in student's enrollments |
| `/player/:courseId` | Course player |

## Project structure

```text
client/
  public/                 Static public assets
  src/
    assets/assets.js      Images and sample course data
    components/student/   Shared student UI components
    context/AppContext.jsx
    pages/student/        Home, catalogue, details, enrollments, player
    App.jsx               Routes and shared page layout
    main.jsx              React, router, Clerk, and context setup
  data.js                 Display currency
  vite.config.js          Vite configuration
```

## Data and deployment notes

Course content is currently supplied by the sample data in `client/src/assets/assets.js`; the app does not yet connect to a backend or payment service. Enrollments and student ratings are saved in the browser's local storage, and enrollment progress values are sample data.

The Vite config defaults its asset base path to `/Project-6`. Set `VITE_BASE_PATH` when building if the deployed site uses a different base path, and configure the static host to serve `index.html` for client-side routes. Add the deployed site's origin to the Clerk application's allowed origins and redirect URLs.
