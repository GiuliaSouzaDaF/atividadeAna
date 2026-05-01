import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';


const SECRET_KEY = 'chave_secreta_super_segura_faxina';

export const login = async (req, res) => {
    console.log("Tentativa de login recebida:", req.body);

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    }

    try {
       
        const [bancoAtual] = await pool.query('SELECT DATABASE() as db');
        console.log("O Node.js está conectado no banco:", bancoAtual[0].db);
        
        const [usuarios] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        console.log("Resultado da busca na tabela users:", usuarios);
      

        if (usuarios.length === 0) {
            return res.status(401).json({ error: 'Credenciais inválidas. Usuário não encontrado.' });
        }

        const usuario = usuarios[0];
        
        
        const senhaValida = await bcrypt.compare(password, usuario.password);
        
        if (!senhaValida) {
            return res.status(401).json({ error: 'Credenciais inválidas. Senha incorreta.' });
        }

       
        const token = jwt.sign(
            { id: usuario.id, name: usuario.name, role: usuario.role }, 
            SECRET_KEY, 
            { expiresIn: '8h' }
        );

        res.status(200).json({
            mensagem: 'Login realizado com sucesso',
            token,
            user: { id: usuario.id, name: usuario.name, role: usuario.role }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};


export const registrar = async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Preencha todos os campos.' });
    }

    try {
        const hashSenha = await bcrypt.hash(password, 10);
        await pool.query(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', 
            [name, email, hashSenha, role || 'client']
        );
        res.status(201).json({ mensagem: 'Usuário cadastrado com sucesso!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao cadastrar usuário. E-mail pode já estar em uso.' });
    }
};