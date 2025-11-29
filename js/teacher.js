// Teacher Panel Logic

let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
    initDatabase();
    currentUser = checkAuth('teacher');
    if (currentUser) {
        const teacherNameElement = document.getElementById('teacherName');
        if (teacherNameElement) teacherNameElement.textContent = currentUser.name;
        loadFilters();
        setupEventListeners();
    }
});

function setupEventListeners() {
    const subjectSelect = document.getElementById('subjectSelect');
    const groupSelect = document.getElementById('groupSelect');
    
    if (subjectSelect) {
        subjectSelect.addEventListener('change', loadStudents);
    }
    if (groupSelect) {
        groupSelect.addEventListener('change', loadStudents);
    }
}

function loadFilters() {
    // Load Subjects assigned to this teacher
    const subjects = getSubjects().filter(s => s.teacherId === currentUser.id);
    const subjectSelect = document.getElementById('subjectSelect');
    
    if (!subjectSelect) return;
    
    subjectSelect.innerHTML = '<option value="">-- Выберите предмет --</option>';
    subjects.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = s.name;
        subjectSelect.appendChild(opt);
    });

    // Load all Groups
    const groups = getGroups();
    const groupSelect = document.getElementById('groupSelect');
    
    if (!groupSelect) return;
    
    groupSelect.innerHTML = '<option value="">-- Выберите группу --</option>';
    groups.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.name;
        groupSelect.appendChild(opt);
    });
}

function loadStudents() {
    const subjectSelect = document.getElementById('subjectSelect');
    const groupSelect = document.getElementById('groupSelect');
    const gradingArea = document.getElementById('gradingArea');
    const tbody = document.getElementById('studentsTable');
    
    if (!subjectSelect || !groupSelect || !gradingArea || !tbody) return;
    
    const subjectId = subjectSelect.value;
    const groupId = groupSelect.value;

    if (!subjectId || !groupId) {
        gradingArea.style.display = 'none';
        return;
    }

    gradingArea.style.display = 'block';
    
    const users = getUsers();
    const students = users.filter(u => u.role === 'student' && u.groupId == groupId);
    const grades = getGrades();

    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">В этой группе нет студентов</td></tr>';
        return;
    }

    tbody.innerHTML = students.map(s => {
        const gradeRecord = grades.find(g => g.studentId === s.id && g.subjectId == subjectId);
        const currentGrade = gradeRecord ? gradeRecord.grade : '-';

        return `
            <tr>
                <td>${escapeHtml(s.name)}</td>
                <td>${currentGrade}</td>
                <td>
                    <select id="grade_${s.id}" style="padding: 0.25rem;">
                        <option value="">-</option>
                        <option value="5" ${currentGrade === 5 ? 'selected' : ''}>5 (Отлично)</option>
                        <option value="4" ${currentGrade === 4 ? 'selected' : ''}>4 (Хорошо)</option>
                        <option value="3" ${currentGrade === 3 ? 'selected' : ''}>3 (Удовл.)</option>
                        <option value="2" ${currentGrade === 2 ? 'selected' : ''}>2 (Неуд.)</option>
                    </select>
                </td>
                <td>
                    <button class="btn btn-sm" onclick="saveStudentGrade(${s.id})">Сохранить</button>
                </td>
            </tr>
        `;
    }).join('');
}

window.saveStudentGrade = function(studentId) {
    const subjectSelect = document.getElementById('subjectSelect');
    const gradeSelect = document.getElementById(`grade_${studentId}`);
    
    if (!subjectSelect || !gradeSelect) return;
    
    const subjectId = subjectSelect.value;
    const gradeValue = gradeSelect.value;
    
    if (!subjectId) {
        showAlert('Выберите предмет', 'error');
        return;
    }
    
    if (!gradeValue) {
        showAlert('Выберите оценку', 'error');
        return;
    }
    
    const grade = parseInt(gradeValue);
    if (grade < 2 || grade > 5) {
        showAlert('Некорректная оценка', 'error');
        return;
    }
    
    // Validate that subject belongs to current teacher
    const subjects = getSubjects();
    const subject = subjects.find(s => s.id == subjectId);
    if (!subject || subject.teacherId !== currentUser.id) {
        showAlert('Нет доступа к этому предмету', 'error');
        return;
    }
    
    // Validate that student exists
    const users = getUsers();
    const student = users.find(u => u.id === studentId && u.role === 'student');
    if (!student) {
        showAlert('Студент не найден', 'error');
        return;
    }
    
    let grades = getGrades();
    const existingIndex = grades.findIndex(g => g.studentId === studentId && g.subjectId == subjectId);
    
    const newGrade = {
        id: existingIndex >= 0 ? grades[existingIndex].id : getNextGradeId(),
        studentId: parseInt(studentId),
        subjectId: parseInt(subjectId),
        grade: grade,
        date: new Date().toISOString()
    };

    if (existingIndex >= 0) {
        grades[existingIndex] = newGrade;
    } else {
        grades.push(newGrade);
    }

    saveGrades(grades);
    loadStudents(); // Refresh table
    showAlert('Оценка сохранена', 'success');
};

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

