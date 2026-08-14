# Project Context: Personal Media Album

## Overview
This project is a private online media album built with ReactJS. It allows users to upload, view, and manage uncompressed images and videos. The application is user-specific, meaning users can only access their own uploaded media and albums. The app is deployed on Vercel and uses Supabase as the serverless backend.

## Tech Stack
- **Frontend:** ReactJS (Vite/CRA template already initialized)
- **Backend/BaaS:** Supabase (PostgreSQL, Auth, Storage)
- **Deployment:** Vercel
- **Routing:** React Router v6
- **Styling:** Tailwind CSS (preferred) / Custom CSS
- **Media Player:** Native HTML5 Video / react-player

## Core Features & Requirements
1. **Authentication:** 
   - User Sign Up, Log In, and Log Out using Supabase Auth.
   - Protected routes: Unauthenticated users are redirected to `/login`.
2. **Media Handling:**
   - Support for uploading uncompressed images (high resolution) and videos.
   - Media uploaded directly to Supabase Storage.
3. **Dashboard (`/dashboard`):**
   - Displays all media (images and videos) owned by the logged-in user.
   - Includes a filter UI to view media based on specific albums created by the user.
4. **Album Management (`/albums`):**
   - Users can create, view, and delete albums.
   - Albums act as categories/folders for media.
5. **Video Specific View (`/videos`):**
   - A dedicated page that filters and displays only video files owned by the user.

## Database Schema (Supabase)
- **`albums`**: `id` (uuid), `user_id` (uuid, auth.users), `name` (text), `created_at` (timestamp)
- **`media`**: `id` (uuid), `user_id` (uuid, auth.users), `album_id` (uuid, albums.id), `title` (text), `media_type` (text: 'image' | 'video'), `file_url` (text), `created_at` (timestamp)

## Important Development Rules
1. **Row Level Security (RLS):** All database queries MUST respect user ownership. Only fetch data where `user_id === auth.uid()`.
2. **Uncompressed Media:** Since the app displays uncompressed media, implement lazy loading (`loading="lazy"` for images) and virtualization if the media list gets too long to prevent frontend freezing.
3. **Component Structure:** Keep components modular. Separate UI components from logic (custom hooks for Supabase calls).
4. **Environment Variables:** Never hardcode Supabase URL or Anon Key. Always use `import.meta.env.VITE_SUPABASE_URL` etc.

## Current State
The basic React template has been initialized. When asked to write code, provide modular, production-ready React components and assume the user has set up the Supabase client inside `src/lib/supabase.js` (or similar).