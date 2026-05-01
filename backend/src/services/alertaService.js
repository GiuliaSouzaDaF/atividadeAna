import cron from 'node-cron';
import pool from '../config/db.js';

export const iniciarSistemaDeAlertas = () => {
   
    cron.schedule('0 * * * *', async () => {
        console.log(' [Cron] Verificando agendamentos para as próximas 24 horas...');

        try {
            
            const query = `
                SELECT a.id, a.start_time, p.name AS profissional, u.name AS cliente, u.email
                FROM appointments a
                JOIN professionals p ON a.professional_id = p.id
                JOIN users u ON a.client_id = u.id
                WHERE a.status = 'scheduled'
                AND a.start_time BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 24 HOUR)
            `;

            const [agendamentosProximos] = await pool.query(query);

            if (agendamentosProximos.length > 0) {
                agendamentosProximos.forEach(async (agendamento) => {
               
                    console.log(`\n ALERTA AUTOMÁTICO:
                        Cliente: ${agendamento.cliente} (${agendamento.email})
                        Profissional: ${agendamento.profissional}
                        Data/Hora: ${new Date(agendamento.start_time).toLocaleString('pt-BR')}
                        Status: Prestes a ser realizado!
                    `);

               
                    const queryLog = `
                        INSERT INTO appointment_logs (appointment_id, action, performed_by) 
                        VALUES (?, 'Alerta automático de 24h disparado pelo sistema', 1)
                    `;
                
                    await pool.query(queryLog, [agendamento.id]);
                });
            } else {
                console.log('Nenhum agendamento próximo encontrado neste ciclo.');
            }

        } catch (erro) {
            console.error('Erro ao rodar o sistema de alertas:', erro);
        }
    });

    console.log('Sistema de alertas automáticos inicializado!');
};