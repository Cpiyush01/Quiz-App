import { initNavbar, showToast, showModal } from './navbar.js';
import { createQuiz, getQuizQuestions, generateQuestionIds, getQuestionsFromIds, submitQuiz, getAllQuestions } from './api.js';
import { STORAGE_KEYS } from './config.js';

let currentQuiz = null;
let questions = [];
let answers = {};
let currentIndex = 0;

function qs(s){return document.querySelector(s)}

function renderCreateForm(){
    const el = qs('#create-quiz-form');
    el.addEventListener('submit', async (e)=>{
        e.preventDefault();
        const title = qs('#quiz-title').value.trim() || 'Untitled Quiz';
        const category = qs('#quiz-category').value;
        const num = parseInt(qs('#num-questions').value,10) || 5;
        if(!category){ showToast('Please choose a category', {type:'error'}); return; }
        try{
            qs('#create-btn').textContent='Creating...';
            const id = await createQuiz({categoryName:category,numQuestions:num,title});
            showToast('Quiz created',{});
            // createQuiz now returns integer id
            localStorage.setItem(STORAGE_KEYS.CURRENT_QUIZ, id);
            location.href = `quiz.html?id=${id}`;
        }catch(err){
            console.error(err);
            showToast('Unable to create quiz', {type:'error'});
        }finally{qs('#create-btn').textContent='Create Quiz';}
    });
}

async function populateCategories(){
    // derive categories from all questions
    try{
        const all = await getAllQuestions();
        const set = new Set(all.map(q=>q.category||'Uncategorized'));
        const sel = qs('#quiz-category');
        set.forEach(c=>{
            const opt = document.createElement('option'); opt.value=c; opt.textContent=c; sel.appendChild(opt);
        });
    }catch(err){console.error(err);}    
}

function renderQuizUI(){
    qs('#create-panel').style.display='none';
    qs('#quiz-panel').style.display='block';
    renderQuestion();
}

function renderQuestion(){
    const q = questions[currentIndex];
    qs('#q-title').textContent = q.questionTitle;
    qs('#q-count').textContent = `Question ${currentIndex+1} of ${questions.length}`;
    const prog = Math.round(((currentIndex)/questions.length)*100);
    qs('.progress > i').style.width = `${Math.max(prog, (currentIndex?prog:0))}%`;
    const opts = qs('#options'); opts.innerHTML='';
    ['option1','option2','option3','option4'].forEach(optKey=>{
        const div = document.createElement('div'); div.className='option'; div.tabIndex=0;
        div.textContent = q[optKey];
        if(answers[q.id]===q[optKey]) div.classList.add('selected');
        div.addEventListener('click', ()=>{
            answers[q.id]=q[optKey];
            qsa('.option').forEach(o=>o.classList.remove('selected'));
            div.classList.add('selected');
            localStorage.setItem(STORAGE_KEYS.SELECTED_ANSWERS, JSON.stringify(answers));
        });
        div.addEventListener('keydown',(e)=>{ if(e.key==='Enter' || e.key===' ') div.click(); });
        opts.appendChild(div);
    });
}

function qsa(s){return document.querySelectorAll(s)}

function wireControls(){
    qs('#prev-btn').addEventListener('click', ()=>{ if(currentIndex>0){currentIndex--; renderQuestion();} });
    qs('#next-btn').addEventListener('click', ()=>{ if(currentIndex<questions.length-1){currentIndex++; renderQuestion();} });
    qs('#submit-btn').addEventListener('click', ()=>{
        showModal('Submit Quiz?', 'Are you sure you want to submit? You cannot change answers afterwards.', [
            {label:'Cancel', variant:'secondary'},
            {label:'Submit', onClick: submitHandler}
        ]);
    });
}

async function submitHandler(){
    // prepare responses array
    const payload = questions.map(q=>({id:q.id,response:answers[q.id]||''}));
    // validate (ensure not all empty)
    try{
        qs('#submit-btn').textContent='Submitting...';
        const id = currentQuiz;
        const score = await submitQuiz(id, payload);
        // navigate to result with score
        localStorage.setItem('lastScore', score);
        localStorage.setItem('lastTotal', questions.length);
        location.href = `result.html?id=${id}`;
    }catch(err){ console.error(err); showToast('Failed to submit quiz',{type:'error'}); }
}

async function loadQuizFromId(id){
    try{
        qs('#loading').style.display='block';
        const qlist = await getQuizQuestions(id);
        questions = qlist;
        currentQuiz = id;
        // restore answers
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.SELECTED_ANSWERS) || '{}');
        answers = saved;
        renderQuizUI();
    }catch(err){console.error(err); showToast('Failed to load quiz',{type:'error'});}finally{qs('#loading').style.display='none'}
}

// Entry
document.addEventListener('DOMContentLoaded', async ()=>{
    initNavbar();
    renderCreateForm();
    wireControls();
    await populateCategories();
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if(id){
        // show quiz UI
        await loadQuizFromId(id);
    }
});
