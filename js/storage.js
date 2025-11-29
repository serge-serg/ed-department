/**
 * Storage Service
 * Handles all interactions with localStorage
 */

const KEYS = {
    USERS: 'ais_users',
    SUBJECTS: 'ais_subjects',
    ENROLLMENTS: 'ais_enrollments',
    SETTINGS: 'ais_settings'
};

export class Storage {
    static init() {
        if (!localStorage.getItem(KEYS.USERS)) {
            const initialUsers = [
                {
                    id: 'admin_1',
                    name: 'Administrator',
                    login: 'admin',
                    password: 'admin', // In a real app, hash this!
                    role: 'admin'
                }
            ];
            localStorage.setItem(KEYS.USERS, JSON.stringify(initialUsers));
            console.log('Initialized default admin user.');
        }

        if (!localStorage.getItem(KEYS.SUBJECTS)) {
            localStorage.setItem(KEYS.SUBJECTS, JSON.stringify([]));
        }

        if (!localStorage.getItem(KEYS.ENROLLMENTS)) {
            localStorage.setItem(KEYS.ENROLLMENTS, JSON.stringify([]));
        }
    }

    // Generic Getters/Setters
    static _getData(key) {
        return JSON.parse(localStorage.getItem(key) || '[]');
    }

    static _saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // Users
    static getUsers() {
        return this._getData(KEYS.USERS);
    }

    static saveUser(user) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === user.id);
        if (index >= 0) {
            users[index] = user;
        } else {
            users.push(user);
        }
        this._saveData(KEYS.USERS, users);
    }

    static deleteUser(id) {
        const users = this.getUsers().filter(u => u.id !== id);
        this._saveData(KEYS.USERS, users);
    }

    // Subjects
    static getSubjects() {
        return this._getData(KEYS.SUBJECTS);
    }

    static saveSubject(subject) {
        const subjects = this.getSubjects();
        const index = subjects.findIndex(s => s.id === subject.id);
        if (index >= 0) {
            subjects[index] = subject;
        } else {
            subjects.push(subject);
        }
        this._saveData(KEYS.SUBJECTS, subjects);
    }

    static deleteSubject(id) {
        const subjects = this.getSubjects().filter(s => s.id !== id);
        this._saveData(KEYS.SUBJECTS, subjects);
    }

    // Enrollments
    static getEnrollments() {
        return this._getData(KEYS.ENROLLMENTS);
    }

    static saveEnrollment(enrollment) {
        const enrollments = this.getEnrollments();
        // Check if exists (composite key: studentId + subjectId)
        const index = enrollments.findIndex(e => e.studentId === enrollment.studentId && e.subjectId === enrollment.subjectId);
        if (index >= 0) {
            enrollments[index] = { ...enrollments[index], ...enrollment };
        } else {
            enrollments.push(enrollment);
        }
        this._saveData(KEYS.ENROLLMENTS, enrollments);
    }

    static deleteEnrollment(studentId, subjectId) {
        const enrollments = this.getEnrollments().filter(e => !(e.studentId === studentId && e.subjectId === subjectId));
        this._saveData(KEYS.ENROLLMENTS, enrollments);
    }
    
    // Reset (for debug)
    static clearAll() {
        localStorage.clear();
        this.init();
    }
}
