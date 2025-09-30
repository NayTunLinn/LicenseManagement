class RoleManager {
    constructor() {
        this.currentRoleId = null;
        this.init();
    }

    init() {
        this.loadRoles();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Search functionality
        document.getElementById('roleSearch').addEventListener('input', (e) => {
            this.filterRoles(e.target.value);
        });

        // Filter functionality
        document.getElementById('roleFilter').addEventListener('change', (e) => {
            this.filterRolesByType(e.target.value);
        });

        // Form submission
        document.getElementById('roleForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveRole();
        });
    }

    loadRoles() {
        const roles = this.getRoles();
        this.renderRoles(roles);
    }

    getRoles() {
        return JSON.parse(localStorage.getItem('roles')) || [];
    }

    saveRoles(roles) {
        localStorage.setItem('roles', JSON.stringify(roles));
    }

    renderRoles(roles) {
        const container = document.getElementById('rolesContainer');

        if (roles.length === 0) {
            container.innerHTML = this.getEmptyState();
            return;
        }

        container.innerHTML = roles.map(role => this.createRoleCard(role)).join('');
    }

    createRoleCard(role) {
        const userCount = this.getUsersWithRole(role.id).length;
        const permissions = role.permissions.slice(0, 4); // Show first 4 permissions

        return `
            <div class="role-card ${role.name.toLowerCase()}">
                <div class="role-header">
                    <div class="role-title">
                        <h3>${role.name}</h3>
                        <span class="role-badge">${userCount} users</span>
                    </div>
                    <div class="role-actions">
                        <button class="action-btn edit" onclick="roleManager.editRole(${role.id})" title="Edit Role">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete" onclick="roleManager.confirmDelete(${role.id})" title="Delete Role">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <p class="role-description">${role.description}</p>
                <div class="role-permissions">
                    <h4>Permissions</h4>
                    <div class="permissions-list">
                        ${permissions.map(permission => `
                            <span class="permission-tag">${this.formatPermission(permission)}</span>
                        `).join('')}
                        ${role.permissions.length > 4 ? `
                            <span class="permission-tag">+${role.permissions.length - 4} more</span>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    getEmptyState() {
        return `
            <div class="empty-state">
                <i class="fas fa-user-shield"></i>
                <h3>No Roles Found</h3>
                <p>Create your first role to get started with permissions management.</p>
                <button class="btn btn-primary" onclick="openRoleModal()">
                    <i class="fas fa-plus"></i>
                    Create First Role
                </button>
            </div>
        `;
    }

    formatPermission(permission) {
        const permissionMap = {
            'users:create': 'Create Users',
            'users:read': 'View Users',
            'users:update': 'Edit Users',
            'users:delete': 'Delete Users',
            'licenses:create': 'Create Licenses',
            'licenses:read': 'View Licenses',
            'licenses:update': 'Edit Licenses',
            'licenses:delete': 'Delete Licenses',
            'roles:manage': 'Manage Roles',
            'reports:view': 'View Reports',
            'settings:manage': 'System Settings'
        };

        return permissionMap[permission] || permission;
    }

    getUsersWithRole(roleId) {
        const userRoles = JSON.parse(localStorage.getItem('userRoles')) || [];
        const users = JSON.parse(localStorage.getItem('users')) || [];

        return userRoles
            .filter(ur => ur.roleId === roleId)
            .map(ur => users.find(u => u.id === ur.userId))
            .filter(Boolean);
    }

    openRoleModal(roleId = null) {
        this.currentRoleId = roleId;
        const modal = document.getElementById('roleModal');
        const title = document.getElementById('modalTitle');
        const form = document.getElementById('roleForm');

        if (roleId) {
            // Edit mode
            title.textContent = 'Edit Role';
            this.populateForm(roleId);
        } else {
            // Create mode
            title.textContent = 'Create New Role';
            form.reset();
        }

        modal.classList.add('show');
    }

    closeRoleModal() {
        const modal = document.getElementById('roleModal');
        modal.classList.remove('show');
        this.currentRoleId = null;
    }

    populateForm(roleId) {
        const roles = this.getRoles();
        const role = roles.find(r => r.id === roleId);

        if (!role) return;

        document.getElementById('roleName').value = role.name;
        document.getElementById('roleDescription').value = role.description || '';

        // Clear all checkboxes
        document.querySelectorAll('input[name="permissions"]').forEach(checkbox => {
            checkbox.checked = false;
        });

        // Check role permissions
        role.permissions.forEach(permission => {
            const checkbox = document.querySelector(`input[value="${permission}"]`);
            if (checkbox) {
                checkbox.checked = true;
            }
        });
    }

    saveRole() {
        const name = document.getElementById('roleName').value.trim();
        const description = document.getElementById('roleDescription').value.trim();

        // Get selected permissions
        const permissions = Array.from(document.querySelectorAll('input[name="permissions"]:checked'))
            .map(checkbox => checkbox.value);

        if (!name) {
            this.showNotification('Role name is required', 'error');
            return;
        }

        if (permissions.length === 0) {
            this.showNotification('Please select at least one permission', 'error');
            return;
        }

        const roles = this.getRoles();

        if (this.currentRoleId) {
            // Update existing role
            const roleIndex = roles.findIndex(r => r.id === this.currentRoleId);
            if (roleIndex !== -1) {
                roles[roleIndex] = {
                    ...roles[roleIndex],
                    name,
                    description,
                    permissions,
                    updatedAt: new Date().toISOString()
                };
            }
        } else {
            // Create new role
            const newRole = {
                id: this.generateId(),
                name,
                description,
                permissions,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            roles.push(newRole);
        }

        this.saveRoles(roles);
        this.loadRoles();
        this.closeRoleModal();

        const message = this.currentRoleId ? 'Role updated successfully' : 'Role created successfully';
        this.showNotification(message, 'success');
    }

    editRole(roleId) {
        this.openRoleModal(roleId);
    }

    confirmDelete(roleId) {
        const role = this.getRoles().find(r => r.id === roleId);
        if (!role) return;

        const usersWithRole = this.getUsersWithRole(roleId);

        if (usersWithRole.length > 0) {
            this.showNotification(`Cannot delete role. ${usersWithRole.length} user(s) are assigned to this role.`, 'error');
            return;
        }

        this.currentRoleId = roleId;
        const modal = document.getElementById('deleteModal');
        modal.classList.add('show');

        document.getElementById('confirmDelete').onclick = () => this.deleteRole();
    }

    closeDeleteModal() {
        const modal = document.getElementById('deleteModal');
        modal.classList.remove('show');
        this.currentRoleId = null;
    }

    deleteRole() {
        const roles = this.getRoles();
        const updatedRoles = roles.filter(role => role.id !== this.currentRoleId);

        this.saveRoles(updatedRoles);
        this.loadRoles();
        this.closeDeleteModal();

        this.showNotification('Role deleted successfully', 'success');
    }

    filterRoles(searchTerm) {
        const roles = this.getRoles();
        const filtered = roles.filter(role =>
            role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            role.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.renderRoles(filtered);
    }

    filterRolesByType(type) {
        const roles = this.getRoles();
        const filtered = type ?
            roles.filter(role => role.name.toLowerCase().includes(type.toLowerCase())) :
            roles;
        this.renderRoles(filtered);
    }

    generateId() {
        return Date.now() + Math.floor(Math.random() * 1000);
    }

    showNotification(message, type = 'info') {
        if (window.licenseManager && window.licenseManager.showNotification) {
            window.licenseManager.showNotification(message, type);
        } else {
            // Fallback notification
            alert(`${type.toUpperCase()}: ${message}`);
        }
    }
}

// Initialize Role Manager
document.addEventListener('DOMContentLoaded', () => {
    window.roleManager = new RoleManager();
});

// Global functions for HTML onclick handlers
function openRoleModal() {
    window.roleManager.openRoleModal();
}

function closeRoleModal() {
    window.roleManager.closeRoleModal();
}

function closeDeleteModal() {
    window.roleManager.closeDeleteModal();
}