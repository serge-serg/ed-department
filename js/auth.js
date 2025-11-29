/**
 * Auth Service
 * Handles login, logout, and session management
 */
import { Storage } from './storage.js';

const SESSION_KEY = 'ais_session';

export class Auth {
    static login(login, password) {
        Storage.init(); // Ensure data is ready
        const users = Storage.getUsers();
        const user = users.find(u => u.login === login && u.password === password);

        if (user) {
            const sessionData = {
                id: user.id,
                name: user.name,
                role: user.role,
                login: user.login
            };
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
            return user;
        }
        return null;
    }

    static logout() {
        sessionStorage.removeItem(SESSION_KEY);
        window.location.href = 'index.html';
    }

    static getCurrentUser() {
        const session = sessionStorage.getItem(SESSION_KEY);
        return session ? JSON.parse(session) : null;
    }

    static checkAuth(requiredRole = null) {
        const user = this.getCurrentUser();
        if (!user) {
            window.location.href = 'index.html';
            return null;
        }

        if (requiredRole && user.role !== requiredRole) {
            // Redirect to appropriate dashboard if wrong role
            switch (user.role) {
                case 'admin': window.location.href = 'admin.html'; break;
                case 'teacher': window.location.href = 'teacher.html'; break;
                case 'student': window.location.href = 'student.html'; break;
                default: window.location.href = 'index.html';
            }
            return null;
        }

        return user;
    }
}
