// Marca que o JavaScript está ligado antes de desenhar a página (evita "piscar" o conteúdo animado).
document.documentElement.classList.add('js');
if (location.protocol === 'file:') {
  document.addEventListener('DOMContentLoaded', () => {
    const login = document.querySelector('.admin-footer-link');
    if (login) login.href = 'https://www.promisa.online/acesso.html';
  });
}
