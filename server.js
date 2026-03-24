import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors()); // Allow all origins for now (can restrict to Netlify URL later)
app.use(express.json());

// --- Database Connection ---
console.log('📡 Attempting DB Connection to:', process.env.DB_HOST);
console.log('👤 User:', process.env.DB_USERNAME);
console.log('🗄️ Database:', process.env.DB_DATABASE);

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

// --- Initialize Table ---
const initDB = async () => {
    try {
        await pool.query(`
      CREATE TABLE IF NOT EXISTS quiz_results (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        score INT NOT NULL,
        total INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        console.log('✅ MySQL Table Initialized');
    } catch (err) {
        console.error('❌ Error creating table:', err.message);
    }
};

initDB();

// --- API Endpoints ---

// Save a result
app.post('/api/results', async (req, res) => {
    const { name, score, total } = req.body;
    if (!name || score === undefined || !total) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO quiz_results (name, score, total) VALUES (?, ?, ?)',
            [name, score, total]
        );
        res.json({ id: result.insertId, message: 'Result saved successfully!' });
    } catch (err) {
        console.error('❌ Database error:', err.message);
        res.status(500).json({ error: 'Failed to save result' });
    }
});

// Fetch all results
app.get('/api/results', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM quiz_results ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        console.error('❌ Database error:', err.message);
        res.status(500).json({ error: 'Failed to fetch results' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Backend Server running on http://localhost:${PORT}`);
});
