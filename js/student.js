import { Auth } from './auth.js';
import { Storage } from './storage.js';

// Check Auth
const currentUser = Auth.checkAuth('student');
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
renderTab('progress');

function renderTab(tabName) {
    switch(tabName) {
        case 'progress': renderProgress(); break;
        case 'schedule': renderSchedule(); break;
    }
}

// --- Progress ---
function renderProgress() {
    const enrollments = Storage.getEnrollments().filter(e => e.studentId === currentUser.id);
    const subjects = Storage.getSubjects();
    const tbody = document.querySelector('#progressTable tbody');
    
    let totalPoints = 0;
    let totalCredits = 0;

    const rows = enrollments.map(e => {
        const subject = subjects.find(s => s.id === e.subjectId);
        if (!subject) return '';
        
        if (e.grade !== null) {
            totalPoints += e.grade * parseInt(subject.credits);
            totalCredits += parseInt(subject.credits);
        }

        return `
        <tr>
            <td>${subject.name}</td>
            <td>${subject.semester}</td>
            <td>${subject.credits}</td>
            <td>${e.grade !== null ? e.grade : '-'}</td>
            <td>
                <span style="
                    padding: 0.25rem 0.5rem; 
                    border-radius: 999px; 
                    font-size: 0.75rem; 
                    background-color: ${e.grade >= 50 ? '#dcfce7' : '#f1f5f9'}; 
                    color: ${e.grade >= 50 ? '#166534' : '#64748b'};
                ">
                    ${e.grade >= 50 ? 'Сдан' : 'В процессе'}
                </span>
            </td>
        </tr>
    `});

    tbody.innerHTML = rows.join('');

    // Calculate GPA (simple average for now, or weighted)
    // Let's do weighted average: sum(grade * credits) / sum(credits)
    const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.0';
    document.getElementById('gpaValue').textContent = gpa;
}

// --- Schedule ---
function renderSchedule() {
    const enrollments = Storage.getEnrollments().filter(e => e.studentId === currentUser.id);
    const subjects = Storage.getSubjects();
    const list = document.getElementById('scheduleList');

    if (enrollments.length === 0) {
        list.innerHTML = '<p style="text-align:center; color: var(--text-light)">Вы пока не записаны ни на один предмет.</p>';
        return;
    }

    list.innerHTML = enrollments.map(e => {
        const subject = subjects.find(s => s.id === e.subjectId);
        if (!subject) return '';
        return `
        <div class="card p-4 mb-4 flex justify-between items-center">
            <div>
                <h4 style="margin-bottom: 0.25rem;">${subject.name}</h4>
                <div style="font-size: 0.875rem; color: var(--text-light);">
                    ${subject.hours} часов • Семестр ${subject.semester}
                </div>
            </div>
            <div class="btn btn-outline" style="cursor: default;">
                По расписанию
            </div>
        </div>
    `}).join('');
}
