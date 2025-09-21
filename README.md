# MovieHub - Movie Recommendation Board

A full-stack web application built with Next.js 15, TypeScript, Tailwind CSS, and Supabase that allows users to recommend movies, vote on them, and discuss their picks.

## 🎬 Features

### Core Features

- **Movie Recommendations**: Users can suggest movies with titles and descriptions
- **Voting System**: Upvote/downvote movies (one vote per user per movie)
- **Comments & Discussion**: Users can comment on any movie recommendation
- **Ranking System**: Movies are sorted by score (upvotes - downvotes)
- **User Authentication**: Secure signup/login with Supabase Auth
- **Admin Panel**: Content moderation and platform management

### User Roles

- **User**: Can suggest movies, vote, comment, and edit/delete their own content
- **Admin**: Full access to moderate content, delete movies/comments, view statistics

## 🛠 Tech Stack

- **Frontend**: Next.js 15 with Turbopack, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Deployment**: Vercel
- **UI Components**: Custom components with Lucide React icons

## 📊 Database Schema

### Tables

- **users**: User profiles and authentication data
- **movies**: Movie recommendations with metadata
- **votes**: User votes on movies (up/down)
- **comments**: User comments on movies

### ERD Diagram

See [docs/ERD.md](docs/ERD.md) for the complete Entity Relationship Diagram.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd movie-hub
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up Supabase**

   - Create a new Supabase project
   - Go to Settings > API to get your project URL and anon key
   - Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Set up the database**

   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Run the SQL from `supabase/schema.sql` to create tables and policies
   - Optionally run `supabase/seed.sql` to add sample data

5. **Run the development server**

   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
movie-hub/
├── src/
│   ├── app/
│   │   ├── api/                 # API routes
│   │   │   ├── auth/           # Authentication endpoints
│   │   │   ├── movies/         # Movie management
│   │   │   ├── votes/          # Voting system
│   │   │   └── comments/       # Comments system
│   │   ├── admin/              # Admin dashboard
│   │   ├── movies/[id]/        # Movie detail pages
│   │   └── page.tsx            # Home page
│   ├── components/             # React components
│   │   ├── auth-provider.tsx   # Authentication context
│   │   ├── navbar.tsx          # Navigation component
│   │   ├── movie-card.tsx      # Movie display component
│   │   ├── movie-list.tsx      # Movies listing
│   │   └── auth-modal.tsx      # Login/signup modal
│   ├── lib/                    # Utility functions
│   │   ├── auth.ts             # Authentication helpers
│   │   ├── supabase.ts         # Supabase client
│   │   └── utils.ts            # General utilities
│   └── types/                  # TypeScript definitions
│       └── database.ts         # Database types
├── supabase/
│   ├── schema.sql              # Database schema
│   └── seed.sql                # Sample data
├── docs/
│   └── ERD.md                  # Database ERD
└── README.md
```

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/signin` - Sign in/up
- `POST /api/auth/signout` - Sign out
- `GET /api/auth` - Get current user

### Movies

- `GET /api/movies` - List movies (with sorting)
- `POST /api/movies` - Create movie
- `GET /api/movies/[id]` - Get movie details
- `DELETE /api/movies/[id]` - Delete movie (admin/owner)

### Votes

- `POST /api/votes` - Vote on movie
- `GET /api/votes` - Get user's vote for movie

### Comments

- `GET /api/comments` - List comments for movie
- `POST /api/comments` - Create comment
- `PUT /api/comments/[id]` - Update comment (owner)
- `DELETE /api/comments/[id]` - Delete comment (owner/admin)

### Admin

- `GET /api/admin/comments` - List all comments (admin only)

## 🚀 Deployment

### Deploy to Vercel

1. **Push to GitHub**

   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy on Vercel**

   - Connect your GitHub repository to Vercel
   - Add environment variables in Vercel dashboard:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `NEXT_PUBLIC_APP_URL` (your Vercel domain)

3. **Update Supabase settings**
   - Add your Vercel domain to Supabase Auth settings
   - Update redirect URLs

### Environment Variables

| Variable                        | Description               | Required |
| ------------------------------- | ------------------------- | -------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL      | Yes      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key    | Yes      |
| `SUPABASE_SERVICE_ROLE_KEY`     | Supabase service role key | Yes      |
| `NEXT_PUBLIC_APP_URL`           | Application URL           | Yes      |

## 🧪 Testing

The application includes sample data in `supabase/seed.sql`. After setting up the database, you can:

1. Sign up for a new account
2. Add movie recommendations
3. Vote on movies
4. Leave comments
5. Test admin features (create admin user in Supabase dashboard)

## 🔒 Security Features

- Row Level Security (RLS) policies in Supabase
- User authentication and authorization
- Input validation and sanitization
- CSRF protection via SameSite cookies
- SQL injection prevention via parameterized queries

## 🤖 AI Usage

This project was built with assistance from AI tools:

- **Code Generation**: Used for initial project structure and component scaffolding
- **Database Design**: AI helped design the database schema and relationships
- **TypeScript Types**: Generated comprehensive type definitions
- **Documentation**: AI assisted in creating comprehensive README and documentation

**Why AI was helpful:**

- Accelerated development by generating boilerplate code
- Ensured best practices in database design and security
- Helped maintain consistency across the codebase
- Provided comprehensive documentation and setup instructions

**What was learned:**

- Modern Next.js 15 features and App Router
- Supabase integration patterns
- TypeScript best practices
- Tailwind CSS utility-first approach
- Full-stack development workflow

## 📝 License

This project is created as part of a full-stack intern assignment.

## 🤝 Contributing

This is an assignment project, but suggestions and improvements are welcome!

## 📞 Support

For questions or issues, please create an issue in the repository.

---

**Live Demo**: [Your Vercel Deployment URL]

**Repository**: [Your GitHub Repository URL]
