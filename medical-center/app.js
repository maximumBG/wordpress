class MedicalSystem {
    constructor() {
        this.baseUrl = window.location.origin + '/medical-center';
        this.currentUser = null;
        this.demoUsers = {
            'admin': { password: 'admin123', user: { id: 1, username: 'admin', email: 'admin@medicalcenter.com', role: 'admin' }},
            'dr.georgiev': { password: 'doctor123', user: { id: 2, username: 'dr.georgiev', email: 'dr.georgiev@medicalcenter.com', role: 'doctor' }},
            'reception': { password: 'reception123', user: { id: 3, username: 'reception', email: 'reception@medicalcenter.com', role: 'receptionist' }}
        };
        
        // Демо данни за пациенти
        this.patients = [
            { id: 1, firstName: 'Иван', lastName: 'Петров', egn: '8001011234', phone: '0888123456', email: 'ivan.petrov@email.com', bloodType: 'A+', allergies: 'Пеницилин, ядки', address: 'София, ул. Цар Борис III 15' },
            { id: 2, firstName: 'Мария', lastName: 'Иванова', egn: '8502025678', phone: '0887654321', email: 'maria.ivanova@email.com', bloodType: 'O-', allergies: 'Прах', address: 'София, ул. Васил Левски 23' },
            { id: 3, firstName: 'Георги', lastName: 'Димитров', egn: '8703039012', phone: '0888999888', email: 'georgi.dimitrov@email.com', bloodType: 'B+', allergies: '', address: 'Пловдив, ул. Мария Луиза 45' }
        ];
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuth();
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.showSection(section);
            });
        });

        // Patient form
        const patientForm = document.getElementById('patient-form');
        if (patientForm) {
            patientForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addPatient();
            });
        }
    }

    setupDropdownMenu() {
        console.log('Setting up dropdown menu...');
        
        const userInfo = document.querySelector('.user-info');
        const dropdown = document.querySelector('.dropdown-menu');
        const exitBtn = document.querySelector('.dropdown-exit');
        
        if (!userInfo || !dropdown) {
            console.log('Dropdown elements not found');
            return;
        }

        // Клик върху user info
        userInfo.addEventListener('click', (e) => {
            e.stopPropagation();
            console.log('User info clicked');
            dropdown.classList.toggle('show');
        });

        // Exit button
        if (exitBtn) {
            exitBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Exit button clicked');
                this.logout();
            });
        }

        // Затваряне на dropdown при клик извън него
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-dropdown')) {
                dropdown.classList.remove('show');
            }
        });

        // Затваряне при натискане на ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                dropdown.classList.remove('show');
            }
        });
    }

    hideDropdown() {
        const dropdown = document.querySelector('.dropdown-menu');
        if (dropdown) {
            dropdown.classList.remove('show');
        }
    }

    async handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (!username || !password) {
            this.showNotification('Моля, попълнете потребителско име и парола!', 'error');
            return;
        }

        const loginBtn = document.querySelector('#login-form button');
        const originalText = loginBtn.innerHTML;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Вход...';
        loginBtn.disabled = true;

        try {
            let loginSuccessful = false;
            
            try {
                const response = await fetch(`${this.baseUrl}/login.php`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ username, password })
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data.success) {
                        this.currentUser = data.user;
                        localStorage.setItem('currentUser', JSON.stringify(data.user));
                        loginSuccessful = true;
                    }
                }
            } catch (phpError) {
                console.log('PHP login failed, trying demo login...');
                if (this.demoUsers[username] && this.demoUsers[username].password === password) {
                    this.currentUser = this.demoUsers[username].user;
                    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                    loginSuccessful = true;
                }
            }

            if (loginSuccessful) {
                this.showApp();
                this.showNotification('Успешен вход! Добре дошли!', 'success');
            } else {
                this.showNotification('Грешно потребителско име или парола!', 'error');
            }

        } catch (error) {
            console.error('Грешка при вход:', error);
            this.showNotification('Грешка при вход в системата!', 'error');
        } finally {
            loginBtn.innerHTML = originalText;
            loginBtn.disabled = false;
        }
    }

    checkAuth() {
        const user = localStorage.getItem('currentUser');
        if (user) {
            try {
                this.currentUser = JSON.parse(user);
                this.showApp();
            } catch (e) {
                localStorage.removeItem('currentUser');
                this.showLogin();
            }
        } else {
            this.showLogin();
        }
    }

    showLogin() {
        const loginPage = document.getElementById('login-page');
        const appContainer = document.getElementById('app-container');
        
        if (loginPage) loginPage.style.display = 'flex';
        if (appContainer) appContainer.style.display = 'none';
    }

    showApp() {
        const loginPage = document.getElementById('login-page');
        const appContainer = document.getElementById('app-container');
        
        if (loginPage) loginPage.style.display = 'none';
        if (appContainer) appContainer.style.display = 'block';
        
        this.updateUserInfo();
        this.updateUIForRole();
        this.loadDashboard();
        this.renderHeader();
    }

    renderHeader() {
        const header = document.querySelector('.header');
        if (header && this.currentUser) {
            header.innerHTML = `
                <div class="header-left">
                    <h1 id="page-title">Начална страница</h1>
                </div>
                
                <div class="user-menu">
                    <div class="user-dropdown">
                        <div class="user-info" style="cursor: pointer;">
                            <div class="user-details">
                                <div class="user-name" id="user-name">${this.currentUser.username}</div>
                                <div class="user-role" id="user-role">${this.getRoleName(this.currentUser.role)}</div>
                            </div>
                            <div class="user-avatar" id="current-user">
                                ${this.currentUser.username.charAt(0).toUpperCase()}
                            </div>
                        </div>
                        
                        <div class="dropdown-menu">
                            <div class="dropdown-header">
                                <div class="user-avatar" style="width: 40px; height: 40px;">
                                    ${this.currentUser.username.charAt(0).toUpperCase()}
                                </div>
                                <div class="dropdown-user-info">
                                    <div class="user-name" id="dropdown-user-name">${this.currentUser.username}</div>
                                    <div class="user-role" id="dropdown-user-role">${this.getRoleName(this.currentUser.role)}</div>
                                </div>
                            </div>
                            <div class="dropdown-divider"></div>
                            <button class="dropdown-item dropdown-exit" style="color: var(--danger);">
                                <i class="fas fa-sign-out-alt"></i>
                                <span>Изход от системата</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            // Малка забавяне преди да инициализираме dropdown
            setTimeout(() => {
                this.setupDropdownMenu();
            }, 100);
        }
    }

    getRoleName(role) {
        const roleNames = {
            'admin': 'Администратор',
            'doctor': 'Лекар',
            'receptionist': 'Рецепционист'
        };
        return roleNames[role] || role;
    }

    logout() {
        localStorage.removeItem('currentUser');
        this.currentUser = null;
        this.showLogin();
        this.showNotification('Успешно излязохте от системата', 'info');
    }

    updateUserInfo() {
        const userElement = document.getElementById('current-user');
        if (userElement && this.currentUser) {
            userElement.textContent = this.currentUser.username.charAt(0).toUpperCase();
        }
        
        const userNameElement = document.getElementById('user-name');
        const userRoleElement = document.getElementById('user-role');
        
        if (userNameElement && this.currentUser) {
            userNameElement.textContent = this.currentUser.username;
        }
        
        if (userRoleElement && this.currentUser) {
            userRoleElement.textContent = this.getRoleName(this.currentUser.role);
        }
    }

    updateDropdownMenu() {
        const dropdownName = document.getElementById('dropdown-user-name');
        const dropdownRole = document.getElementById('dropdown-user-role');
        
        if (dropdownName && this.currentUser) {
            dropdownName.textContent = this.currentUser.username;
        }
        
        if (dropdownRole && this.currentUser) {
            dropdownRole.textContent = this.getRoleName(this.currentUser.role);
        }
    }

    updateUIForRole() {
        if (!this.currentUser) return;

        const role = this.currentUser.role;
        this.updatePatientsSectionForRole(role);
        this.updateNavigationForRole(role);
    }

    updatePatientsSectionForRole(role) {
        const addPatientBtn = document.querySelector('#patients-section .btn-primary');
        const roleInfoMessage = document.getElementById('role-info-message');
        
        if (role === 'receptionist') {
            if (addPatientBtn) addPatientBtn.style.display = 'none';
            if (roleInfoMessage) roleInfoMessage.style.display = 'block';
        } else {
            if (addPatientBtn) addPatientBtn.style.display = 'inline-flex';
            if (roleInfoMessage) roleInfoMessage.style.display = 'none';
        }
    }

    updateNavigationForRole(role) {
        if (role === 'receptionist') {
            const restrictedSections = ['reports'];
            restrictedSections.forEach(section => {
                const navItem = document.querySelector(`[data-section="${section}"]`);
                if (navItem) navItem.style.display = 'none';
            });
        }
    }

    showSection(sectionName) {
        document.querySelectorAll('.content-section').forEach(section => {
            section.style.display = 'none';
        });
        
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeNav = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeNav) activeNav.classList.add('active');
        
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.style.display = 'block';
            this.updatePageTitle(sectionName);
            this.loadSectionData(sectionName);
        }
    }

    updatePageTitle(sectionName) {
        const titles = {
            'dashboard': 'Начална страница',
            'patients': 'Управление на пациенти',
            'doctors': 'Лекари',
            'examinations': 'Управление на прегледи',
            'schedule': 'График на лекари',
            'medications': 'Медикаменти'
        };
        
        const pageTitle = document.getElementById('page-title');
        if (pageTitle) pageTitle.textContent = titles[sectionName] || 'Медицински Център';
    }

    loadSectionData(sectionName) {
        switch(sectionName) {
            case 'dashboard': this.loadDashboard(); break;
            case 'patients': this.loadPatients(); break;
            case 'doctors': this.loadDoctors(); break;
            case 'examinations': this.loadExaminations(); break;
            case 'medications': this.loadMedications(); break;
            case 'schedule': this.loadSchedule(); break;
        }
    }

    loadDashboard() {
        try {
            const statsData = {
                patients: { count: this.patients.length },
                doctors: { count: 4 },
                examinations: { count: 47 },
                medications: { count: 23 }
            };

            this.updateDashboardStats(statsData);
            this.loadRecentActivity();
            this.renderCharts();
        } catch (error) {
            console.error('Грешка при зареждане на dashboard:', error);
        }
    }

    updateDashboardStats(data) {
        const patientsCount = document.getElementById('patients-count');
        const doctorsCount = document.getElementById('doctors-count');
        const examinationsCount = document.getElementById('examinations-count');
        const medicationsCount = document.getElementById('medications-count');
        
        if (patientsCount) patientsCount.textContent = data.patients.count;
        if (doctorsCount) doctorsCount.textContent = data.doctors.count;
        if (examinationsCount) examinationsCount.textContent = data.examinations.count;
        if (medicationsCount) medicationsCount.textContent = data.medications.count;
    }

    loadRecentActivity() {
        const activities = [
            { patient: 'Иван Петров', doctor: 'Д-р Георгиев', date: '2024-01-15', time: '10:00', status: 'completed' },
            { patient: 'Мария Иванова', doctor: 'Д-р Николова', date: '2024-01-15', time: '11:30', status: 'scheduled' },
            { patient: 'Георги Димитров', doctor: 'Д-р Стоянов', date: '2024-01-14', time: '14:15', status: 'completed' }
        ];

        const container = document.getElementById('recent-activity');
        if (container) {
            container.innerHTML = activities.map(activity => `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="fas fa-stethoscope"></i>
                    </div>
                    <div class="activity-content">
                        <div class="activity-title">${activity.patient}</div>
                        <div class="activity-description">Преглед с ${activity.doctor}</div>
                        <div class="activity-time">${activity.date} в ${activity.time}</div>
                    </div>
                    <div class="activity-status">
                        <span class="badge ${activity.status === 'completed' ? 'badge-success' : 'badge-warning'}">
                            ${activity.status === 'completed' ? 'Завършен' : 'Запланиран'}
                        </span>
                    </div>
                </div>
            `).join('');
        }
    }

    renderCharts() {
        const examData = [
            { month: 'Яну', count: 12 },
            { month: 'Фев', count: 18 },
            { month: 'Мар', count: 15 },
            { month: 'Апр', count: 22 }
        ];

        const specialties = [
            { specialty: 'Кардиология', count: 1 },
            { specialty: 'Педиатрия', count: 1 },
            { specialty: 'Ортопедия', count: 1 },
            { specialty: 'Дерматология', count: 1 }
        ];

        this.renderExaminationsChart(examData);
        this.renderSpecialtiesChart(specialties);
    }

    renderExaminationsChart(data) {
        const container = document.getElementById('examinations-chart');
        if (!container) return;
        
        const maxCount = Math.max(...data.map(d => d.count));
        container.innerHTML = data.map(item => `
            <div class="chart-bar">
                <div class="chart-label">${item.month}</div>
                <div class="chart-bar-track">
                    <div class="chart-bar-fill" style="width: ${(item.count / maxCount) * 100}%">
                        <span class="chart-value">${item.count}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderSpecialtiesChart(data) {
        const container = document.getElementById('specialties-chart');
        if (!container) return;
        
        const maxCount = Math.max(...data.map(d => d.count));
        container.innerHTML = data.map(item => `
            <div class="chart-bar">
                <div class="chart-label">${item.specialty}</div>
                <div class="chart-bar-track">
                    <div class="chart-bar-fill" style="width: ${(item.count / maxCount) * 100}%">
                        <span class="chart-value">${item.count}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadPatients() {
        this.displayPatients(this.patients);
    }

    displayPatients(patients) {
        const tbody = document.getElementById('patients-table-body');
        if (!tbody) return;
        
        if (patients.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="no-data">Няма регистрирани пациенти</td></tr>';
            return;
        }

        const canEdit = this.canEditPatients();
        tbody.innerHTML = patients.map(patient => `
            <tr>
                <td>${patient.id}</td>
                <td>${patient.firstName}</td>
                <td>${patient.lastName}</td>
                <td>${patient.egn}</td>
                <td>${patient.phone}</td>
                <td>${patient.bloodType}</td>
                <td>
                    ${canEdit ? `
                    <button class="btn btn-sm btn-primary" onclick="medicalSystem.editPatient(${patient.id})" title="Редактирай">
                        <i class="fas fa-edit"></i>
                    </button>
                    ` : ''}
                    <button class="btn btn-sm btn-info" onclick="medicalSystem.viewPatient(${patient.id})" title="Преглед">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${canEdit ? `
                    <button class="btn btn-sm btn-danger" onclick="medicalSystem.deletePatient(${patient.id})" title="Изтрий">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    }

    canEditPatients() {
        if (!this.currentUser) return false;
        return this.currentUser.role !== 'receptionist';
    }

    canAddPatients() {
        return this.canEditPatients();
    }

    showPatientModal() {
        if (!this.canAddPatients()) {
            this.showNotification('Нямате права да добавяте пациенти!', 'error');
            return;
        }
        
        document.getElementById('patient-form').reset();
        document.getElementById('patient-modal-title').textContent = 'Добавяне на нов пациент';
        document.getElementById('patient-modal-submit').textContent = 'Добави';
        document.getElementById('patient-modal-submit').onclick = () => this.addPatient();
        
        this.showModal('patient-modal');
    }

    addPatient() {
        if (!this.canAddPatients()) {
            this.showNotification('Нямате права да добавяте пациенти!', 'error');
            return;
        }

        const newPatient = {
            id: this.patients.length > 0 ? Math.max(...this.patients.map(p => p.id)) + 1 : 1,
            firstName: document.getElementById('patient-first-name').value,
            lastName: document.getElementById('patient-last-name').value,
            egn: document.getElementById('patient-egn').value,
            phone: document.getElementById('patient-phone').value,
            email: document.getElementById('patient-email').value,
            bloodType: document.getElementById('patient-blood-type').value,
            allergies: document.getElementById('patient-allergies').value,
            address: document.getElementById('patient-address').value
        };

        if (!newPatient.firstName || !newPatient.lastName || !newPatient.egn) {
            this.showNotification('Моля, попълнете всички задължителни полета!', 'error');
            return;
        }

        if (this.patients.some(p => p.egn === newPatient.egn)) {
            this.showNotification('Пациент с това ЕГН вече съществува!', 'error');
            return;
        }

        this.patients.push(newPatient);
        this.showNotification('Пациентът е добавен успешно!', 'success');
        this.hideModal('patient-modal');
        this.loadPatients();
        this.loadDashboard();
    }

    editPatient(patientId) {
        if (!this.canEditPatients()) {
            this.showNotification('Нямате права да редактирате пациенти!', 'error');
            return;
        }

        const patient = this.patients.find(p => p.id === patientId);
        if (!patient) return;

        document.getElementById('patient-first-name').value = patient.firstName;
        document.getElementById('patient-last-name').value = patient.lastName;
        document.getElementById('patient-egn').value = patient.egn;
        document.getElementById('patient-phone').value = patient.phone;
        document.getElementById('patient-email').value = patient.email;
        document.getElementById('patient-blood-type').value = patient.bloodType;
        document.getElementById('patient-allergies').value = patient.allergies;
        document.getElementById('patient-address').value = patient.address;

        document.getElementById('patient-modal-title').textContent = 'Редактиране на пациент';
        document.getElementById('patient-modal-submit').textContent = 'Запази промените';
        document.getElementById('patient-modal-submit').onclick = () => this.updatePatient(patientId);

        this.showModal('patient-modal');
    }

    updatePatient(patientId) {
        if (!this.canEditPatients()) {
            this.showNotification('Нямате права да редактирате пациенти!', 'error');
            return;
        }

        const patientIndex = this.patients.findIndex(p => p.id === patientId);
        if (patientIndex === -1) return;

        const updatedPatient = {
            ...this.patients[patientIndex],
            firstName: document.getElementById('patient-first-name').value,
            lastName: document.getElementById('patient-last-name').value,
            egn: document.getElementById('patient-egn').value,
            phone: document.getElementById('patient-phone').value,
            email: document.getElementById('patient-email').value,
            bloodType: document.getElementById('patient-blood-type').value,
            allergies: document.getElementById('patient-allergies').value,
            address: document.getElementById('patient-address').value
        };

        if (this.patients.some(p => p.id !== patientId && p.egn === updatedPatient.egn)) {
            this.showNotification('Пациент с това ЕГН вече съществува!', 'error');
            return;
        }

        this.patients[patientIndex] = updatedPatient;
        this.showNotification('Данните на пациента са обновени успешно!', 'success');
        this.hideModal('patient-modal');
        this.loadPatients();
    }

    viewPatient(patientId) {
        const patient = this.patients.find(p => p.id === patientId);
        if (!patient) return;

        const viewModal = document.getElementById('patient-view-modal') || this.createViewModal();
        
        document.getElementById('patient-view-name').textContent = `${patient.firstName} ${patient.lastName}`;
        document.getElementById('patient-view-egn').textContent = patient.egn;
        document.getElementById('patient-view-phone').textContent = patient.phone || 'Не е посочен';
        document.getElementById('patient-view-email').textContent = patient.email || 'Не е посочен';
        document.getElementById('patient-view-blood').textContent = patient.bloodType || 'Не е посочена';
        document.getElementById('patient-view-allergies').textContent = patient.allergies || 'Няма известни алергии';
        document.getElementById('patient-view-address').textContent = patient.address || 'Не е посочен';

        this.showModal('patient-view-modal');
    }

    createViewModal() {
        const modalHTML = `
            <div id="patient-view-modal" class="modal">
                <div class="modal-content" style="max-width: 600px;">
                    <div class="modal-header">
                        <h3>Информация за пациента</h3>
                        <button class="btn btn-outline" onclick="medicalSystem.hideModal('patient-view-modal')">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="patient-info">
                            <div class="info-group">
                                <h4 id="patient-view-name" style="color: var(--primary); margin-bottom: 1rem;"></h4>
                            </div>
                            <div class="info-grid">
                                <div class="info-item">
                                    <label>ЕГН:</label>
                                    <span id="patient-view-egn"></span>
                                </div>
                                <div class="info-item">
                                    <label>Телефон:</label>
                                    <span id="patient-view-phone"></span>
                                </div>
                                <div class="info-item">
                                    <label>Email:</label>
                                    <span id="patient-view-email"></span>
                                </div>
                                <div class="info-item">
                                    <label>Кръвна група:</label>
                                    <span id="patient-view-blood"></span>
                                </div>
                                <div class="info-item full-width">
                                    <label>Алергии:</label>
                                    <span id="patient-view-allergies"></span>
                                </div>
                                <div class="info-item full-width">
                                    <label>Адрес:</label>
                                    <span id="patient-view-address"></span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="medicalSystem.hideModal('patient-view-modal')">Затвори</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        return document.getElementById('patient-view-modal');
    }

    deletePatient(patientId) {
        if (!this.canEditPatients()) {
            this.showNotification('Нямате права да изтривате пациенти!', 'error');
            return;
        }

        const patient = this.patients.find(p => p.id === patientId);
        if (!patient) return;

        if (confirm(`Сигурни ли сте, че искате да изтриете пациента ${patient.firstName} ${patient.lastName}?`)) {
            this.patients = this.patients.filter(p => p.id !== patientId);
            this.showNotification('Пациентът е изтрит успешно!', 'success');
            this.loadPatients();
            this.loadDashboard();
        }
    }

    loadDoctors() {
        const doctors = [
            { id: 1, firstName: 'Александър', lastName: 'Георгиев', specialty: 'Кардиология', room: '101', phone: '0888112233', status: 'active' },
            { id: 2, firstName: 'Елена', lastName: 'Николова', specialty: 'Педиатрия', room: '205', phone: '0888445566', status: 'active' },
            { id: 3, firstName: 'Петър', lastName: 'Стоянов', specialty: 'Ортопедия', room: '304', phone: '0888778899', status: 'active' },
            { id: 4, firstName: 'Светла', lastName: 'Иванова', specialty: 'Дерматология', room: '412', phone: '0888665544', status: 'active' }
        ];

        this.displayDoctors(doctors);
    }

    displayDoctors(doctors) {
        const tbody = document.getElementById('doctors-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = doctors.map(doctor => `
            <tr>
                <td>${doctor.id}</td>
                <td>${doctor.firstName}</td>
                <td>${doctor.lastName}</td>
                <td>${doctor.specialty}</td>
                <td>${doctor.room}</td>
                <td>${doctor.phone}</td>
                <td><span class="badge badge-success">Активен</span></td>
            </tr>
        `).join('');
    }

    loadExaminations() {
        const examinations = [
            { id: 1, patient: 'Иван Петров', doctor: 'Д-р Георгиев', date: '2024-01-15', time: '10:00', diagnosis: 'Хипертония', status: 'completed' },
            { id: 2, patient: 'Мария Иванова', doctor: 'Д-р Николова', date: '2024-01-15', time: '11:30', diagnosis: 'Грип', status: 'scheduled' },
            { id: 3, patient: 'Георги Димитров', doctor: 'Д-р Стоянов', date: '2024-01-14', time: '14:15', diagnosis: 'Контузия на коляно', status: 'completed' }
        ];

        this.displayExaminations(examinations);
    }

    displayExaminations(examinations) {
        const tbody = document.getElementById('examinations-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = examinations.map(exam => `
            <tr>
                <td>${exam.id}</td>
                <td>${exam.patient}</td>
                <td>${exam.doctor}</td>
                <td>${exam.date}</td>
                <td>${exam.time}</td>
                <td>${exam.diagnosis}</td>
                <td><span class="badge ${exam.status === 'completed' ? 'badge-success' : 'badge-warning'}">${exam.status === 'completed' ? 'Завършен' : 'Запланиран'}</span></td>
            </tr>
        `).join('');
    }

    loadMedications() {
        const medications = [
            { id: 1, name: 'Аспирин', manufacturer: 'Bayer', dosage: '100mg', price: '15.50 лв.', stock: 100, prescription: true },
            { id: 2, name: 'Парацетамол', manufacturer: 'Sopharma', dosage: '500mg', price: '8.20 лв.', stock: 200, prescription: false },
            { id: 3, name: 'Амоксицилин', manufacturer: 'Actavis', dosage: '250mg', price: '22.30 лв.', stock: 50, prescription: true }
        ];

        this.displayMedications(medications);
    }

    displayMedications(medications) {
        const tbody = document.getElementById('medications-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = medications.map(med => `
            <tr>
                <td>${med.id}</td>
                <td>${med.name}</td>
                <td>${med.manufacturer}</td>
                <td>${med.dosage}</td>
                <td>${med.price}</td>
                <td>${med.stock}</td>
                <td>${med.prescription ? '<span class="badge badge-warning">Да</span>' : '<span class="badge badge-success">Не</span>'}</td>
            </tr>
        `).join('');
    }

    loadSchedule() {
        const scheduleContent = document.getElementById('schedule-content');
        if (!scheduleContent) return;
        
        scheduleContent.innerHTML = `
            <div class="chart-card">
                <h3>График на лекарите за седмицата</h3>
                <p>Функционалността за график ще бъде добавена в следваща версия.</p>
            </div>
        `;
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.style.display = 'flex';
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.style.display = 'none';
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            border-left: 4px solid ${this.getNotificationColor(type)};
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            min-width: 300px;
            animation: slideInRight 0.3s ease;
        `;

        const icon = this.getNotificationIcon(type);
        notification.innerHTML = `
            <i class="fas fa-${icon}" style="color: ${this.getNotificationColor(type)}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()" style="margin-left: auto; background: none; border: none; cursor: pointer;">
                <i class="fas fa-times"></i>
            </button>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentElement) notification.remove();
        }, 5000);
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

    getNotificationColor(type) {
        const colors = {
            success: '#4cc9f0',
            error: '#f72585',
            warning: '#f8961e',
            info: '#4895ef'
        };
        return colors[type] || '#4895ef';
    }
}

// Инициализация на приложението
const medicalSystem = new MedicalSystem();