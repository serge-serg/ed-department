// Admin Panel Logic

document.addEventListener('DOMContentLoaded', () => {
    initDatabase();
    const user = checkAuth('admin');
    if (!user) {
        // checkAuth already redirected, just return
        return;
    }
    loadAll();
});

function loadAll() {
    renderGroups();
    renderStudents();
    renderTeachers();
    renderSubjects();
}

function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(t => t.style.display = 'none');
    // Show target tab
    const targetTab = document.getElementById(tabName);
    if (targetTab) targetTab.style.display = 'block';
    
    // Update Nav
    document.querySelectorAll('.dashboard-nav a').forEach(a => a.classList.remove('active'));
    const navId = 'nav-' + tabName;
    const navLink = document.getElementById(navId);
    if (navLink) navLink.classList.add('active');
}

function showModal(id) { 
    console.log("showModal", id);
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('show');
    }
}

function closeModal(id) { 
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('show');
    }
}

// --- Groups ---
function renderGroups() {
    const groups = getGroups();
    const tbody = document.getElementById('groupsTable');
    if (!tbody) return;
    
    tbody.innerHTML = groups.map(g => `
        <tr>
            <td>${g.id}</td>
            <td>${escapeHtml(g.name)}</td>
            <td><button class="btn btn-danger btn-sm" onclick="adminDeleteGroup(${g.id})">Удалить</button></td>
        </tr>
    `).join('');
}

function handleAddGroup(e) {
    e.preventDefault();
    const name = document.getElementById('newGroupName').value.trim();
    
    if (!name) {
        showAlert('Введите название группы', 'error');
        return;
    }
    
    const groups = getGroups();
    
    // Check if group with this name already exists
    if (groups.some(g => g.name.toLowerCase() === name.toLowerCase())) {
        showAlert('Группа с таким названием уже существует', 'error');
        return;
    }
    
    groups.push({ id: getNextGroupId(), name });
    saveGroups(groups);
    document.getElementById('newGroupName').value = '';
    closeModal('addGroupModal');
    renderGroups();
    showAlert('Группа добавлена', 'success');
}

window.adminDeleteGroup = function(id) {
    if (!confirm('Удалить группу?')) return;
    
    if (!canDeleteGroup(id)) {
        showAlert('Нельзя удалить группу: в ней есть студенты', 'error');
        return;
    }
    
    let groups = getGroups();
    groups = groups.filter(g => g.id !== id);
    saveGroups(groups);
    renderGroups();
    showAlert('Группа удалена', 'success');
};

// --- Students ---
function showAddStudentModal() {
    const groups = getGroups();
    const select = document.getElementById('newStudentGroup');
    if (!select) return;
    
    if (groups.length === 0) {
        showAlert('Сначала создайте группу', 'error');
        return;
    }
    
    select.innerHTML = groups.map(g => `<option value="${g.id}">${escapeHtml(g.name)}</option>`).join('');
    showModal('addStudentModal');
}

function renderStudents() {
    const users = getUsers();
    const groups = getGroups();
    const students = users.filter(u => u.role === 'student');
    const tbody = document.getElementById('studentsTable');
    if (!tbody) return;
    
    tbody.innerHTML = students.map(s => {
        const group = groups.find(g => g.id == s.groupId);
        return `
            <tr>
                <td>${s.id}</td>
                <td>${escapeHtml(s.name)}</td>
                <td>${escapeHtml(group ? group.name : '-')}</td>
                <td>${escapeHtml(s.login)}</td>
                <td><button class="btn btn-danger btn-sm" onclick="adminDeleteUser(${s.id})">Удалить</button></td>
            </tr>
        `;
    }).join('');
}

function handleAddStudent(e) {
    e.preventDefault();
    const name = document.getElementById('newStudentName').value.trim();
    const groupId = parseInt(document.getElementById('newStudentGroup').value);
    const login = document.getElementById('newStudentLogin').value.trim();
    const password = document.getElementById('newStudentPassword').value.trim();
    
    if (!name || !groupId || !login || !password) {
        showAlert('Заполните все поля', 'error');
        return;
    }
    
    // Validate login uniqueness
    if (!isLoginUnique(login)) {
        showAlert('Логин уже используется', 'error');
        return;
    }
    
    // Validate group exists
    const groups = getGroups();
    if (!groups.some(g => g.id === groupId)) {
        showAlert('Выбранная группа не существует', 'error');
        return;
    }
    
    const users = getUsers();
    users.push({
        id: getNextUserId(),
        role: 'student',
        name,
        groupId,
        login,
        password
    });
    saveUsers(users);
    
    // Reset form
    document.getElementById('newStudentName').value = '';
    document.getElementById('newStudentGroup').value = '';
    document.getElementById('newStudentLogin').value = '';
    document.getElementById('newStudentPassword').value = '123';
    
    closeModal('addStudentModal');
    renderStudents();
    showAlert('Студент добавлен', 'success');
}

// --- Teachers ---
function renderTeachers() {
    const users = getUsers();
    const teachers = users.filter(u => u.role === 'teacher');
    const tbody = document.getElementById('teachersTable');
    if (!tbody) return;
    
    tbody.innerHTML = teachers.map(t => `
        <tr>
            <td>${t.id}</td>
            <td>${escapeHtml(t.name)}</td>
            <td>${escapeHtml(t.department || '-')}</td>
            <td>${escapeHtml(t.login)}</td>
            <td><button class="btn btn-danger btn-sm" onclick="adminDeleteUser(${t.id})">Удалить</button></td>
        </tr>
    `).join('');
}

