document.getElementById('loginForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('errorMsg');

    try {
        const response = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            errorDiv.innerText = data.error || 'Erro ao realizar login.';
            errorDiv.style.display = 'block';
        } else {
            localStorage.setItem('token', data.token);
            localStorage.setItem('userName', data.user.name);
            window.location.href = 'principal.html';
        }
    } catch (error) {
        errorDiv.innerText = 'Erro de conexão com o servidor.';
        errorDiv.style.display = 'block';
    }
});