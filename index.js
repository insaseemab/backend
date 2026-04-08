const express = require("express");
const mysql = require("mysql2");
const app = express();
const port = 3000;
const cors = require("cors");


app.use(cors());
app.use(express.json());

const jwt = require("jsonwebtoken");

const JWT_SECRET = "insaaf_connect"; 

// DATABASE CONNECTION
const db = mysql.createConnection({
  host: "localhost", // 127.0.0.1
  user: "root",
  password: "",
  database: "insaaf_connect", // space na rakho
});

app.get('/', (req, res) => {
  res.send('API is working');
});

db.connect((err) => {
  if (err) throw err;
  console.log("Database connect successfully");
});

// ======================= LOGIN API =========================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT email, password FROM users WHERE email = ? AND password = ?";

  db.query(sql, [email, password], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    if (rows.length > 0) {
      const user = rows[0];

      // ✅ Generate token — Flutter expects this
      const token = jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.status(200).json({
        success: true,
        message: "Login successful",
        token: token,      // ✅ Flutter saves this
        user: user,        // ✅ Flutter saves this too
      });
    } else {
      return res.status(200).json({
        success: false,
        message: "Invalid email or password",
      });
    }
  });
});

// ======================= REGISTER API =========================
// ======================= REGISTER API =========================
app.post("/register", (req, res) => {
  const { fullName, email, phone, password, role, barCouncilId, specialization, experience } = req.body;

  // if (!fullName || !email || !phone || !password || !role) {
  //   return res.status(400).json({
  //     success: false,
  //     message: "All fields are required",
  //   });
  // }

  // if (role === "lawyer" && (!barCouncilId || !specialization || !experience)) {
  //   return res.status(400).json({
  //     success: false,
  //     message: "All lawyer fields are required",
  //   });
  // }

  const checkUser = "SELECT * FROM users WHERE email = ?";
  db.query(checkUser, [email], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    if (result.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const sql =
      "INSERT INTO users (fullName, email, phone, password, role, barCouncilId, specialization, experience) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

    db.query(sql, [fullName, email, phone, password, role,
      barCouncilId || null, specialization || null, experience || null],
      (err, result) => {
        if (err) return res.status(500).json({ success: false, message: err.message });

        return res.status(201).json({
          success: true,
          message: "Registration Successful",
          user_id: result.insertId,
        });
      }
    );
  });
});
    app.listen(port, () => {
    console.log('server running');
});