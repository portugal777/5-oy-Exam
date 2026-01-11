const API_URL = ''; // Relative path to current origin
let currentUser = null;

// Navigation
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        if (e.target.id === 'logoutBtn') return;

        const section = e.target.dataset.section;

        // Update active nav button
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        // Update active section
        document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
        document.getElementById(section).classList.add('active');

        // Update page title
        document.getElementById('pageTitle').textContent = section.charAt(0).toUpperCase() + section.slice(1);

        // Load section data
        loadSectionData(section);
    });
});

// Close modals
document.querySelectorAll('.close').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const modalId = e.target.dataset.modal;
        closeModal(modalId);
    });
});

// Close modal on outside click
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}

// Logout
document.getElementById('logoutBtn').addEventListener('click', logout);

// Category form
document.getElementById('addCategoryBtn').addEventListener('click', () => {
    document.getElementById('categoryModalTitle').textContent = 'Add Category';
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryId').value = '';
    openModal('categoryModal');
});

document.getElementById('categoryForm').addEventListener('submit', handleCategorySubmit);

// Car form
document.getElementById('addCarBtn').addEventListener('click', () => {
    document.getElementById('carModalTitle').textContent = 'Add Car';
    document.getElementById('carForm').reset();
    document.getElementById('carId').value = '';
    openModal('carModal');
});

document.getElementById('carForm').addEventListener('submit', handleCarSubmit);

// Password form
document.getElementById('changePasswordBtn').addEventListener('click', () => {
    document.getElementById('passwordForm').reset();
    openModal('passwordModal');
});

document.getElementById('passwordForm').addEventListener('submit', handlePasswordChange);

// Filters
document.getElementById('categoryFilter').addEventListener('change', loadCars);
document.getElementById('fuelTypeFilter').addEventListener('change', loadCars);

// Helper functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function showMessage(message, type = 'success') {
    alert(message);
}

// API calls
async function apiCall(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${endpoint}`, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
}

// Load functions
async function loadProfile() {
    try {
        const data = await apiCall('/get-profile');
        currentUser = data;

        document.getElementById('userEmail').textContent = data.email;
        document.getElementById('userRole').textContent = data.role;

        document.getElementById('profileUsername').textContent = data.username;
        document.getElementById('profileEmail').textContent = data.email;
        document.getElementById('profileRole').textContent = data.role;
        document.getElementById('profileBirthYear').textContent = data.birth_year;
        document.getElementById('dashboardRole').textContent = data.role;
    } catch (error) {
        console.error('Error loading profile:', error);
        showMessage(error.message, 'error');
    }
}

async function loadDashboard() {
    try {
        const [usersData, categoriesData, carsData] = await Promise.all([
            apiCall('/get_all_user').catch(() => ({ length: 0 })),
            apiCall('/categories').catch(() => ({ count: 0 })),
            apiCall('/cars').catch(() => ({ count: 0 }))
        ]);

        document.getElementById('totalUsers').textContent = Array.isArray(usersData) ? usersData.length : 0;
        document.getElementById('totalCategories').textContent = categoriesData.count || 0;
        document.getElementById('totalCars').textContent = carsData.count || 0;
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

async function loadUsers() {
    try {
        const users = await apiCall('/get_all_user');
        const tbody = document.getElementById('usersTableBody');

        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No users found</td></tr>';
            return;
        }

        tbody.innerHTML = users.map(user => `
            <tr>
                <td>${user.username}</td>
                <td>${user.email}</td>
                <td><span class="role-badge">${user.role}</span></td>
                <td>${user.birth_year}</td>
                <td>
                    <span class="status-badge ${user.isVerified ? 'status-verified' : 'status-pending'}">
                        ${user.isVerified ? 'Verified' : 'Pending'}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        ${currentUser?.role === 'superadmin' && user.role !== 'superadmin' ? `
                            ${user.role === 'user' ?
                                `<button class="btn btn-success" onclick="upgradeUser('${user._id}')">Upgrade</button>` :
                                `<button class="btn btn-warning" onclick="downgradeUser('${user._id}')">Downgrade</button>`
                            }
                        ` : '-'}
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading users:', error);
        showMessage(error.message, 'error');
    }
}

