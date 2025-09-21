const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const sampleMovies = [
  {
    title: "The Shawshank Redemption",
    description:
      "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency. A timeless tale of hope and friendship.",
    added_by: "00000000-0000-0000-0000-000000000001",
  },
  {
    title: "The Godfather",
    description:
      "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son. A masterpiece of American cinema.",
    added_by: "00000000-0000-0000-0000-000000000001",
  },
  {
    title: "The Dark Knight",
    description:
      "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    added_by: "00000000-0000-0000-0000-000000000002",
  },
  {
    title: "Pulp Fiction",
    description:
      "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
    added_by: "00000000-0000-0000-0000-000000000002",
  },
  {
    title: "Forrest Gump",
    description:
      "The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man with an IQ of 75.",
    added_by: "00000000-0000-0000-0000-000000000001",
  },
  {
    title: "Inception",
    description:
      "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
    added_by: "00000000-0000-0000-0000-000000000002",
  },
  {
    title: "The Matrix",
    description:
      "A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.",
    added_by: "00000000-0000-0000-0000-000000000001",
  },
  {
    title: "Goodfellas",
    description:
      "The story of Henry Hill and his life in the mob, covering his relationship with his wife Karen Hill and his mob partners Jimmy Conway and Tommy DeVito.",
    added_by: "00000000-0000-0000-0000-000000000002",
  },
  {
    title: "The Lord of the Rings: The Fellowship of the Ring",
    description:
      "A meek Hobbit from the Shire and eight companions set out on a journey to destroy the powerful One Ring and save Middle-earth from the Dark Lord Sauron.",
    added_by: "00000000-0000-0000-0000-000000000001",
  },
  {
    title: "Fight Club",
    description:
      "An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.",
    added_by: "00000000-0000-0000-0000-000000000002",
  },
];

async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");

    // First, create some sample users
    console.log("Creating sample users...");
    const { data: users, error: usersError } = await supabase
      .from("users")
      .insert([
        {
          id: "00000000-0000-0000-0000-000000000001",
          name: "John Doe",
          email: "john@example.com",
          role: "user",
        },
        {
          id: "00000000-0000-0000-0000-000000000002",
          name: "Jane Smith",
          email: "jane@example.com",
          role: "user",
        },
        {
          id: "00000000-0000-0000-0000-000000000003",
          name: "Admin User",
          email: "admin@example.com",
          role: "admin",
        },
      ])
      .select();

    if (usersError) {
      console.log("Users might already exist, continuing...");
    } else {
      console.log("✅ Sample users created");
    }

    // Insert sample movies
    console.log("Creating sample movies...");
    const { data: movies, error: moviesError } = await supabase
      .from("movies")
      .insert(sampleMovies)
      .select();

    if (moviesError) {
      console.error("Error creating movies:", moviesError);
      return;
    }

    console.log(`✅ ${movies.length} sample movies created`);

    // Add some sample votes
    console.log("Creating sample votes...");
    const sampleVotes = [
      {
        user_id: "00000000-0000-0000-0000-000000000001",
        movie_id: movies[0].id,
        vote_type: "up",
      },
      {
        user_id: "00000000-0000-0000-0000-000000000002",
        movie_id: movies[0].id,
        vote_type: "up",
      },
      {
        user_id: "00000000-0000-0000-0000-000000000001",
        movie_id: movies[1].id,
        vote_type: "up",
      },
      {
        user_id: "00000000-0000-0000-0000-000000000002",
        movie_id: movies[1].id,
        vote_type: "down",
      },
      {
        user_id: "00000000-0000-0000-0000-000000000001",
        movie_id: movies[2].id,
        vote_type: "up",
      },
      {
        user_id: "00000000-0000-0000-0000-000000000002",
        movie_id: movies[2].id,
        vote_type: "up",
      },
    ];

    const { error: votesError } = await supabase
      .from("votes")
      .insert(sampleVotes);

    if (votesError) {
      console.log("Some votes might already exist, continuing...");
    } else {
      console.log("✅ Sample votes created");
    }

    // Add some sample comments
    console.log("Creating sample comments...");
    const sampleComments = [
      {
        user_id: "00000000-0000-0000-0000-000000000001",
        movie_id: movies[0].id,
        body: "This is one of the greatest movies ever made. The story of hope and redemption is timeless.",
      },
      {
        user_id: "00000000-0000-0000-0000-000000000002",
        movie_id: movies[0].id,
        body: "Absolutely agree! Morgan Freeman and Tim Robbins deliver incredible performances.",
      },
      {
        user_id: "00000000-0000-0000-0000-000000000001",
        movie_id: movies[1].id,
        body: "A masterpiece of American cinema. Marlon Brando and Al Pacino are phenomenal.",
      },
    ];

    const { error: commentsError } = await supabase
      .from("comments")
      .insert(sampleComments);

    if (commentsError) {
      console.log("Some comments might already exist, continuing...");
    } else {
      console.log("✅ Sample comments created");
    }

    console.log("🎉 Database seeding completed successfully!");
    console.log("\nYou can now:");
    console.log("1. Start the development server: npm run dev");
    console.log("2. Visit http://localhost:3000");
    console.log("3. Sign up for a new account or use the sample users");
    console.log("4. Explore the movie recommendations and features");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
