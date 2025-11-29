/**
 * АДМИНИСТРАТОРСКАЯ ПАНЕЛЬ
 * Логика для управления учебным учреждением
 */

// При загрузке страницы инициализирует БД, проверяет права администратора и загружает все данные
document.addEventListener('DOMContentLoaded', () => {
    initDatabase();
    const user = checkAuth('admin');
    if (!user) {
        // checkAuth уже перенаправил пользователя, просто выходим
        return;
    }
    loadAll();
});

/**
 * Загружает и отображает все данные на панели администратора:
 * группы, студентов, преподавателей и предметы
 */
function loadAll() {
    renderGroups();
    renderStudents();
    renderTeachers();
    renderSubjects();
}

/**
 * Управляет видимостью вкладок - скрывает все табы
 * @param {string} tabName - имя вкладки для отображения
 */
function manageTabs(tabName) {
    // Скрывает все элементы с классом tab-content
    document.querySelectorAll('.tab-content').forEach(t => t.style.display = 'none');
    // Показывает нужную вкладку по ID
    const targetTab = document.getElementById(tabName);
    if (targetTab) targetTab.style.display = 'block';
}

/**
 * Переключает между вкладками и обновляет активную ссылку навигации
 * @param {string} tabName - имя вкладки для переключения
 */
function showTab(tabName) {
    manageTabs(tabName);
    // Обновляет активную ссылку в навигации
    document.querySelectorAll('.dashboard-nav a').forEach(a => a.classList.remove('active'));
    const navId = 'nav-' + tabName;
    const navLink = document.getElementById(navId);
    if (navLink) navLink.classList.add('active');
}

/**
 * Отображает модальное окно по его ID
 * @param {string} id - идентификатор модального окна
 */
function showModal(id) { 
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('show');
    }
}

/**
 * Скрывает модальное окно по его ID
 * @param {string} id - идентификатор модального окна
 */
function closeModal(id) { 
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('show');
    }
}

/**
 * ===== УПРАВЛЕНИЕ ГРУППАМИ =====
 */

/**
 * Отображает список всех групп в таблице
 * Позволяет администратору удалять группы
 */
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

/**
 * Обрабатывает добавление новой группы
 * Проверяет уникальность названия и сохраняет в БД
 * @param {Event} e - событие отправки формы
 */
function handleAddGroup(e) {
    e.preventDefault();
    const name = document.getElementById('newGroupName').value.trim();
    
    if (!name) {
        showAlert('Введите название группы', 'error');
        return;
    }
    
    const groups = getGroups();
    
    // Проверяет, не существует ли уже группа с таким названием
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

/**
 * Удаляет группу по ID с подтверждением
 * Проверяет, что в группе нет студентов перед удалением
 * @param {number} id - идентификатор группы
 */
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

/**
 * ===== УПРАВЛЕНИЕ СТУДЕНТАМИ =====
 */

/**
 * Открывает модальное окно для добавления студента
 * Заполняет список доступных групп
 */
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

/**
 * Отображает список всех студентов с их группами
 * Показывает полную информацию о каждом студенте
 */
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

/**
 * Обрабатывает добавление нового студента
 * Валидирует все поля, проверяет уникальность логина и наличие группы
 * @param {Event} e - событие отправки формы
 */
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
    
    // Проверяет уникальность логина
    if (!isLoginUnique(login)) {
        showAlert('Логин уже используется', 'error');
        return;
    }
    
    // Проверяет существование выбранной группы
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
    
    // Очищает форму
    document.getElementById('newStudentName').value = '';
    document.getElementById('newStudentGroup').value = '';
    document.getElementById('newStudentLogin').value = '';
    document.getElementById('newStudentPassword').value = '123';
    
    closeModal('addStudentModal');
    renderStudents();
    showAlert('Студент добавлен', 'success');
}

/**
 * ===== УПРАВЛЕНИЕ ПРЕПОДАВАТЕЛЯМИ =====
 */

/**
 * Отображает список статичных преподавателей
 * Преподаватели хранятся в отдельном массиве Teachers (не редактируются из панели)
 */
