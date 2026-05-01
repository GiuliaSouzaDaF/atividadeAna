
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'login.html'; 
}


const userName = localStorage.getItem('userName');
if (userName) {
    document.getElementById('userNameDisplay').innerText = userName;
}


document.getElementById('btnLogout').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    window.location.href = 'login.html'; 
});