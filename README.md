# GS School ERP – School Management System

A modern School ERP (Enterprise Resource Planning) system designed to simplify and manage daily school operations through a centralized platform.

## 🚀 Project Overview

GS School ERP is a full-stack school management application built using React, Django REST Framework, and MySQL.

The system aims to make school administration easier, improve data management, and streamline academic and administrative activities.

## ✨ Key Features

- Student Management
- Student Promotion Management
- Student Documents Management
- Staff Department Management
- Staff Leave Management
- User Management
- REST API Integration
- Responsive React Frontend
- Django Backend

*Features may be expanded as development continues.*

## 🛠️ Technology Stack

### Frontend
- React.js
- JavaScript
- Vite
- React Router
- Axios
- Bootstrap
- Bootstrap Icons
- Recharts

### Backend
- Python
- Django
- Django REST Framework
- JWT Authentication

### Database
- MySQL

### Development Tools
- Visual Studio Code
- Git & GitHub
- Postman

## 📁 Project Structure

```text
GS-SCHOOL-ERP/
│
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── users/
│   └── student_promotions/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/gauravkm00/GS-SCHOOL-ERP.git
```

```bash
cd GS-SCHOOL-ERP
```

### 2. Backend Setup

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your database and environment variables before running migrations.

Run migrations:

```bash
python manage.py migrate
```

Start Django server:

```bash
python manage.py runserver
```

Backend URL:

```text
http://127.0.0.1:8000/
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173/
```

## 🗄️ Database Configuration

The project is designed to use MySQL.

Create a database in MySQL and configure the database credentials in your backend environment settings.

Do not upload database passwords, secret keys, or other sensitive credentials to GitHub.

## 🔐 Security

- Keep secret keys and passwords in environment variables.
- Never commit `.env` files.
- Use secure authentication practices.
- Restrict access to sensitive student and staff information.

## 🔮 Future Improvements

- Attendance Management
- Fees Management
- Examination Management
- Reports and Analytics
- Parent Portal
- Notifications
- Role-Based Access Control

## 👨‍💻 Developer

**Gaurav Kumar**

- GitHub: https://github.com/gauravkm00
- Project: https://github.com/gauravkm00/GS-SCHOOL-ERP

## 📄 License

This project is currently available for educational and development purposes. Please contact the author for permission before redistribution or commercial use.

---

⭐ If you find this project interesting, feel free to explore the repository!
