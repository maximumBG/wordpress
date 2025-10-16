// Главни функции за управление на приложението
class MedicalSystem {
    constructor() {
        this.baseUrl = window.location.origin + '/medical-center';
        this.init();
    }

    init() {
        this.loadDashboardStats();
        this.setupEventListeners();
        this.showSection('dashboard');
    }

    setupEventListeners() {
        // Форма за пациенти
        document.getElementById('add-patient-form').addEventListener('submit', (e) => {
           