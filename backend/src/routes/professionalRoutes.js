import express from 'express';
import { verifyToken } from '../middlewares/auth.js';
import {
    getProfessionals,
    createProfessional,
    updateProfessional,
    deactivateProfessional
} from '../controllers/professionalController.js';

const router = express.Router();


router.use(verifyToken);

router.get('/', getProfessionals);
router.post('/', createProfessional);
router.put('/:id', updateProfessional);
router.delete('/:id', deactivateProfessional);

export default router;