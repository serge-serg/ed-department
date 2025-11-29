// Инициализация базы данных
function initDatabase() {
    if (!localStorage.getItem('users')) {
        const initialUsers = [
            { id: 1, role: 'admin', name: 'Администратор', login: 'admin', password: '123' },
            { id: 2, role: 'teacher', name: 'Петров П.П.', login: 'teacher', password: '123', department: 'Кафедра ИТ' },
            { id: 3, role: 'student', name: 'Иванов И.И.', login: 'student', password: '123', groupId: 1 }
        ];
        localStorage.setItem('users', JSON.stringify(initialUsers));
    }
    if (!localStorage.getItem('groups')) {
        const initialGroups = [
            { id: 1, name: 'ИТ-2023' },
            { id: 2, name: 'ЭК-2023' }
        ];
        localStorage.setItem('groups', JSON.stringify(initialGroups));
    }
    if (!localStorage.getItem('subjects')) {
        const initialSubjects = [
            { id: 1, name: 'Программирование', teacherId: 2, hours: 72, credits: 3 }
        ];
        localStorage.setItem('subjects', JSON.stringify(initialSubjects));
    }
    if (!localStorage.getItem('grades')) {
        localStorage.setItem('grades', JSON.stringify([]));
    }
    
    // Счетчики ID
    if (!localStorage.getItem('nextUserId')) localStorage.setItem('nextUserId', '4');
    if (!localStorage.getItem('nextGroupId')) localStorage.setItem('nextGroupId', '3');
    if (!localStorage.getItem('nextSubjectId')) localStorage.setItem('nextSubjectId', '2');
    
    // Инициализация счетчика для оценок на основе существующих
    if (!localStorage.getItem('nextGradeId')) {
        const grades = JSON.parse(localStorage.getItem('grades') || '[]');
        const maxId = grades.length > 0 ? Math.max(...grades.map(g => (g.id || 0))) : 0;
        localStorage.setItem('nextGradeId', (maxId + 1).toString());
    }
}

// --- Getters ---
function getUsers() { return JSON.parse(localStorage.getItem('users')) || []; }
function getGroups() { return JSON.parse(localStorage.getItem('groups')) || []; }
function getSubjects() { return JSON.parse(localStorage.getItem('subjects')) || []; }
function getGrades() { return JSON.parse(localStorage.getItem('grades')) || []; }

// --- Setters ---
function saveUsers(users) { localStorage.setItem('users', JSON.stringify(users)); }
function saveGroups(groups) { localStorage.setItem('groups', JSON.stringify(groups)); }
function saveSubjects(subjects) { localStorage.setItem('subjects', JSON.stringify(subjects)); }
function saveGrades(grades) { localStorage.setItem('grades', JSON.stringify(grades)); }

// --- ID Generators ---
function getNextUserId() {
    const id = parseInt(localStorage.getItem('nextUserId'));
    localStorage.setItem('nextUserId', (id + 1).toString());
    return id;
}
function getNextGroupId() {
    const id = parseInt(localStorage.getItem('nextGroupId'));
    localStorage.setItem('nextGroupId', (id + 1).toString());
    return id;
}
function getNextSubjectId() {
    const id = parseInt(localStorage.getItem('nextSubjectId'));
    localStorage.setItem('nextSubjectId', (id + 1).toString());
    return id;
}

function getNextGradeId() {
    const id = parseInt(localStorage.getItem('nextGradeId') || '1');
    localStorage.setItem('nextGradeId', (id + 1).toString());
    return id;
}

// --- Validation ---
function isLoginUnique(login, excludeUserId = null) {
    const users = getUsers();
    return !users.some(u => u.login === login && (excludeUserId === null || u.id !== excludeUserId));
}

function canDeleteGroup(groupId) {
    const users = getUsers();
    return !users.some(u => u.role === 'student' && u.groupId == groupId);
}

function canDeleteTeacher(teacherId) {
    const subjects = getSubjects();
    return !subjects.some(s => s.teacherId == teacherId);
}

function canDeleteSubject(subjectId) {
    const grades = getGrades();
    return !grades.some(g => g.subjectId == subjectId);
}

// --- Helpers ---
function showAlert(message, type = 'info') {
    const container = document.getElementById('alertContainer');
    if (!container) return;
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    container.appendChild(alert);
    
    setTimeout(() => alert.remove(), 3000);
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function checkAuth(requiredRole) {
    const userStr = sessionStorage.getItem('currentUser');
    if (!userStr) {
        window.location.href = 'index.html';
        return null;
    }
    const user = JSON.parse(userStr);
    if (requiredRole && user.role !== requiredRole) {
        alert('Доступ запрещен');
        window.location.href = 'index.html';
        return null;
    }
    return user;
}
