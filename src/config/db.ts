import  {Pool} from "pg";
import config from './env';


export const pool = new Pool({
  connectionString: config.url,
});

export const DB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users(
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(25) NOT NULL DEFAULT 'attendee'
        CHECK(role IN ('attendee', 'organizer')),

      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
    `);
    console.log("db connected");
  } catch (err) {
    console.log(err);
  }
};
