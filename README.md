# MediCarePlus - Project Documentation

## 🚀 How to Run

### 1. Backend (Spring Boot)
- Open the project in your IDE (IntelliJ/Eclipse).
- Ensure **MySQL** is running.
- Update `src/main/resources/application.properties` with your MySQL username/password if needed.
- Run `MedicarePlusApplication.java`.
- The backend will start on `http://localhost:8080`.

### 2. Frontend (React + Vite)
- Open a terminal in `frontend/`.
- Run:
  ```bash
  npm install
  npm run dev
  ```
- access the frontend at `http://localhost:5173`.

---

## 🔑 Login Credentials

The system comes with pre-configured users (created on first run).

### 1. Admin
- **Email**: `admin@medicare.com`
- **Password**: `admin123`
- **Dashboard**: System stats, Manage Doctors/Patients.

### 2. Doctor
- **Email**: `doctor@medicare.com`
- **Password**: `doctor123`
- **Dashboard**: View Appointments, Write Prescriptions.

### 3. Patient
- **Email**: `patient@medicare.com`
- **Password**: `patient123`
- **Dashboard**: Book Appointments, View History.
