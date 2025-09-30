
document.addEventListener('DOMContentLoaded', () => {
    // Mock data for roles
    const roles = [
        { id: 1, name: 'Administrator' },
        { id: 2, name: 'Operator' },
        { id: 3, name: 'Viewer' }
    ];

    const userRoleSelect = document.getElementById('userRole');
    if (userRoleSelect) {
        roles.forEach(role => {
            const option = document.createElement('option');
            option.value = role.id;
            option.textContent = role.name;
            userRoleSelect.appendChild(option);
        });
    }

    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
    renderUsers();
});

function openUserModal() {
    const userModal = document.getElementById('userModal');
    if (userModal) {
        userModal.style.display = 'flex';
    }
}

function closeUserModal() {
    const userModal = document.getElementById('userModal');
    if (userModal) {
        userModal.style.display = 'none';
    }
}

const userForm = document.getElementById('userForm');
if (userForm) {
    userForm.addEventListener('submit', function(event) {
        event.preventDefault();
        const users = JSON.parse(localStorage.getItem('users'));
        const newUser = {
            id: Date.now(),
            name: document.getElementById('userName').value,
            email: document.getElementById('userEmail').value,
            phone: document.getElementById('userPhone').value,
            license: {
                number: document.getElementById('licenseNumber').value,
                expiry: document.getElementById('expiryDate').value
            },
            role: document.getElementById('userRole').selectedOptions[0].text,
            status: 'active' // or calculate based on expiry
        };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        renderUsers();
        closeUserModal();
        this.reset();
    });
}

function renderUsers() {
    const users = JSON.parse(localStorage.getItem('users'));
    const tableBody = document.getElementById('usersTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    const totalUsersCount = document.getElementById('totalUsersCount');
    const activeLicensesCount = document.getElementById('activeLicensesCount');

    if(totalUsersCount) totalUsersCount.textContent = users.length;
    if(activeLicensesCount) activeLicensesCount.textContent = users.filter(u => u.status === 'active').length;


    if (users.length === 0) {
        // You can add an empty state message here if you want
        return;
    }

    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.name}</td>
            <td>${user.email}<br>${user.phone}</td>
            <td>${user.license.number}</td>
            <td>${user.license.expiry}</td>
            <td><span class="status-badge status-${user.status}">${user.status}</span></td>
            <td class="text-center">
                <button class="btn btn-sm btn-primary">Edit</button>
                <button class="btn btn-sm btn-danger">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}
