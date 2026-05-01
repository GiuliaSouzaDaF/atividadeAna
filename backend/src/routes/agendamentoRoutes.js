import express from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { 
    criarAgendamento, 
    listarAgendamentos, 
    editarAgendamento, 
    excluirAgendamento 
} from '../controllers/agendamentoController.js';

const router = express.Router();

router.use(verifyToken); 

router.post('/', criarAgendamento);
router.get('/', listarAgendamentos); 
router.put('/:id', editarAgendamento);
router.delete('/:id', excluirAgendamento);

export default router;