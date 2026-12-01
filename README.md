# EcoSphere AI
### AI-Powered Organizational Sustainability Monitoring & Resource Optimization System

EcoSphere AI is a web-based sustainability monitoring platform designed to help organizations track resource consumption, calculate carbon emissions, analyze usage patterns, forecast future emissions, and identify opportunities for resource optimization.

The application provides a centralized dashboard for monitoring electricity, water, and fuel consumption with data-driven sustainability recommendations.

## Key Features

- **Dashboard:** View total electricity, water, and fuel consumption with recent records.
- **Resource Management:** Add, view, and delete monthly resource consumption records.
- **Carbon Footprint Calculator:** Calculate carbon emissions using configurable emission factors.
- **AI-Based Predictions:** Forecast emissions for the next three months using Java-based linear regression.
- **Anomaly Detection:** Identify unusually high resource consumption using historical averages and threshold-based rules.
- **Sustainability Recommendations:** Generate recommendations based on resource consumption trends.
- **Reports:** View consumption records and export reports as CSV files.
- **Organization Settings:** Configure and persist emission factors.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Java 17, Spring Boot |
| Database | MongoDB |
| API | REST APIs |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Build Tool | Maven |
| Development Tools | VS Code, Git, GitHub |

## System Architecture

```text
             React Frontend
              (Vite Server)
                   |
                   | REST API
                   |
             Spring Boot
              Backend
                   |
          Java Service Layer
                   |
                MongoDB
              Database
```

The React frontend communicates with the Spring Boot backend through REST APIs. The backend processes resource consumption data, performs carbon calculations and analytical operations, and stores records and organization settings in MongoDB.

## Application Modules

### 1. Dashboard
Displays resource consumption summaries, total records, and recent activity.

### 2. Resource Management
Allows users to create, view, and delete monthly electricity, water, and fuel consumption records.

### 3. Carbon Footprint Calculator
Calculates emissions using the following formula:

**Carbon Emissions = Resource Consumption × Emission Factor**

Total emissions are calculated as:

```text
Total Carbon Emissions =
(Electricity × Electricity Factor)
+ (Fuel × Fuel Factor)
+ (Water × Water Factor)
```

Emission factors are managed through Organization Settings and retrieved by the backend.

### 4. AI Predictions
Uses historical emissions data and Java-based linear regression to estimate emissions for the next three months.

### 5. Anomaly Detection
Identifies unusually high resource consumption by comparing recent consumption against historical averages using a threshold-based approach.

### 6. Sustainability Recommendations
Analyzes resource consumption trends and generates recommendations for improving electricity, water, fuel, and carbon efficiency.

### 7. Reports
Displays resource consumption records and supports CSV report export.

### 8. Organization Settings
Allows organizations to configure emission factors and save their settings in MongoDB.

## Project Structure

```text
EcoSphere-AI/
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/ecosphere/ai/
│   │       │       ├── controller/
│   │       │       ├── service/
│   │       │       ├── model/
│   │       │       ├── repository/
│   │       │       ├── dto/
│   │       │       └── config/
│   │       └── resources/
│   │           └── application.properties
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── ml-datasets/
├── documentation/
└── README.md
```

## Prerequisites

Install the following before running the application:

- Java JDK 17 or later
- Apache Maven
- Node.js and npm
- MongoDB Community Server
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Brindhaapalanisamy/EcoSphere-AI.git
cd EcoSphere-AI
```

### 2. Configure MongoDB

Start your local MongoDB service.

The backend uses:

```text
mongodb://localhost:27017/ecosphere_db
```

Database and collections are created as data is stored.

### 3. Start the Backend

Open a terminal:

```bash
cd backend
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### 4. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/resources` | Retrieve resource records |
| POST | `/api/resources` | Add a resource record |
| DELETE | `/api/resources/{id}` | Delete a resource record |
| POST | `/api/carbon/calculate` | Calculate carbon emissions |
| POST | `/api/predictions/analyze` | Generate predictions and detect anomalies |
| GET | `/api/settings` | Retrieve organization settings |
| PUT | `/api/settings` | Update organization settings |

## Analytical Methods

EcoSphere AI currently uses the following analytical approaches:

- **Carbon calculation:** Formula-based emission calculation using configurable factors.
- **Forecasting:** Linear regression implemented in Java using historical emissions.
- **Anomaly detection:** Rule-based comparison against historical resource consumption averages.
- **Recommendations:** Threshold-based analysis of resource consumption trends.

The current implementation uses statistical and rule-based analytical methods rather than a separately trained machine learning model.

## Testing and Validation

The following application workflows have been tested:

- Dashboard resource summaries.
- Adding and deleting resource records.
- MongoDB data persistence after refresh.
- Carbon footprint calculations using saved emission factors.
- Three-month emissions forecasting.
- Resource consumption anomaly detection.
- Dynamic sustainability recommendations.
- CSV report export.
- Organization settings persistence.

## Future Enhancements

- Integration with real-time IoT energy and water meters.
- Trained machine learning models for improved forecasting.
- Advanced resource consumption analytics.
- Role-based authentication and authorization.
- Cloud deployment and centralized monitoring.
- PDF report generation.
- Multi-organization support.

## Project Objective

The objective of EcoSphere AI is to make sustainability monitoring more accessible by combining resource management, carbon footprint calculation, statistical forecasting, anomaly detection, and actionable recommendations in one platform.

## Author

**Brindhaa Palanisamy**

GitHub: https://github.com/Brindhaapalanisamy

LinkedIn: https://linkedin.com/in/brindhaapalanisamy

---

*EcoSphere AI – Monitor Resources. Analyze Emissions. Build a Sustainable Future.*