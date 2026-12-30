
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(path.join(__dirname, 'inventario.db'));
db.exec(fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf8'));

module.exports = db;