async function loadCategories() {
    try {
        const data = await apiCall('/categories');
        const tbody = document.getElementById('categoriesTableBody');

        if (data.categories.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5">No categories found</td></tr>';
            return;
        }

        tbody.innerHTML = data.categories.map(cat => `
            <tr>
                <td>${cat.name}</td>
                <td>${cat.description || '-'}</td>
                <td>${cat.created_by?.username || 'Unknown'}</td>
                <td>${new Date(cat.createdAt).toLocaleDateString()}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-warning" onclick='editCategory(${JSON.stringify(cat)})'>Edit</button>
                        <button class="btn btn-danger" onclick="deleteCategory('${cat._id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Update category filters
        updateCategoryFilters(data.categories);
    } catch (error) {
        console.error('Error loading categories:', error);
        showMessage(error.message, 'error');
    }
}

async function loadCars() {
    try {
        const categoryFilter = document.getElementById('categoryFilter').value;
        const fuelTypeFilter = document.getElementById('fuelTypeFilter').value;

        let url = '/cars?';
        if (categoryFilter) url += `category_id=${categoryFilter}&`;
        if (fuelTypeFilter) url += `fuel_type=${fuelTypeFilter}&`;

        const data = await apiCall(url);
        const grid = document.getElementById('carsGrid');

        if (data.cars.length === 0) {
            grid.innerHTML = '<p>No cars found</p>';
            return;
        }

        grid.innerHTML = data.cars.map(car => `
            <div class="car-card">
                <img src="${car.image_url || 'https://via.placeholder.com/300x200'}" alt="${car.name}" class="car-image">
                <div class="car-info">
                    <h3 class="car-name">${car.name}</h3>
                    <div class="car-details">
                        <p>${car.brand} ${car.model} (${car.year})</p>
                        <p>${car.color} • ${car.fuel_type} • ${car.transmission}</p>
                        <p>Mileage: ${car.mileage} km</p>
                    </div>
                    <div class="car-price">$${car.price.toLocaleString()}</div>
                    <div class="car-actions">
                        <button class="btn btn-warning" onclick='editCar(${JSON.stringify(car)})'>Edit</button>
                        <button class="btn btn-danger" onclick="deleteCar('${car._id}')">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading cars:', error);
        showMessage(error.message, 'error');
    }
}

function updateCategoryFilters(categories) {
    const categoryFilter = document.getElementById('categoryFilter');
    const carCategoryId = document.getElementById('carCategoryId');

    const options = categories.map(cat =>
        `<option value="${cat._id}">${cat.name}</option>`
    ).join('');

    categoryFilter.innerHTML = '<option value="">All Categories</option>' + options;
    carCategoryId.innerHTML = '<option value="">Select Category</option>' + options;
}

// Action handlers
async function upgradeUser(userId) {
    if (!confirm('Are you sure you want to upgrade this user to admin?')) return;

    try {
        await apiCall('/role_upgrade', 'PUT', { id: userId });
        showMessage('User upgraded successfully');
        loadUsers();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

async function downgradeUser(userId) {
    if (!confirm('Are you sure you want to downgrade this user?')) return;

    try {
        await apiCall('/role_downgrade', 'PUT', { id: userId });
        showMessage('User downgraded successfully');
        loadUsers();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

async function handleCategorySubmit(e) {
    e.preventDefault();

    const categoryId = document.getElementById('categoryId').value;
    const name = document.getElementById('categoryName').value;
    const description = document.getElementById('categoryDescription').value;

    try {
        if (categoryId) {
            await apiCall(`/categories/${categoryId}`, 'PUT', { name, description });
            showMessage('Category updated successfully');
        } else {
            await apiCall('/categories', 'POST', { name, description });
            showMessage('Category created successfully');
        }

        closeModal('categoryModal');
        loadCategories();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

function editCategory(category) {
    document.getElementById('categoryModalTitle').textContent = 'Edit Category';
    document.getElementById('categoryId').value = category._id;
    document.getElementById('categoryName').value = category.name;
    document.getElementById('categoryDescription').value = category.description || '';
    openModal('categoryModal');
}

async function deleteCategory(categoryId) {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
        await apiCall(`/categories/${categoryId}`, 'DELETE');
        showMessage('Category deleted successfully');
        loadCategories();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

async function handleCarSubmit(e) {
    e.preventDefault();

    const carId = document.getElementById('carId').value;
    const carData = {
        name: document.getElementById('carName').value,
        brand: document.getElementById('carBrand').value,
        model: document.getElementById('carModel').value,
        year: parseInt(document.getElementById('carYear').value),
        price: parseFloat(document.getElementById('carPrice').value),
        color: document.getElementById('carColor').value,
        mileage: parseInt(document.getElementById('carMileage').value),
        fuel_type: document.getElementById('carFuelType').value,
        transmission: document.getElementById('carTransmission').value,
        engine: document.getElementById('carEngine').value,
        category_id: document.getElementById('carCategoryId').value,
        image_url: document.getElementById('carImageUrl').value,
        description: document.getElementById('carDescription').value,
    };

    try {
        if (carId) {
            await apiCall(`/cars/${carId}`, 'PUT', carData);
            showMessage('Car updated successfully');
        } else {
            await apiCall('/cars', 'POST', carData);
            showMessage('Car created successfully');
        }

        closeModal('carModal');
        loadCars();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

function editCar(car) {
    document.getElementById('carModalTitle').textContent = 'Edit Car';
    document.getElementById('carId').value = car._id;
    document.getElementById('carName').value = car.name;
    document.getElementById('carBrand').value = car.brand;
    document.getElementById('carModel').value = car.model;
    document.getElementById('carYear').value = car.year;
    document.getElementById('carPrice').value = car.price;
    document.getElementById('carColor').value = car.color;
    document.getElementById('carMileage').value = car.mileage;
    document.getElementById('carFuelType').value = car.fuel_type;
    document.getElementById('carTransmission').value = car.transmission;
    document.getElementById('carEngine').value = car.engine;
    document.getElementById('carCategoryId').value = car.category_id._id || car.category_id;
    document.getElementById('carImageUrl').value = car.image_url || '';
    document.getElementById('carDescription').value = car.description || '';
    openModal('carModal');
}

async function deleteCar(carId) {
    if (!confirm('Are you sure you want to delete this car?')) return;

    try {
        await apiCall(`/cars/${carId}`, 'DELETE');
        showMessage('Car deleted successfully');
        loadCars();
        loadDashboard();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

async function handlePasswordChange(e) {
    e.preventDefault();

    const oldPassword = document.getElementById('oldPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (newPassword !== confirmPassword) {
        showMessage('New passwords do not match', 'error');
        return;
    }

    try {
        await apiCall('/change-password', 'PUT', {
            old_password: oldPassword,
            new_password: newPassword,
        });
        showMessage('Password changed successfully');
        closeModal('passwordModal');
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

async function logout() {
    if (!confirm('Are you sure you want to logout?')) return;

    try {
        await apiCall('/logout', 'POST');
        window.location.href = '/login.html';
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

function loadSectionData(section) {
    switch(section) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'users':
            loadUsers();
            break;
        case 'categories':
            loadCategories();
            break;
        case 'cars':
            loadCars();
            break;
        case 'profile':
            loadProfile();
            break;
    }
}

// Initialize
async function init() {
    try {
        await loadProfile();
        await loadDashboard();
    } catch (error) {
        console.error('Initialization error:', error);
        showMessage('Please login to continue', 'error');
        setTimeout(() => {
            window.location.href = '/login.html';
        }, 2000);
    }
}

init();
