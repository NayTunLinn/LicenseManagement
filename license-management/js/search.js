function searchLicenses() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterClass = document.getElementById('filterClass').value;

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const licenses = JSON.parse(localStorage.getItem('licenses')) || [];

    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';

    // Combine user and license data
    const combinedData = licenses.map(license => {
        const user = users.find(u => u.id === license.userId);
        return {
            ...license,
            userName: user ? user.name : 'Unknown',
            userEmail: user ? user.email : 'Unknown'
        };
    });

    // Filter results
    const filteredData = combinedData.filter(item => {
        const matchesSearch = !searchTerm ||
            item.userName.toLowerCase().includes(searchTerm) ||
            item.licenseNumber.toLowerCase().includes(searchTerm);

        const matchesClass = !filterClass || item.licenseClass === filterClass;

        return matchesSearch && matchesClass;
    });

    // Display results
    filteredData.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.userName}</td>
            <td>${item.licenseNumber}</td>
            <td>${item.licenseClass || 'N/A'}</td>
            <td>${item.expiryDate}</td>
        `;
        resultsBody.appendChild(row);
    });
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterClass').value = '';
    document.getElementById('resultsBody').innerHTML = '';
}