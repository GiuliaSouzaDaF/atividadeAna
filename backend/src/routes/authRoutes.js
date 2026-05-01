import express from 'express';

import { login, registrar } from '../controllers/usuarioController.js';

const router = express.Router();


router.post('/login', login);

router.post('/register', registrar);

export default router;