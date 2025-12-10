const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const db = mysql.createConnection({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'lawyers app',
});

db.connect(err => {
  if (err) console.log("DB connection error:", err);
  else console.log("MySQL connected");
});

app.get('/', (req, res) => res.send('API working'));

app.get('/users', (req, res) => {
  db.query('SELECT * FROM users', (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.post('/save_users', (req, res) => {
  const { name, password } = req.body;

  const sql = "INSERT INTO users (name, password) VALUES (?, ?)";
  db.query(sql, [name, password], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({
      message: "Data stored successfully",
      id: result.insertId
    });
  });
});

app.post('/login', (req, res) => {
  const { name, password } = req.body;

  const query = "SELECT * FROM users WHERE name = ? AND password = ?";
  db.query(query, [name, password], (err, result) => {
    if (err) return res.status(500).send({ message: "Database error" });

    if (result.length > 0) {
      return res.send({ message: "Login Success", user: result[0] });
    } else {
      return res.status(401).send({ message: "Invalid Email or Password" });
    }
  });
});

app.listen(port, () => console.log('Server running on port', port));
