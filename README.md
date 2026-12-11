# Jexo Capital

A modern, responsive web application built with Next.js, TypeScript, Tailwind CSS, and MongoDB.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB with Mongoose
- **Icons**: Lucide React

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env.local`:
   ```env
   MONGODB_URI="your_mongodb_connection_string"
   USER_JWT_SECRET="your_user_jwt_secret"
   ADMIN_JWT_SECRET="your_admin_jwt_secret"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   npm run start
   ```
