import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'mi_clave_secreta_super_segura_2025';

app.use(cors());
app.use(express.json());

// Conexión a MySQL usando variables de entorno
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'mysql',
    user: process.env.DB_USER || 'usuario',
    password: process.env.DB_PASSWORD || 'usuariopass',
    database: process.env.DB_NAME || 'biblioteca'
});

db.connect((err) => {
    if (err) {
        console.error('❌ Error conectando a MySQL:', err.message);
        return;
    }
    console.log('✅ Conectado a MySQL exitosamente');
});

// Ruta de registro (solo para crear usuarios)
app.post('/api/register', async (req, res) => {
    const { usuario, password } = req.body;
    
    if (!usuario || !password) {
        return res.status(400).json({ message: 'Usuario y contraseña requeridos' });
    }
    
    try {
        const saltRounds = 10;
        const hash = await bcrypt.hash(password, saltRounds);
        
        db.query(
            'INSERT INTO usuarios (usuario, password) VALUES (?, ?)',
            [usuario, hash],
            (err, results) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        return res.status(400).json({ message: 'El usuario ya existe' });
                    }
                    return res.status(500).json({ error: err.message });
                }
                res.json({ message: 'Usuario registrado exitosamente' });
            }
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Ruta de login
app.post('/api/login', (req, res) => {
    const { usuario, password } = req.body;
    
    if (!usuario || !password) {
        return res.status(400).json({ message: 'Usuario y contraseña requeridos' });
    }
    
    db.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (results.length === 0) {
            return res.status(401).json({ message: 'Usuario no encontrado' });
        }
        
        const user = results[0];
        
        bcrypt.compare(password, user.password, (err, result) => {
            if (result) {
                // Generar JWT
                const token = jwt.sign(
                    { id: user.id, usuario: user.usuario },
                    JWT_SECRET,
                    { expiresIn: '1h' }
                );
                res.json({ 
                    message: 'Login exitoso',
                    token: token
                });
            } else {
                res.status(401).json({ message: 'Contraseña incorrecta' });
            }
        });
    });
});

// Ruta para verificar token (opcional)
app.get('/api/verify', (req, res) => {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: 'Token no proporcionado' });
    }
    
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: 'Token inválido' });
        }
        res.json({ valid: true, user: decoded });
    });
});

app.listen(port, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
});