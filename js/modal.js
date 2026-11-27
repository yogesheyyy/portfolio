import { PORTFOLIO_DATA } from './content.js';

const overlay = document.getElementById('modal-overlay');
const modalBody = document.getElementById('modal-body');
const closeBtn = document.getElementById('modal-close');

export function initModal() {
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

export function openModal(sectionKey) {
    const data = PORTFOLIO_DATA[sectionKey];
    if (!data) return;

    const itemsHTML = data.items.map(item => `
        <div class="modal-item">
            <h4>${item.heading}</h4>
            <span class="meta">${item.meta}</span>
            <p>${item.description}</p>
        </div>
    `).join('');

    modalBody.innerHTML = `
        <div class="modal-header">
            <h2><i class="${data.icon}"></i> ${data.title}</h2>
            <p>${data.subtitle}</p>
        </div>
        ${itemsHTML}
    `;

    overlay.classList.remove('hidden');
}

export function closeModal() {
    overlay.classList.add('hidden');
}