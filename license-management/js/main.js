// Initialize the application
class LicenseManager {
    constructor() {
        this.init();
    }

    init() {
        this.initializeStorage();
        this.loadDashboardStats();
        this.loadRecentUsers();
    }

    initializeStorage() {
        // Initialize users
        if (!localStorage.getItem('users')) {
            const defaultUsers = [
                {
                    id: 1,
                    name: 'John Smith',
                    email: 'john.smith@email.com',
                    phone: '+1 (555) 123-4567',
                    address: '123 Main St, New York, NY',
                    dateOfBirth: '1985-05-15',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('users', JSON.stringify(defaultUsers));
        }

        // Initialize licenses
        if (!localStorage.getItem('licenses')) {
            const defaultLicenses = [
                {
                    id: 1,
                    userId: 1,
                    licenseNumber: 'DL123456789',
                    issueDate: '2020-01-15',
                    expiryDate: '2025-01-15',
                    licenseClass: 'B',
                    restrictions: 'None',
                    status: 'active'
                }
            ];
            localStorage.setItem('licenses', JSON.stringify(defaultLicenses));
        }

        // Initialize roles
        if (!localStorage.getItem('roles')) {
            const defaultRoles = [
                {
                    id: 1,
                    name: 'Administrator',
                    permissions: ['users:create', 'users:read', 'users:update', 'users:delete', 'licenses:create', 'licenses:read', 'licenses:update', 'licenses:delete', 'roles:manage'],
                    description: 'Full system access'
                },
                {
                    id: 2,
                    name: 'Operator',
                    permissions: ['users:read', 'licenses:read', 'licenses:update'],
                    description: 'Can view and update licenses'
                },
                {
                    id: 3,
                    name: 'Viewer',
                    permissions: ['users:read', 'licenses:read'],
                    description: 'Read-only access'
                }
            ];
            localStorage.setItem('roles', JSON.stringify(defaultRoles));
        }

        // Initialize user roles
        if (!localStorage.getItem('userRoles')) {
            const defaultUserRoles = [
                { userId: 1, roleId: 1 } // John Smith is Administrator
            ];
            localStorage.setItem('userRoles', JSON.stringify(defaultUserRoles));
        }
    }

    loadDashboardStats() {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const licenses = JSON.parse(localStorage.getItem('licenses')) || [];
        const roles = JSON.parse(localStorage.getItem('roles')) || [];

        // Update stats
        document.getElementById('totalUsers').textContent = users.length;
        document.getElementById('totalLicenses').textContent = licenses.filter(l => l.status === 'active').length;
        document.getElementById('expiredLicenses').textContent = licenses.filter(l =>
            new Date(l.expiryDate) < new Date()
        ).length;
        document.getElementById('totalRoles').textContent = roles.length;
    }

    loadRecentUsers() {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const recentUsersContainer = document.getElementById('recentUsers');

        const recentUsers = users.slice(-5).reverse();

        recentUsersContainer.innerHTML = recentUsers.map(user => `
            <div class="recent-item">
                <div class="recent-avatar">
                    ${user.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div class="recent-info">
                    <h4>${user.name}</h4>
                    <p>${user.email}</p>
                </div>
            </div>
        `).join('');
    }

    // Utility methods
    generateId() {
        return Date.now() + Math.floor(Math.random() * 1000);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.licenseManager = new LicenseManager();
    // In initializeStorage method, add this:
    if (!localStorage.getItem('userRoles')) {
        const defaultUserRoles = [
            { userId: 1, roleId: 1 } // First user is Administrator
        ];
        localStorage.setItem('userRoles', JSON.stringify(defaultUserRoles));
    }
});