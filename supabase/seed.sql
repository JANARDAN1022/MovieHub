-- Insert sample movies with real user IDs
-- User 6d9bc999-22c8-4eea-bdca-2fd2d550798d (Admin - fewer movies)
-- User bc16b149-b21d-4775-952b-9134643a457c (Regular user - more movies)

INSERT INTO public.movies (title, description, added_by) VALUES
('The Shawshank Redemption', 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('The Godfather', 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('The Dark Knight', 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('Pulp Fiction', 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('Forrest Gump', 'The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man with an IQ of 75.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('Inception', 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('The Matrix', 'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('Goodfellas', 'The story of Henry Hill and his life in the mob, covering his relationship with his wife Karen Hill and his mob partners Jimmy Conway and Tommy DeVito.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('The Lord of the Rings: The Fellowship of the Ring', 'A meek Hobbit from the Shire and eight companions set out on a journey to destroy the powerful One Ring and save Middle-earth from the Dark Lord Sauron.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('Fight Club', 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('The Lion King', 'A young lion prince is cast out of his pride by his cruel uncle, who claims he killed his father. While the uncle rules with an iron paw, the prince grows up beyond the Savannah, living by a philosophy: No worries for the rest of your days.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('Titanic', 'A seventeen-year-old aristocrat falls in love with a kind but poor artist aboard the luxurious, ill-fated R.M.S. Titanic.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('Avatar', 'A paraplegic marine dispatched to the moon Pandora on a unique mission becomes torn between following his orders and protecting the world he feels is his home.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('The Avengers', 'Earth''s mightiest heroes must come together and learn to fight as a team if they are going to stop the mischievous Loki and his alien army from enslaving humanity.', 'bc16b149-b21d-4775-952b-9134643a457c'),
('Interstellar', 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity''s survival.', '6d9bc999-22c8-4eea-bdca-2fd2d550798d'),
('The Social Network', 'As Harvard student Mark Zuckerberg creates the social networking site that would become known as Facebook, he is sued by the twins who claimed he stole their idea.', '6d9bc999-22c8-4eea-bdca-2fd2d550798d');
