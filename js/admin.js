import { Auth } from './auth.js';
import { Storage } from './storage.js';

// Check Auth
const currentUser = Auth.checkAuth('admin');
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
renderTab('students');

function renderTab(tabName) {
    switch(tabName) {
        case 'students': renderStudents(); break;
        case 'teachers': renderTeachers(); break;
        case 'subjects': renderSubjects(); break;
        case 'enrollments': renderEnrollments(); break;
        case 'stats': renderStats(); break;
    }
}

// --- Stats ---
function renderStats() {
    const users = Storage.getUsers();
    const subjects = Storage.getSubjects();
    const enrollments = Storage.getEnrollments();

    const studentsCount = users.filter(u => u.role === 'student').length;
    const teachersCount = users.filter(u => u.role === 'teacher').length;
    
    // Calculate global average grade
    const gradedEnrollments = enrollments.filter(e => e.grade !== null);
    const totalGrades = gradedEnrollments.reduce((sum, e) => sum + e.grade, 0);
    const avgGrade = gradedEnrollments.length > 0 ? (totalGrades / gradedEnrollments.length).toFixed(1) : '0.0';

    document.getElementById('statStudents').textContent = studentsCount;
    document.getElementById('statTeachers').textContent = teachersCount;
    document.getElementById('statSubjects').textContent = subjects.length;
    document.getElementById('statAvgGrade').textContent = avgGrade;
}

// --- Modal Logic ---
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const modalContent = document.getElementById('modalContent');
const modalSaveBtn = document.getElementById('modalSaveBtn');
const modalCancelBtn = document.getElementById('modalCancelBtn');
let currentSaveAction = null;

function showModal(title, htmlContent, onSave) {
    modalTitle.textContent = title;
    modalContent.innerHTML = htmlContent;
    currentSaveAction = onSave;
    modalOverlay.style.display = 'flex';
}

function closeModal() {
    modalOverlay.style.display = 'none';
    currentSaveAction = null;
}

modalCancelBtn.addEventListener('click', closeModal);
modalSaveBtn.addEventListener('click', () => {
    if (currentSaveAction) currentSaveAction();
});

// --- Students ---
function renderStudents() {
    const students = Storage.getUsers().filter(u => u.role === 'student');
    const tbody = document.querySelector('#studentsTable tbody');
    const search = document.getElementById('searchStudent').value.toLowerCase();
    
    const filtered = students.filter(s => 
        s.name.toLowerCase().includes(search) || 
        s.group.toLowerCase().includes(search)
    );

    tbody.innerHTML = filtered.map(s => `
        <tr>
            <td>${s.name}</td>
            <td>${s.group}</td>
            <td>${s.login}</td>
            <td>
                <button class="btn btn-outline" style="padding: 0.25rem 0.5rem;" onclick="window.editStudent('${s.id}')">✏️</button>
                <button class="btn btn-danger" style="padding: 0.25rem 0.5rem;" onclick="window.deleteUser('${s.id}')">🗑️</button>
            </td>
        </tr>
    `).join('');
}

document.getElementById('searchStudent').addEventListener('input', renderStudents);

document.getElementById('addStudentBtn').addEventListener('click', () => {
    showModal('Добавить студента', `
        <div class="input-group"><label>ФИО</label><input id="m_name" class="input-control"></div>
        <div class="input-group"><label>Группа</label><input id="m_group" class="input-control"></div>
        <div class="input-group"><label>Логин</label><input id="m_login" class="input-control"></div>
        <div class="input-group"><label>Пароль</label><input id="m_password" class="input-control"></div>
    `, () => {
        const name = document.getElementById('m_name').value;
        const group = document.getElementById('m_group').value;
        const login = document.getElementById('m_login').value;
        const password = document.getElementById('m_password').value;
        
        if(name && login && password) {
            Storage.saveUser({
                id: 'stud_' + Date.now(),
                role: 'student',
                name, group, login, password
            });
            closeModal();
            renderStudents();
        }
    });
});

// --- Teachers ---
function renderTeachers() {
    const teachers = Storage.getUsers().filter(u => u.role === 'teacher');
    const tbody = document.querySelector('#teachersTable tbody');
    
    tbody.innerHTML = teachers.map(t => `
        <tr>
            <td>${t.name}</td>
            <td>${t.position || '-'}</td>
            <td>${t.department || '-'}</td>
            <td>${t.login}</td>
            <td>
                <button class="btn btn-outline" style="padding: 0.25rem 0.5rem;" onclick="window.editTeacher('${t.id}')">✏️</button>
                <button class="btn btn-danger" style="padding: 0.25rem 0.5rem;" onclick="window.deleteUser('${t.id}')">🗑️</button>
            </td>
        </tr>
    `).join('');
}

document.getElementById('addTeacherBtn').addEventListener('click', () => {
    showModal('Добавить преподавателя', `
        <div class="input-group"><label>ФИО</label><input id="m_name" class="input-control"></div>
        <div class="input-group"><label>Должность</label><input id="m_position" class="input-control"></div>
        <div class="input-group"><label>Кафедра</label><input id="m_department" class="input-control"></div>
        <div class="input-group"><label>Логин</label><input id="m_login" class="input-control"></div>
        <div class="input-group"><label>Пароль</label><input id="m_password" class="input-control"></div>
    `, () => {
        const name = document.getElementById('m_name').value;
        const position = document.getElementById('m_position').value;
        const department = document.getElementById('m_department').value;
        const login = document.getElementById('m_login').value;
        const password = document.getElementById('m_password').value;
        
        if(name && login && password) {
            Storage.saveUser({
                id: 'teach_' + Date.now(),
                role: 'teacher',
                name, position, department, login, password
            });
            closeModal();
            renderTeachers();
        }
    });
});

