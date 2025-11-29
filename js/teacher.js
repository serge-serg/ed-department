import { Auth } from './auth.js';
import { Storage } from './storage.js';

// Check Auth
const currentUser = Auth.checkAuth('teacher');
if (currentUser) {
    document.getElementById('userName').textContent = currentUser.name;
}

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => Auth.logout());

// Tab Switching
const tabs = document.querySelectorAll('.nav-link');
const contents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        contents.forEach(c => c.classList.add('hidden'));
        
        tab.classList.add('active');
        const target = tab.dataset.tab;
        document.getElementById(`tab-${target}`).classList.remove('hidden');
        
        renderTab(target);
    });
});

// Initial Render
renderTab('workload');

function renderTab(tabName) {
    switch(tabName) {
        case 'workload': renderWorkload(); break;
        case 'grading': renderGradingSelect(); break;
    }
}

// --- Workload ---
function renderWorkload() {
    const subjects = Storage.getSubjects().filter(s => s.teacherId === currentUser.id);
    const enrollments = Storage.getEnrollments();
    const tbody = document.querySelector('#workloadTable tbody');

    tbody.innerHTML = subjects.map(s => {
        const count = enrollments.filter(e => e.subjectId === s.id).length;
        return `
        <tr>
            <td>${s.name}</td>
            <td>${s.semester}</td>
            <td>${s.hours}</td>
            <td>${count}</td>
        </tr>
    `}).join('');
}

// --- Grading ---
function renderGradingSelect() {
    const subjects = Storage.getSubjects().filter(s => s.teacherId === currentUser.id);
    const select = document.getElementById('subjectSelect');
    
    // Preserve selection if exists
    const currentVal = select.value;
    
    select.innerHTML = '<option value="">-- Выберите предмет --</option>' + 
        subjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    
    select.value = currentVal;
}

document.getElementById('subjectSelect').addEventListener('change', (e) => {
    const subjectId = e.target.value;
    const area = document.getElementById('gradingArea');
    
    if (subjectId) {
        area.classList.remove('hidden');
        renderGradingTable(subjectId);
    } else {
        area.classList.add('hidden');
    }
});

function renderGradingTable(subjectId) {
    const enrollments = Storage.getEnrollments().filter(e => e.subjectId === subjectId);
    const students = Storage.getUsers();
    const tbody = document.querySelector('#gradingTable tbody');

    tbody.innerHTML = enrollments.map(e => {
        const student = students.find(s => s.id === e.studentId);
        if (!student) return '';
        return `
        <tr>
            <td>${student.name}</td>
            <td>${student.group}</td>
            <td>${e.grade !== null ? e.grade : '<span style="color:var(--text-light)">Нет оценки</span>'}</td>
            <td>
                <button class="btn btn-primary" style="padding: 0.25rem 0.5rem;" onclick="window.openGradeModal('${e.studentId}', '${e.subjectId}', '${e.grade || ''}')">Оценить</button>
            </td>
        </tr>
    `}).join('');
}

// --- Modal Logic ---
const modalOverlay = document.getElementById('modalOverlay');
const gradeInput = document.getElementById('gradeInput');
const modalSaveBtn = document.getElementById('modalSaveBtn');
const modalCancelBtn = document.getElementById('modalCancelBtn');
let currentGradeAction = null;

window.openGradeModal = (studentId, subjectId, currentGrade) => {
    gradeInput.value = currentGrade;
    modalOverlay.style.display = 'flex';
    
    currentGradeAction = () => {
        const newGrade = gradeInput.value;
        if (newGrade !== '') {
            Storage.saveEnrollment({
                studentId, subjectId,
                grade: parseInt(newGrade)
            });
            modalOverlay.style.display = 'none';
            renderGradingTable(subjectId);
        }
    };
};

modalCancelBtn.addEventListener('click', () => {
    modalOverlay.style.display = 'none';
    currentGradeAction = null;
});

modalSaveBtn.addEventListener('click', () => {
    if (currentGradeAction) currentGradeAction();
});
