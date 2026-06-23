const Database = require('better-sqlite3');
const path = require('path');
const dishes = require('./data/dishes.json');

const DB_PATH = path.join(__dirname, 'dishes.db');

function initDb() {
  const db = new Database(DB_PATH);

  // Create table
  db.exec(`
    CREATE TABLE IF NOT EXISTS dishes (
      dishId    TEXT PRIMARY KEY,
      dishName  TEXT NOT NULL,
      imageUrl  TEXT NOT NULL,
      isPublished INTEGER NOT NULL DEFAULT 1
    )
  `);

  // Seed only if empty
  const count = db.prepare('SELECT COUNT(*) as cnt FROM dishes').get();
  if (count.cnt === 0) {
    const insert = db.prepare(
      'INSERT INTO dishes (dishId, dishName, imageUrl, isPublished) VALUES (?, ?, ?, ?)'
    );
    const insertMany = db.transaction((rows) => {
      for (const row of rows) {
        insert.run(row.dishId, row.dishName, row.imageUrl, row.isPublished ? 1 : 0);
      }
    });
    insertMany(dishes);
    console.log(`Seeded ${dishes.length} dishes into the database.`);
  }

  return db;
}

module.exports = initDb;
