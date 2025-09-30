// Initialize data storage
function initializeStorage() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
    if (!localStorage.getItem('licenses')) {
        localStorage.setItem('licenses', JSON.stringify([]));
    }
}

// Add user
document.getElementById('userForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const user = {
        id: Date.now(), // Simple ID generation
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        phone: document.getElementById('userPhone').value
    };

    let users = JSON.parse(localStorage.getItem('users'));
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));

    alert('User added successfully!');
    this.reset();
});

// Add license
document.getElementById('licenseForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const license = {
        id: Date.now(),
        userId: parseInt(document.getElementById('userId').value),
        licenseNumber: document.getElementById('licenseNumber').value,
        expiryDate: document.getElementById('expiryDate').value,
        issueDate: new Date().toISOString().split('T')[0]
    };

    let licenses = JSON.parse(localStorage.getItem('licenses'));
    licenses.push(license);
    localStorage.setItem('licenses', JSON.stringify(licenses));

    alert('License added successfully!');
    this.reset();
});

// Initialize on page load
initializeStorage();