import { initNavbar } from './navbar.js';
import { getAllQuestions } from './api.js';

function qs(s){return document.querySelector(s)}

function renderCategories(map){
    const el = qs('#categories'); el.innerHTML='';
    map.forEach((count, name)=>{
        const card = document.createElement('div'); card.className='card'; card.style.padding='12px'; card.style.margin='8px'; card.style.cursor='pointer';
        card.innerHTML = `<strong>${name}</strong><div style='color:var(--muted)'>${count} Questions</div>`;
        card.addEventListener('click', ()=>{ location.href = `quiz.html?category=${encodeURIComponent(name)}` });
        el.appendChild(card);
    });
}

async function load(){
    const all = await getAllQuestions();
    const map = new Map();
    all.forEach(q=> map.set(q.category||'Uncategorized', (map.get(q.category)||0)+1));
    renderCategories(map);
}

document.addEventListener('DOMContentLoaded', async ()=>{ initNavbar(); await load(); });
