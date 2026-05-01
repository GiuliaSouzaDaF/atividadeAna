const token = localStorage.getItem('token');
if (!token) window.location.href = 'login.html';

const tbody = document.querySelector('#tabelaAgendamentos tbody');

document.addEventListener('DOMContentLoaded', () => {
    carregarAgendamentos();
});


async function carregarAgendamentos(termoBusca = '') {
    try {
        const url = `http://localhost:3000/api/agendamentos?busca=${encodeURIComponent(termoBusca)}`;
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Falha ao carregar');

        const { dados } = await response.json();
        renderizarTabela(dados);
    } catch (error) {
        alert('Erro ao buscar agendamentos do servidor.');
    }
}


function renderizarTabela(agendamentos) {
    tbody.innerHTML = ''; 

    if (agendamentos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Nenhum registro encontrado.</td></tr>';
        return;
    }

    agendamentos.forEach(ag => {
        const dataFormatada = new Date(ag.start_time).toLocaleString('pt-BR');
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${ag.id}</td>
            <td>${ag.cliente}</td>
            <td>${ag.profissional}</td>
            <td style="text-transform: capitalize;">${ag.tipo_servico}</td>
            <td>${dataFormatada}</td>
            <td>${ag.status === 'scheduled' ? 'Agendado' : ag.status}</td>
            <td>
                <button class="btn-small btn-edit" onclick="editar(${ag.id})">Editar</button>
                <button class="btn-small btn-delete" onclick="excluir(${ag.id})">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}


document.getElementById('btnBuscar').addEventListener('click', () => {
    const termo = document.getElementById('inputBusca').value;
    carregarAgendamentos(termo);
});


function editar(id) {
    alert(`Redirecionando para edição do agendamento ${id}...`);
    
}

async function excluir(id) {
    if (confirm('Tem certeza que deseja excluir este agendamento?')) {
        try {
            const response = await fetch(`http://localhost:3000/api/agendamentos/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                alert('Agendamento excluído com sucesso!');
                carregarAgendamentos(); 
            } else {
                alert('Erro ao excluir.');
            }
        } catch (error) {
            alert('Erro de conexão.');
        }
    }
}