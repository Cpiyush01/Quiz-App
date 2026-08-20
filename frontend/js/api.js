import { API_BASE_URL } from './config.js';

async function apiRequest(path, options = {}){
    const res = await fetch(`${API_BASE_URL}${path}`, options);
    if (!res.ok) {
        const text = await res.text().catch(()=>null);
        throw new Error(text || `Request failed ${res.status}`);
    }
    // Some endpoints return empty body
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    return res.text();
}

// Note: Gateway discovery routes services under /{serviceId}/... where serviceId equals application.name
// Prefix paths with service ids observed in backend
const QUESTION_PREFIX = '/question-service';
const QUIZ_PREFIX = '/quiz-service';

// Question service
export async function getAllQuestions(){
    return apiRequest(`${QUESTION_PREFIX}/question/allQuestions`);
}
export async function getQuestionsByCategory(category){
    return apiRequest(`${QUESTION_PREFIX}/question/category/${encodeURIComponent(category)}`);
}
export async function addQuestion(questionData){
    return apiRequest(`${QUESTION_PREFIX}/question/add`, {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(questionData)
    });
}
export async function generateQuestionIds(categoryName, numQuestions){
    return apiRequest(`${QUESTION_PREFIX}/question/generate?categoryName=${encodeURIComponent(categoryName)}&numQuestions=${numQuestions}`);
}
export async function getQuestionsFromIds(ids){
    return apiRequest(`${QUESTION_PREFIX}/question/getQuestions`, {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(ids)
    });
}
export async function getScore(responses){
    return apiRequest(`${QUESTION_PREFIX}/question/getScore`, {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(responses)
    });
}

// Quiz service
export async function createQuiz(dto){
    // dto: {categoryName, numQuestions, title}
    return apiRequest(`${QUIZ_PREFIX}/quiz/create`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(dto)});
}
export async function getQuizQuestions(id){
    return apiRequest(`${QUIZ_PREFIX}/quiz/get/${id}`, {method:'POST'});
}
export async function submitQuiz(id, responses){
    return apiRequest(`${QUIZ_PREFIX}/quiz/submit/${id}`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(responses)});
}
