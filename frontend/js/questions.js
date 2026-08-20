import { initNavbar, showToast } from './navbar.js';
import { getAllQuestions, addQuestion, getQuestionsByCategory } from './api.js';

function qs(s){return document.querySelector(s)}

function renderList(list){
    const tbody = qs('#questions-list'); tbody.innerHTML='';
    list.forEach(q=>{
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${q.questionTitle}</td><td>${q.category||''}</td><td><button class='btn' data-id='${q.id}'>View</button></td>`;
        tbody.appendChild(tr);
    });
}

async function loadAll(){
    try{
        qs('#loading').style.display='block';
        const all = await getAllQuestions();
        renderList(all);
    }catch(err){console.error(err);showToast('Failed to load questions',{type:'error'})}finally{qs('#loading').style.display='none'}
}

function wireAddForm(){
    qs('#add-question-form').addEventListener('submit', async (e)=>{
        e.preventDefault();
        const fd = new FormData(e.target);
        const payload = {
            questionTitle: fd.get('questionTitle'), option1: fd.get('option1'), option2: fd.get('option2'), option3: fd.get('option3'), option4: fd.get('option4'), rightAnswer: fd.get('rightAnswer'), category: fd.get('category'), difficultylevel: fd.get('difficultylevel')
        };
        try{
            qs('#add-btn').textContent='Adding...';
            await addQuestion(payload);
            showToast('Question added');
            e.target.reset();
            await loadAll();
        }catch(err){console.error(err);showToast('Add failed',{type:'error'})}finally{qs('#add-btn').textContent='Add Question'}
    });
}

function wireSearch(){
    qs('#search').addEventListener('input', async (e)=>{
        const v = e.target.value.toLowerCase();
        const all = await getAllQuestions();
        renderList(all.filter(q=>q.questionTitle.toLowerCase().includes(v) || (q.category||'').toLowerCase().includes(v)));
    });
}

document.addEventListener('DOMContentLoaded', async ()=>{
    initNavbar();
    wireAddForm();
    wireSearch();
    await loadAll();
});
