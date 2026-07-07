# Financial Risk Dashboard (RiskVisor)

RiskVisor is a premium, modern web application designed for monitoring and analyzing financial risk in real-time. Built with a sleek dark-mode aesthetic and glassmorphism UI elements, it provides a high-level overview of portfolio exposure, Value at Risk (VaR), and historical volatility.

## Dashboard Preview

![Dashboard Mockup](dashboard_mockup.png)

## Architecture & Visual Workflow

The application is built using a lightweight stack, focusing on performance and visual excellence.

```mermaid
graph TD
    A[User Interface] -->|Views| B(Dashboard Main Content)
    A -->|Navigates| C(Sidebar)
    B --> D[KPI Grid]
    B --> E[Risk Chart Area]
    B --> F[Top Risk Factors List]
    
    E -->|Renders via Chart.js| G[(Mock Data API)]
    F -->|Populates from| G
    D -->|Populates from| G
    
    style A fill:#3B82F6,stroke:#1E3A8A,color:#fff
    style G fill:#10B981,stroke:#047857,color:#fff
```

### Data Flow

```mermaid
sequenceDiagram
    participant UI as Browser (app.js)
    participant Data as data.json
    participant Chart as Chart.js

    UI->>Data: Fetch risk metrics on load
    Data-->>UI: Return JSON (VaR, Exposure, Beta)
    UI->>UI: Update KPI Cards
    UI->>Chart: Pass Historical Volatility & VaR
    Chart-->>UI: Render Interactive Dual-Axis Chart
    UI->>UI: Map Sector Risks to Icons
    UI->>UI: Render Top Risk Factors List
```

## Features
- **Real-Time KPIs:** Monitor Total Value at Risk (1D, 95%), Total Exposure, and Portfolio Beta.
- **Interactive Visualizations:** Dual-axis line chart comparing historical volatility against VaR over time.
- **Risk Factor Breakdown:** A detailed list of top risk contributors categorized by sector and impact level.
- **Premium Design System:** Dark mode, glassmorphism containers, smooth micro-animations, and curated color palettes.

## Technologies Used
- HTML5
- CSS3 (Vanilla, Custom Properties)
- JavaScript (Vanilla ES6+)
- Chart.js (Data Visualization)
- Phosphor Icons (Iconography)

## Getting Started

To view the application locally:
1. Clone the repository.
2. Open the project folder.
3. Start a local server (e.g., using Python: `python -m http.server`, or Node: `npx http-server`).
4. Navigate to `http://localhost:8000` (or the port specified by your local server) in your browser.

*(Note: Running a local server is recommended to bypass CORS restrictions when fetching the `data.json` file.)*