function renderTeachers() {
    const tbody = document.getElementById('teachersTable');
    if (!tbody || !Teachers) return;
    
    tbody.innerHTML = Teachers.map(t => `
        <tr>
            <td>${t.id}</td>
            <td>${escapeHtml(t.name)}</td>
            <td>${escapeHtml(t.department || '-')}</td>
            <td>${escapeHtml(t.login)}</td>
        </tr>
    `).join('');
}

/**
 * ===== УПРАВЛЕНИЕ ПРЕДМЕТАМИ =====
 */

/**
 * Открывает модальное окно для добавления предмета
 * Заполняет список преподавателей, которым назначены предметы
 */
function showAddSubjectModal() {
    
    const select = document.getElementById('newSubjectTeacher');
    if (!select || !Teachers) return;
    
    if (Teachers.length === 0) {
        showAlert('Сначала создайте преподавателя', 'error');
        return;
    }
    
    select.innerHTML = Teachers.map(t => `<option value="${t.id}">${escapeHtml(t.name)}</option>`).join('');
    showModal('addSubjectModal');
}


/**
 * Отображает список всех предметов с преподавателями, часами и кредитами
 * Позволяет удалять предметы, если по ним нет оценок
 */
function renderSubjects() {
    const subjects = getSubjects();
    const tbody = document.getElementById('subjectsTable');
    if (!tbody) return;
    
    tbody.innerHTML = subjects.map(s => {
        const teacher = Teachers ? Teachers.find(t => t.id == s.teacherId) : null;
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

/**
 * Обрабатывает добавление нового предмета
 * Валидирует все поля, проверяет существование преподавателя
 * @param {Event} e - событие отправки формы
 */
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
    
    // Проверяет существование преподавателя
    if (!Teachers || !Teachers.some(t => t.id === teacherId)) {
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
    
    // Очищает форму
    document.getElementById('newSubjectName').value = '';
    document.getElementById('newSubjectTeacher').value = '';
    document.getElementById('newSubjectHours').value = '';
    document.getElementById('newSubjectCredits').value = '';
    
    closeModal('addSubjectModal');
    renderSubjects();
    showAlert('Предмет добавлен', 'success');
}

/**
 * Удаляет предмет по ID с подтверждением
 * Проверяет, что по предмету нет оценок перед удалением
 * @param {number} id - идентификатор предмета
 */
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

/**
 * ===== УДАЛЕНИЕ ПОЛЬЗОВАТЕЛЕЙ =====
 */

/**
 * Удаляет студента по ID (администратор может удалять только студентов)
 * Удаляет все оценки студента перед удалением самого студента
 * @param {number} id - идентификатор пользователя
 */
window.adminDeleteUser = function(id) {
    if (!confirm('Удалить пользователя?')) return;
    
    const users = getUsers();
    const user = users.find(u => u.id === id);
    
    if (!user) {
        showAlert('Пользователь не найден', 'error');
        return;
    }
    
    // Можно удалять только студентов
    if (user.role !== 'student') {
        showAlert('Удалять можно только студентов', 'error');
        return;
    }
    
    // Удаляет все оценки студента перед его удалением
    let grades = getGrades();
    grades = grades.filter(g => g.studentId !== id);
    saveGrades(grades);
    
    const filteredUsers = users.filter(u => u.id !== id);
    saveUsers(filteredUsers);
    renderStudents();
    showAlert('Студент удален', 'success');
};

/**
 * ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====
 */

/**
 * Экранирует HTML-символы в тексте для безопасного отображения
 * Предотвращает XSS-атаки
 * @param {string} text - текст для экранирования
 * @returns {string} экранированный текст
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Экспортирует функции для использования в HTML onclick атрибутах
window.showTab = showTab;
window.showModal = showModal;
window.closeModal = closeModal;
window.showAddStudentModal = showAddStudentModal;
window.showAddSubjectModal = showAddSubjectModal;
window.handleAddGroup = handleAddGroup;
window.handleAddStudent = handleAddStudent;
window.handleAddSubject = handleAddSubject;

