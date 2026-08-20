// Navbar interactivity, toast and modal utilities

function qs(s){return document.querySelector(s)}
function qsa(s){return document.querySelectorAll(s)}

export function initNavbar(){
    const btn = qs('#hamburger');
    const links = qs('.nav-links');
    btn?.addEventListener('click', ()=>{
        links.classList.toggle('open');
        if(links.classList.contains('open')) links.style.display='flex'; else links.style.display='none';
    });

    // highlight active link
    const path = location.pathname.split('/').pop() || 'index.html';
    qsa('.nav-links a').forEach(a=>{
        const href = a.getAttribute('href');
        if(href && href.includes(path)) a.classList.add('active');
    });
}

// Toast system
const toastContainer = document.createElement('div');
toastContainer.className = 'toast-container';
document.body.appendChild(toastContainer);

export function showToast(message, {type='success',timeout=3500}={}){
    const t = document.createElement('div');
    t.className = `toast ${type==='error'?'error':''}`;
    t.textContent = message;
    toastContainer.appendChild(t);
    setTimeout(()=>{t.style.opacity=0; t.addEventListener('transitionend',()=>t.remove())}, timeout);
}

// Modal helper
export function showModal(title, htmlContent, actions=[]){
    const backdrop = document.createElement('div');
    backdrop.className='modal-backdrop';
    const modal = document.createElement('div');
    modal.className='modal';
    modal.innerHTML = `<h3>${title}</h3><div style="margin:12px 0">${htmlContent}</div>`;
    const foot = document.createElement('div');
    foot.style.display='flex'; foot.style.justifyContent='flex-end'; foot.style.gap='8px';
    actions.forEach(a=>{
        const btn = document.createElement('button'); btn.className='btn'; btn.textContent=a.label;
        if(a.variant==='secondary') btn.classList.add('secondary');
        btn.addEventListener('click', ()=>{ if(a.onClick) a.onClick(); document.body.removeChild(backdrop); });
        foot.appendChild(btn);
    });
    modal.appendChild(foot);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
}

// Expose small helpers to global for pages that may use them
window.showToast = showToast;
window.showModal = showModal;
window.initNavbar = initNavbar;
