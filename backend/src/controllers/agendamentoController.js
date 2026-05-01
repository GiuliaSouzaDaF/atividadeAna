import pool from '../config/db.js';


export const listarAgendamentos = async (req, res) => {
    const termoBusca = req.query.busca || '';
    
    try {
        const query = `
            SELECT a.*, p.name AS profissional, u.name AS cliente
            FROM appointments a
            JOIN professionals p ON a.professional_id = p.id
            JOIN users u ON a.client_id = u.id
            WHERE p.name LIKE ? OR u.name LIKE ? OR a.tipo_servico LIKE ?
        `;
        const valor = `%${termoBusca}%`;
        const [dados] = await pool.query(query, [valor, valor, valor]);

      
        const agendamentosOrdenados = [...dados];
        for (let i = 0; i < agendamentosOrdenados.length; i++) {
            for (let j = 0; j < agendamentosOrdenados.length - i - 1; j++) {
                if (new Date(agendamentosOrdenados[j].start_time) > new Date(agendamentosOrdenados[j+1].start_time)) {
                    let temp = agendamentosOrdenados[j];
                    agendamentosOrdenados[j] = agendamentosOrdenados[j+1];
                    agendamentosOrdenados[j+1] = temp;
                }
            }
        }

        res.json({ usuarioLogado: req.user.name, dados: agendamentosOrdenados });
    } catch (error) {
        res.status(500).json({ erro: 'Falha ao carregar agendamentos.' });
    }
};


export const criarAgendamento = async (req, res) => {
    const { profissionalId, tipoServico, dataInicio, dataFim } = req.body;
    const clienteId = req.user.id;
    console.log("Dados recebidos do frontend:", req.body);

   
    if (!profissionalId || !tipoServico || !dataInicio || !dataFim) {
        return res.status(400).json({ erro: 'Preencha todos os campos corretamente.' });
    }

    try {
       
        const [conflitos] = await pool.query(
            `SELECT id FROM appointments 
             WHERE professional_id = ? AND status = 'scheduled'
             AND ((start_time < ? AND end_time > ?))`,
            [profissionalId, dataFim, dataInicio]
        );

        if (conflitos.length > 0) {
            return res.status(409).json({ erro: 'O profissional já tem um serviço neste horário!' });
        }

        const [result] = await pool.query(
            'INSERT INTO appointments (client_id, professional_id, tipo_servico, start_time, end_time) VALUES (?, ?, ?, ?, ?)',
            [clienteId, profissionalId, tipoServico, dataInicio, dataFim]
        );

        await pool.query('INSERT INTO appointment_logs (appointment_id, action, performed_by) VALUES (?, ?, ?)', 
            [result.insertId, 'Agendamento Criado', clienteId]);

        res.status(201).json({ mensagem: 'Agendamento realizado!' });
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao salvar agendamento.' });
    }
};


export const editarAgendamento = async (req, res) => {
    const { id } = req.params;
    const { tipoServico, dataInicio, dataFim } = req.body;
    try {
        await pool.query(
            'UPDATE appointments SET tipo_servico = ?, start_time = ?, end_time = ? WHERE id = ?',
            [tipoServico, dataInicio, dataFim, id]
        );
        res.json({ mensagem: 'Agendamento atualizado com sucesso!' });
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao editar.' });
    }
};


export const excluirAgendamento = async (req, res) => {
    const { id } = req.params;
    try {
        
        await pool.query('DELETE FROM appointment_logs WHERE appointment_id = ?', [id]);
        
        
        await pool.query('DELETE FROM appointments WHERE id = ?', [id]);
        
        res.json({ mensagem: 'Agendamento removido do sistema com sucesso.' });
    } catch (error) {
        
        console.error(" Erro ao tentar excluir:", error);
        res.status(500).json({ erro: 'Erro ao excluir agendamento.' });
    }
};