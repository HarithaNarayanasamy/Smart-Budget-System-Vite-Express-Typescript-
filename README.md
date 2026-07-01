# Smart Budget System for Indian Households

A production-ready, highly polished, and responsive Smart Budget System web application tailored for Indian family budgets, featuring **ASP.NET Core 8 Web API**, **Angular (latest)**, and **Azure Cloud SQL** integrations.

---

## 🚀 Key Highlights & Architectural Layout

### 💼 Backend: ASP.NET Core 8 Web API
- **Clean Architecture Principles**: Structuring separation of concerns between Core, Application, Infrastructure, and Presentation layers.
- **Repository Pattern & Dependency Injection**: Maximizing testability and decoupling database access logic.
- **SQL Server Integration**: Interacting with database structures using Entity Framework Core Code-First migrations.
- **JWT Bearer Authentication**: Securing endpoints with JSON Web Tokens (validated via customized middlewares).
- **Swagger Documentation**: Live, fully-configured API playgrounds integrated with Bearer Authentication schemas.

### 🎨 Frontend: Angular (latest)
- **Responsive Angular Material UI**: Minimalist, clean, and safe spacing suitable for all mobile, tablet, and desktop devices.
- **Indian Rupee (₹) Precision Formatting**: Seamlessly displaying currency fields under standard Lakh/Crore systems.
- **Dynamic Chartings**: Category share pie charts and savings lines comparing comparative performance.
- **Today's Remaining Spending Limit Card**: Real-time daily budget limit calculations suggesting spending limits and alerting immediately upon exceeding.

---

## 📂 Source Code Repository Structure
```text
SmartBudgetSystem/
├── SmartBudget.Core/                      # Domain Entities & Abstractions
│   ├── Entities/
│   │   ├── User.cs
│   │   ├── MonthlyBudget.cs
│   │   ├── BudgetCategory.cs
│   │   └── Expense.cs
│   └── Repositories/
│       └── IBudgetRepository.cs
│
├── SmartBudget.Infrastructure/            # Entity Framework DbContext & Implementations
│   ├── Data/
│   │   └── AppDbContext.cs
│   └── Repositories/
│       └── BudgetRepository.cs
│
├── SmartBudget.WebApi/                    # REST Controllers & Configuration
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   └── BudgetController.cs
│   ├── Program.cs
│   └── appsettings.json
│
├── Angular/                               # Responsive Material UI Frontend
│   ├── src/app/
│   │   ├── components/
│   │   │   ├── budget-setup/
│   │   │   ├── daily-expense/
│   │   │   └── dashboard/
│   │   └── services/
│   │       └── budget.service.ts
│   └── angular.json
│
├── Database_Seeding.sql                   # Raw SQL scripts to migrate & seed SQL Server
└── AzureDeploymentGuide.md                # Deployment blueprint to Azure App Service
```

---

## ⚙️ Quick Start Guide

### 1. Database Setup (SQL Server)
1. Open SQL Server Management Studio (SSMS) or Azure Data Studio.
2. Execute the included `Database_Seeding.sql` script to create your databases, tables, and seed the default user.

### 2. Running the C# Backend
1. Navigate to the backend folder:
   ```bash
   cd SmartBudget.WebApi
   ```
2. Update the ConnectionString in `appsettings.json` to point to your SQL Server instance.
3. Build and launch the server:
   ```bash
   dotnet restore
   dotnet run
   ```
4. Access Swagger documentation at `http://localhost:5242/swagger` to inspect endpoints.

### 3. Running the Angular Frontend
1. Navigate to the frontend folder:
   ```bash
   cd Angular
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   ng serve --open
   ```
4. Open `http://localhost:4200` to interact with the application.

---

## ☁️ Azure Cloud Deployment Checklist
1. Deploy **Azure SQL Database** and allow "Azure services to access this server" under firewalls.
2. Publish **ASP.NET Core 8 Web API** to an Azure App Service and configure `ConnectionStrings__DefaultConnection` inside its Configuration tab.
3. Build the Angular app via `ng build --configuration production`, configure `src/environments/environment.prod.ts` with your live API URL, add a `web.config` rewrite rule, and deploy to your Angular Azure App Service.
