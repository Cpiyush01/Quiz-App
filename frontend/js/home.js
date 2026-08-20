import { initNavbar } from './navbar.js';

document.addEventListener('DOMContentLoaded', ()=>{
    initNavbar();
    const startBtn = document.getElementById('start-quiz');
    const browseBtn = document.getElementById('browse-questions');
    startBtn?.addEventListener('click', ()=> location.href='quiz.html');
    browseBtn?.addEventListener('click', ()=> location.href='questions.html');
});
