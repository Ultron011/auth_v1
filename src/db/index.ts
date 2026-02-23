import postgres from "postgres";

const DATABASE_URL = Bun.env.DATABASE_URL;
if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Add it to your .env file. Example: DATABASE_URL=postgres://user:password@localhost:5432/dbname");
}

const sql = postgres(DATABASE_URL, {
    max: 10,  // Maxiumum connections in pool
    idle_timeout: 30, // Close idle connections after 30 seconds
});
export default sql;