// --- Subjects ---
function renderSubjects() {
    const subjects = Storage.getSubjects();
    const teachers = Storage.getUsers().filter(u => u.role === 'teacher');
    const tbody = document.querySelector('#subjectsTable tbody');
    
    tbody.innerHTML = subjects.map(s => {
        const teacher = teachers.find(t => t.id === s.teacherId);
        return `
        <tr>
            <td>${s.name}</td>
            <td>${s.semester}</td>
            <td>${s.hours}ч / ${s.credits}кр</td>
            <td>${teacher ? teacher.name : '<span style="color:var(--danger-color)">Не назначен</span>'}</td>
            <td>
                <button class="btn btn-danger" style="padding: 0.25rem 0.5rem;" onclick="window.deleteSubject('${s.id}')">🗑️</button>
            </td>
        </tr>
    `}).join('');
}

document.getElementById('addSubjectBtn').addEventListener('click', () => {
    const teachers = Storage.getUsers().filter(u => u.role === 'teacher');
    const teacherOptions = teachers.map(t => `<option value="${t.id}">${t.name}</option>`).join('');

    showModal('Создать предмет', `
        <div class="input-group"><label>Название</label><input id="m_name" class="input-control"></div>
        <div class="input-group"><label>Семестр</label><input type="number" id="m_semester" class="input-control"></div>
        <div class="input-group"><label>Часы</label><input type="number" id="m_hours" class="input-control"></div>
        <div class="input-group"><label>Кредиты</label><input type="number" id="m_credits" class="input-control"></div>
        <div class="input-group"><label>Преподаватель</label>
            <select id="m_teacher" class="input-control">
                <option value="">-- Выберите --</option>
                ${teacherOptions}
            </select>
        </div>
    `, () => {
        const name = document.getElementById('m_name').value;
        const semester = document.getElementById('m_semester').value;
        const hours = document.getElementById('m_hours').value;
        const credits = document.getElementById('m_credits').value;
        const teacherId = document.getElementById('m_teacher').value;
        
        if(name && semester) {
            Storage.saveSubject({
                id: 'subj_' + Date.now(),
                name, semester, hours, credits, teacherId
            });
            closeModal();
            renderSubjects();
        }
    });
});

// --- Enrollments ---
function renderEnrollments() {
    const enrollments = Storage.getEnrollments();
    const students = Storage.getUsers().filter(u => u.role === 'student');
    const subjects = Storage.getSubjects();
    const tbody = document.querySelector('#enrollmentsTable tbody');
    
    tbody.innerHTML = enrollments.map(e => {
        const student = students.find(s => s.id === e.studentId);
        const subject = subjects.find(s => s.id === e.subjectId);
        if (!student || !subject) return ''; // Skip invalid
        return `
        <tr>
            <td>${student.name} (${student.group})</td>
            <td>${subject.name}</td>
            <td>${e.status || 'Активен'}</td>
            <td>${e.grade || '-'}</td>
            <td>
                <button class="btn btn-danger" style="padding: 0.25rem 0.5rem;" onclick="window.deleteEnrollment('${e.studentId}', '${e.subjectId}')">🗑️</button>
            </td>
        </tr>
    `}).join('');
}

document.getElementById('addEnrollmentBtn').addEventListener('click', () => {
    const students = Storage.getUsers().filter(u => u.role === 'student');
    const subjects = Storage.getSubjects();
    
    const studentOptions = students.map(s => `<option value="${s.id}">${s.name} (${s.group})</option>`).join('');
    const subjectOptions = subjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('');

    showModal('Записать студента', `
        <div class="input-group"><label>Студент</label>
            <select id="m_student" class="input-control">
                ${studentOptions}
            </select>
        </div>
        <div class="input-group"><label>Предмет</label>
            <select id="m_subject" class="input-control">
                ${subjectOptions}
            </select>
        </div>
    `, () => {
        const studentId = document.getElementById('m_student').value;
        const subjectId = document.getElementById('m_subject').value;
        
        if(studentId && subjectId) {
            Storage.saveEnrollment({
                studentId, subjectId,
                status: 'active',
                grade: null
            });
            closeModal();
            renderEnrollments();
        }
    });
});

// --- Global Actions (for inline onclick) ---
window.deleteUser = (id) => {
    if(confirm('Вы уверены?')) {
        Storage.deleteUser(id);
        renderStudents();
        renderTeachers();
    }
};

window.deleteSubject = (id) => {
    if(confirm('Вы уверены?')) {
        Storage.deleteSubject(id);
        renderSubjects();
    }
};

window.deleteEnrollment = (studId, subjId) => {
    if(confirm('Вы уверены?')) {
        Storage.deleteEnrollment(studId, subjId);
        renderEnrollments();
    }
};

// Placeholder edits
window.editStudent = (id) => alert('Функция редактирования в разработке (удалите и создайте заново)');
window.editTeacher = (id) => alert('Функция редактирования в разработке (удалите и создайте заново)');
