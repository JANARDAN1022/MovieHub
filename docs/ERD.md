# Database ERD - MovieHub

## Entity Relationship Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│      users      │    │     movies      │    │     votes       │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ id (PK)         │◄───┤ added_by (FK)   │◄───┤ movie_id (FK)   │
│ name            │    │ id (PK)         │    │ user_id (FK)    │
│ email           │    │ title           │    │ vote_type       │
│ role            │    │ description     │    │ created_at      │
│ created_at      │    │ view_count      │    │ updated_at      │
│ updated_at      │    │ created_at      │    └─────────────────┘
└─────────────────┘    │ updated_at      │           │
         │              └─────────────────┘           │
         │                       │                   │
         │                       │                   │
         │              ┌─────────────────┐          │
         └──────────────┤    comments     │          │
                        ├─────────────────┤          │
                        │ movie_id (FK)   │          │
                        │ user_id (FK)    │          │
                        │ body            │          │
                        │ created_at      │          │
                        │ updated_at      │          │
                        └─────────────────┘          │
                                                     │
         │              ┌─────────────────┐          │
         └──────────────┤     visits      │          │
                        ├─────────────────┤          │
                        │ id (PK)         │          │
                        │ user_id (FK)    │          │
                        │ movie_id (FK)   │          │
                        │ visited_at      │          │
                        └─────────────────┘          │
                                                     │
                        ┌─────────────────┐          │
                        │  UNIQUE INDEX   │          │
                        │ (user_id,       │◄─────────┘
                        │  movie_id)      │
                        └─────────────────┘
```

## Relationships

1. **users** → **movies**: One-to-Many (a user can add multiple movies)
2. **users** → **votes**: One-to-Many (a user can vote on multiple movies)
3. **movies** → **votes**: One-to-Many (a movie can have multiple votes)
4. **users** → **comments**: One-to-Many (a user can write multiple comments)
5. **movies** → **comments**: One-to-Many (a movie can have multiple comments)
6. **users** → **visits**: One-to-Many (a user can visit multiple movies)
7. **movies** → **visits**: One-to-Many (a movie can be visited by multiple users)

## Constraints

- **Unique Constraint**: (user_id, movie_id) in votes table ensures one vote per user per movie
- **Unique Constraint**: (user_id, movie_id) in visits table ensures one visit record per user per movie
- **Foreign Key Constraints**: All foreign keys have CASCADE DELETE
- **Role-based Access**: Users have 'user' or 'admin' roles
- **Vote Types**: 'up' or 'down' votes only

## Indexes

- Performance indexes on frequently queried columns
- Composite indexes for vote lookups
- Time-based indexes for sorting
- Visit tracking indexes on user_id, movie_id, and visited_at
