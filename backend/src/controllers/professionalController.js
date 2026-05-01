import pool from '../config/db.js';

export const getProfessionals = async (req, res) => {
    try {
       
        const { active } = req.query;
        let query = 'SELECT * FROM professionals';
        let queryParams = [];

        if (active === 'true') {
            query += ' WHERE is_active = TRUE';
        }

        const [professionals] = await pool.query(query, queryParams);
        res.json(professionals);
    } catch (error) {
        console.error('Erro ao listar profissionais:', error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
};


export const createProfessional = async (req, res) => {
    const { name, phone } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'O nome do profissional é obrigatório.' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO professionals (name, phone) VALUES (?, ?)',
            [name, phone || null]
        );

        res.status(201).json({
            message: 'Profissional cadastrado com sucesso!',
            professionalId: result.insertId
        });
    } catch (error) {
        console.error('Erro ao cadastrar profissional:', error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
};


export const updateProfessional = async (req, res) => {
    const { id } = req.params;
    const { name, phone, is_active } = req.body;

    try {
        const [result] = await pool.query(
            'UPDATE professionals SET name = ?, phone = ?, is_active = ? WHERE id = ?',
            [name, phone, is_active, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Profissional não encontrado.' });
        }

        res.json({ message: 'Profissional atualizado com sucesso!' });
    } catch (error) {
        console.error('Erro ao atualizar profissional:', error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
};


export const deactivateProfessional = async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await pool.query(
            'UPDATE professionals SET is_active = FALSE WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Profissional não encontrado.' });
        }

        res.json({ message: 'Profissional desativado com sucesso!' });
    } catch (error) {
        console.error('Erro ao desativar profissional:', error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
};