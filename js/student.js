// Student Panel Logic

let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
    initDatabase();
    currentUser = checkAuth('student');
    if (currentUser) {
        loadStudentInfo();
        loadGrades();
    }
});

function loadStudentInfo() {
    const nameElement = document.getElementById('studentName');
    const infoNameElement = document.getElementById('infoName');
    const infoGroupElement = document.getElementById('infoGroup');
    
    if (nameElement) nameElement.textContent = currentUser.name;
    if (infoNameElement) infoNameElement.textContent = currentUser.name;
    
    const groups = getGroups();
    const group = groups.find(g => g.id == currentUser.groupId);
    if (infoGroupElement) {
        infoGroupElement.textContent = group ? group.name : 'Не назначена';
    }
}

function loadGrades() {
    const subjects = getSubjects();
    const grades = getGrades();
    const users = getUsers();
    const tbody = document.getElementById('gradesTable');
    
    if (!tbody) return;
    
    if (subjects.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">Предметы не найдены</td></tr>';
        return;
    }
    
    tbody.innerHTML = subjects.map(s => {
        const teacher = users.find(u => u.id == s.teacherId);
        const gradeRecord = grades.find(g => g.studentId === currentUser.id && g.subjectId === s.id);
        const grade = gradeRecord ? gradeRecord.grade : '-';
        
        // Color code grade
        let gradeStyle = '';
        if (grade === 5) gradeStyle = 'color: green; font-weight: bold;';
        else if (grade === 4) gradeStyle = 'color: blue; font-weight: bold;';
        else if (grade === 3) gradeStyle = 'color: orange; font-weight: bold;';
        else if (grade === 2) gradeStyle = 'color: red; font-weight: bold;';
        
        return `
            <tr>
                <td>${escapeHtml(s.name)}</td>
                <td>${escapeHtml(teacher ? teacher.name : '-')}</td>
                <td>${parseInt(s.hours) || 0}ч / ${parseInt(s.credits) || 0}кр</td>
                <td style="${gradeStyle}">${grade}</td>
            </tr>
        `;
    }).join('');
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

