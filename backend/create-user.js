import bcrypt from 'bcrypt';
import mysql from 'mysql2';

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'mysql',
    user: process.env.DB_USER || 'usuario',
    password: process.env.DB_PASSWORD || 'usuariopass',
    database: process.env.DB_NAME || 'biblioteca'
});

async function createUser() {
    try {
        const saltRounds = 10;
        const hash = await bcrypt.hash('contraseña123', saltRounds);
        
        db.query(
            'INSERT INTO usuarios (usuario, password) VALUES (?, ?)',
            ['juan', hash],
            (err, results) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        console.log('✅ Usuario juan ya existe');
                    } else {
                        console.error('Error:', err.message);
                    }
                } else {
                    console.log('✅ Usuario juan creado exitosamente');
                }
                db.end();
            }
        );
    } catch (error) {
        console.error('Error:', error);
        db.end();
    }
}

createUser();