/**
 * ПАНЕЛЬ ПРЕПОДАВАТЕЛЯ
 * Логика для отображения списка студентов по группам
 */

// Переменная для хранения текущего авторизованного преподавателя
let currentUser = null;

/**
 * При загрузке страницы инициализирует БД, проверяет права преподавателя
 * и загружает список студентов
 */
document.addEventListener("DOMContentLoaded", () => {
  initDatabase();
  currentUser = checkAuth("teacher");
  if (currentUser) {
    const teacherNameElement = document.getElementById("teacherName");
    if (teacherNameElement) teacherNameElement.textContent = currentUser.name;
    loadStudentsTable();
  }
});

/**
 * Загружает и отображает таблицу всех студентов со своими группами
 * Имена студентов отображаются как кликабельные ссылки
 */
function loadStudentsTable() {
  const users = getUsers();
  const groups = getGroups();
  const students = users.filter((u) => u.role === "student");
  const tbody = document.getElementById("studentsTable");

  if (!tbody) return;

  tbody.innerHTML = students
    .map((s) => {
      const group = groups.find((g) => g.id == s.groupId);
      return `
        <tr>
          <td><a href="#">${escapeHtml(s.name)}</a></td>
          <td>${escapeHtml(group ? group.name : "-")}</td>
        </tr>
      `;
    })
    .join("");
}

/**
 * Экранирует HTML-символы в тексте для безопасного отображения
 * Предотвращает XSS-атаки
 * @param {string} text - текст для экранирования
 * @returns {string} экранированный текст
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
