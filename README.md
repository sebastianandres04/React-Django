# 🚀 React + Django Full Stack App

Aplicación **Full-Stack** separada en dos entornos:  
- 🧩 **Frontend** con React y Vite  
- ⚙️ **Backend** con Django REST Framework  

---

## 🖥️ Frontend (React)

- **Framework:** React `19.1.1`  
- **Enrutamiento:** React Router DOM  
- **Bundler:** Vite  
- **Gestión de estado y efectos:** Hooks (`useState`, `useEffect`, `useContext`)  
- **Peticiones HTTP:** Axios  

📍 **Puerto:** `5173`

---

## 🛠️ Backend (Django)

- **Framework:** Django (Python)  
- **API:** Django REST Framework  
- **Comunicación:** API REST consumida por el frontend con Axios  
- **Autenticación:** Basada en sesión  

📍 **Puerto:** `8000`

---

## 🧱 Arquitectura General

```text
Frontend (React + Vite)  <——>  Backend (Django REST API)
          puerto 5173             puerto 8000
