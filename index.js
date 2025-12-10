const express = require('express');
const mysql = require('mysql2');
const app = express();
const port = 3000;

const db = mysql.createConnection({
    host: 'localhost', 
    port: 3306,
    user: 'root',
    password: '',      
    database: 'lawyers app',
});

db.connect(err => {
    console.log('MySQL connected');
});

app.get('/', (req, res) => {
    res.send('API working');
});

app.get('/users', (req, res) => {
    db.query('SELECT * FROM users', (err, result) => {
        res.json(result);
    });
});

app.post('/save_users', (req, res) => {
    const { id, name, email, password } = req.body; 

    const sql = "INSERT INTO users (name, password) VALUES (?,?)";
    db.query('SELECT * FROM users', (error, result) => {
        if (error) {
            res.json(result);
        }
        res.json({
            message: "Data is stored successfully",
        });
    });
});

app.listen(port, () => {
    console.log('server running');
});
