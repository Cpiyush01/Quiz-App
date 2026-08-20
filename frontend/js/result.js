document.addEventListener('DOMContentLoaded', ()=>{
  const score = parseInt(localStorage.getItem('lastScore')||'0',10);
  const total = parseInt(localStorage.getItem('lastTotal')||'0',10);
  const pct = total?Math.round((score/total)*100):0;
  const wrap = document.getElementById('score-wrap');
  const div = document.createElement('div'); div.className='score-circle'; div.style.setProperty('--pct', pct+'%');
  div.innerHTML = `<div class='score-inner'><div class='score-value'>${score} / ${total}</div><div style='color:var(--muted)'>${pct}%</div></div>`;
  wrap.appendChild(div);
  document.getElementById('try-again').addEventListener('click', ()=>{
    const id = localStorage.getItem('currentQuiz') || localStorage.getItem('CURRENT_QUIZ');
    if(id) location.href = `quiz.html?id=${id}`; else location.href='quiz.html';
  });
  document.getElementById('home').addEventListener('click', ()=> location.href='index.html');
});
