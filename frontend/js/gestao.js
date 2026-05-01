const token = localStorage.getItem('token');
if (!token) window.location.href = 'login.html';

const form = document.getElementById('formAgendamento');
const msgRetorno = document.getElementById('msgRetorno');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const agendamento = {
        profissionalId: document.getElementById('profissional').value,
        tipoServico: document.getElementById('tipoServico').value,
        dataInicio: document.getElementById('dataInicio').value,
        dataFim: document.getElementById('dataFim').value
    };

    try {
        const response = await fetch('http://localhost:3000/api/agendamentos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(agendamento)
        });

        const data = await response.json();

        if (response.status === 201) {
            // Sucesso
            msgRetorno.innerText = " Agendamento realizado com sucesso!";
            msgRetorno.style.color = "#27ae60";
            msgRetorno.style.display = "block";
            form.reset();
        } 
        else if (response.status === 409) {
        
            msgRetorno.innerText = "⚠️ " + data.erro; 
            msgRetorno.style.color = "#e74c3c";
            msgRetorno.style.display = "block";
        } 
        else {
            
            msgRetorno.innerText = "❌ " + (data.erro || "Erro ao salvar.");
            msgRetorno.style.color = "#e74c3c";
            msgRetorno.style.display = "block";
        }
    } catch (error) {
        msgRetorno.innerText = "Erro ao conectar com o servidor.";
        msgRetorno.style.display = "block";
    }
});