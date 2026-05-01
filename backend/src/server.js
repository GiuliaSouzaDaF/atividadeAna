import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/db.js';


import authRoutes from './routes/authRoutes.js';
import professionalRoutes from './routes/professionalRoutes.js';
import agendamentoRoutes from './routes/agendamentoRoutes.js';


import { iniciarSistemaDeAlertas } from './services/alertaService.js'; 

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Injetar as rotas
app.use('/api/auth', authRoutes);
app.use('/api/profissionais', professionalRoutes);
app.use('/api/agendamentos', agendamentoRoutes);

app.get('/api/ping', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 + 1 AS solution');
        res.json({ message: 'Banco de dados conectado!', solution: rows[0].solution });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao conectar no banco de dados.' });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT} `);
    
    
    iniciarSistemaDeAlertas();
});