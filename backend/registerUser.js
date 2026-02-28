import bcrypt from 'bcrypt';
import mysql from 'mysql2';

// Usar variables de entorno igual que en app.js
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
    console.log('✅ Conectado a MySQL');
    
    // Registrar usuario de prueba
    const saltRounds = 10;
    const usuario = 'juan';
    const password = 'contraseña123';
    
    bcrypt.hash(password, saltRounds, (err, hash) => {
        if (err) {
            console.error(err.message);
            db.end();
            return;
        }
        
        db.query(
            'INSERT INTO usuarios (usuario, password) VALUES (?, ?)',
            [usuario, hash],
            (err, results) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        console.log('⚠️ El usuario juan ya existe');
                    } else {
                        console.error('Error insertando usuario:', err.message);
                    }
                } else {
                    console.log('✅ Usuario registrado: juan / contraseña123');
                }
                db.end();
            }
        );
    });
});