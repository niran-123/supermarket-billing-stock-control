# 🛒 SmartMart – Cloud-Based Supermarket Billing & Stock Control System

---

## 📌 Project Overview

**SmartMart** is a cloud-based web application designed to automate supermarket operations such as billing, inventory management, customer tracking, and analytics. The system is built using modern web technologies and deployed on Microsoft Azure App Service for scalability and accessibility.

It replaces traditional manual billing systems with a faster, error-free, and user-friendly solution.

---

## 🚀 Features

### 🔹 Dashboard

* Displays real-time KPIs (Revenue, Bills, Customers)
* Weekly sales visualization using charts
* Low stock alerts
* Recent transactions overview

### 🔹 Billing System

* Add products via search or quick selection
* Automatic GST calculation (CGST 9% + SGST 9%)
* Supports multiple payment modes (Cash, UPI, Card)
* Generates printable invoices

### 🔹 Stock Control

* Real-time inventory tracking
* Stock status indicators (In Stock / Low / Out of Stock)
* Restock functionality
* Search and filter options

### 🔹 Customer Management

* Store customer details
* Track purchase history
* Loyalty points system

### 🔹 Reports & Analytics

* Revenue trends
* Sales reports
* Customer insights

---

## 🏗️ Project Structure

```
smartmart-cloud-billing/
│
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── data.js
│       └── app.js
│
├── backend/
│   └── server.js
│
├── package.json
├── web.config
├── .gitignore
└── README.md
```

---

## 🛠️ Technologies Used

### Frontend

* HTML5
* CSS3 (Dark Theme UI)
* JavaScript (ES6)
* Chart.js

### Backend

* Node.js
* Express.js
* body-parser
* cors

### Cloud

* Microsoft Azure App Service

---

## ⚙️ Installation & Setup (Local)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd smartmart-cloud-billing
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the application

```bash
npm start
```

### 4. Open in browser

```
http://localhost:3000
```

---

## ☁️ Deployment (Azure)

1. Create an Azure App Service (Node.js, Windows)
2. Upload project using ZIP Deploy
3. Set startup command:

   ```
   node backend/server.js
   ```
4. Open:

   ```
   https://<your-app-name>.azurewebsites.net
   ```

---

## 🔄 How It Works

```
User → Frontend (Browser)
      → Backend (Node.js API)
      → Data Processing
      → Response → UI Update
```

---

## 📊 Example Workflow

**Billing Process:**

1. User selects product
2. Product is added to the bill
3. GST is calculated automatically
4. Total amount is displayed
5. Bill is generated and printed

---

## ⚠️ Limitations

* Uses in-memory data (no database persistence)
* No authentication system
* Single-user environment

---

## 🔮 Future Enhancements

* Integrate Azure Cosmos DB / SQL Database
* Add authentication (Azure AD)
* Multi-store management
* Mobile application (Android/iOS)
* AI-based analytics and forecasting

---

## 👨‍💻 Team

**Project Name:** SmartMart
**Developed by:** SmartMart Team

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 🙌 Acknowledgements

* Microsoft Azure
* Node.js & Express community
* Open-source libraries used

---

## ⭐ Final Note

SmartMart demonstrates how cloud computing and modern web technologies can transform traditional supermarket operations into an efficient, scalable, and intelligent system.