function handleAddTeacher(e) {
    e.preventDefault();
    const name = document.getElementById('newTeacherName').value.trim();
    const department = document.getElementById('newTeacherDept').value.trim();
    const login = document.getElementById('newTeacherLogin').value.trim();
    const password = document.getElementById('newTeacherPassword').value.trim();
    
    if (!name || !department || !login || !password) {
        showAlert('Заполните все поля', 'error');
        return;
    }
    
    // Validate login uniqueness
    if (!isLoginUnique(login)) {
        showAlert('Логин уже используется', 'error');
        return;
    }
    
    const users = getUsers();
    users.push({
        id: getNextUserId(),
        role: 'teacher',
        name,
        department,
        login,
        password
    });
    saveUsers(users);
    
    // Reset form
    document.getElementById('newTeacherName').value = '';
    document.getElementById('newTeacherDept').value = '';
    document.getElementById('newTeacherLogin').value = '';
    document.getElementById('newTeacherPassword').value = '123';
    
    closeModal('addTeacherModal');
    renderTeachers();
    showAlert('Преподаватель добавлен', 'success');
}

// --- Subjects ---
function showAddSubjectModal() {
    const users = getUsers();
    const teachers = users.filter(u => u.role === 'teacher');
    const select = document.getElementById('newSubjectTeacher');
    if (!select) return;
    
    if (teachers.length === 0) {
        showAlert('Сначала создайте преподавателя', 'error');
        return;
    }
    
    select.innerHTML = teachers.map(t => `<option value="${t.id}">${escapeHtml(t.name)}</option>`).join('');
    showModal('addSubjectModal');
}

function renderSubjects() {
    const subjects = getSubjects();
    const users = getUsers();
    const tbody = document.getElementById('subjectsTable');
    if (!tbody) return;
    
    tbody.innerHTML = subjects.map(s => {
        const teacher = users.find(u => u.id == s.teacherId);
        return `
            <tr>
                <td>${s.id}</td>
                <td>${escapeHtml(s.name)}</td>
                <td>${escapeHtml(teacher ? teacher.name : '-')}</td>
                <td>${parseInt(s.hours) || 0}ч / ${parseInt(s.credits) || 0}кр</td>
                <td><button class="btn btn-danger btn-sm" onclick="adminDeleteSubject(${s.id})">Удалить</button></td>
            </tr>
        `;
    }).join('');
}

function handleAddSubject(e) {
    e.preventDefault();
    const name = document.getElementById('newSubjectName').value.trim();
    const teacherId = parseInt(document.getElementById('newSubjectTeacher').value);
    const hours = parseInt(document.getElementById('newSubjectHours').value);
    const credits = parseInt(document.getElementById('newSubjectCredits').value);
    
    if (!name || !teacherId || !hours || !credits) {
        showAlert('Заполните все поля', 'error');
        return;
    }
    
    if (hours <= 0 || credits <= 0) {
        showAlert('Часы и кредиты должны быть положительными числами', 'error');
        return;
    }
    
    // Validate teacher exists
    const users = getUsers();
    if (!users.some(u => u.id === teacherId && u.role === 'teacher')) {
        showAlert('Выбранный преподаватель не существует', 'error');
        return;
    }
    
    const subjects = getSubjects();
    subjects.push({
        id: getNextSubjectId(),
        name,
        teacherId,
        hours,
        credits
    });
    saveSubjects(subjects);
    
    // Reset form
    document.getElementById('newSubjectName').value = '';
    document.getElementById('newSubjectTeacher').value = '';
    document.getElementById('newSubjectHours').value = '';
    document.getElementById('newSubjectCredits').value = '';
    
    closeModal('addSubjectModal');
    renderSubjects();
    showAlert('Предмет добавлен', 'success');
}

window.adminDeleteSubject = function(id) {
    if (!confirm('Удалить предмет?')) return;
    
    if (!canDeleteSubject(id)) {
        showAlert('Нельзя удалить предмет: по нему есть оценки', 'error');
        return;
    }
    
    let subjects = getSubjects();
    subjects = subjects.filter(s => s.id !== id);
    saveSubjects(subjects);
    renderSubjects();
    showAlert('Предмет удален', 'success');
};

// Shared Delete User
window.adminDeleteUser = function(id) {
    if (!confirm('Удалить пользователя?')) return;
    
    const users = getUsers();
    const user = users.find(u => u.id === id);
    
    if (!user) {
        showAlert('Пользователь не найден', 'error');
        return;
    }
    
    // Check if teacher has subjects
    if (user.role === 'teacher' && !canDeleteTeacher(id)) {
        showAlert('Нельзя удалить преподавателя: за ним закреплены предметы', 'error');
        return;
    }
    
    // Delete grades for this student if exists
    if (user.role === 'student') {
        let grades = getGrades();
        grades = grades.filter(g => g.studentId !== id);
        saveGrades(grades);
    }
    
    const filteredUsers = users.filter(u => u.id !== id);
    saveUsers(filteredUsers);
    renderStudents();
    renderTeachers();
    showAlert('Пользователь удален', 'success');
};

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make all functions available globally
window.showTab = showTab;
window.showModal = showModal;
window.closeModal = closeModal;
window.showAddStudentModal = showAddStudentModal;
window.showAddSubjectModal = showAddSubjectModal;
window.handleAddGroup = handleAddGroup;
window.handleAddStudent = handleAddStudent;
window.handleAddTeacher = handleAddTeacher;
window.handleAddSubject = handleAddSubject;

