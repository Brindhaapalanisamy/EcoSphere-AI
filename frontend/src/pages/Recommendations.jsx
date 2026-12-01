
import { useEffect, useState } from "react";

function getMonthTimestamp(month) {
  const value = String(month || "").trim();

  // Handles YYYY-MM and YYYY-M
  const numericMatch = value.match(/^(\d{4})-(\d{1,2})$/);

  if (numericMatch) {
    const year = Number(numericMatch[1]);
    const monthIndex = Number(numericMatch[2]) - 1;

    if (monthIndex >= 0 && monthIndex <= 11) {
      return new Date(year, monthIndex, 1).getTime();
    }
  }

  // Handles Dec-26, December 2026, November 2026, etc.
  const namedMatch = value.match(/^([a-zA-Z]{3,9})[-\s]+(\d{2,4})$/);

  if (namedMatch) {
    const months = [
      "jan", "feb", "mar", "apr", "may", "jun",
      "jul", "aug", "sep", "oct", "nov", "dec"
    ];

    const monthIndex = months.indexOf(
      namedMatch[1].substring(0, 3).toLowerCase()
    );

    let year = Number(namedMatch[2]);

    if (year < 100) {
      year += 2000;
    }

    if (monthIndex !== -1) {
      return new Date(year, monthIndex, 1).getTime();
    }
  }

  return 0;
}

export default function Recommendations({ records = [] }) {
  const [emissionFactors, setEmissionFactors] = useState(null);
  const [settingsError, setSettingsError] = useState("");

  useEffect(() => {
    async function loadFactors() {
      try {
        const response = await fetch(
          "http://localhost:8080/api/settings"
        );

        if (!response.ok) {
          throw new Error("Unable to load organization settings.");
        }

        const data = await response.json();

        setEmissionFactors({
          electricity: Number(data.electricityFactor),
          fuel: Number(data.fuelFactor),
          water: Number(data.waterFactor)
        });
      } catch (error) {
        setSettingsError(error.message);
      }
    }

    loadFactors();
  }, []);

  if (records.length === 0) {
    return (
      <div>
        <p className="eyebrow">SUSTAINABILITY ACTIONS</p>
        <h1>Recommendations</h1>
        <p className="subtitle">
          Data-driven suggestions to improve resource efficiency.
        </p>

        <div className="panel">
          <h3>No resource data available</h3>
          <p>Add monthly records to receive recommendations.</p>
        </div>
      </div>
    );
  }

  if (settingsError) {
    return (
      <div className="panel">
        <h3>Settings Error</h3>
        <p>{settingsError}</p>
        <p>Check whether the backend is running on port 8080.</p>
      </div>
    );
  }

  if (!emissionFactors) {
    return (
      <div className="panel">
        <p>Loading organization emission factors...</p>
      </div>
    );
  }

  // Sort records chronologically without modifying the original array.
  const sortedRecords = [...records].sort(
    (a, b) => getMonthTimestamp(a.month) - getMonthTimestamp(b.month)
  );

  const latest = sortedRecords[sortedRecords.length - 1];
  const previousRecords = sortedRecords.slice(0, -1);

  const resources = [
    {
      key: "electricity",
      title: "Electricity Optimization",
      unit: "kWh",
      increaseAction:
        "Reduce unnecessary lighting, switch off idle equipment, shift high-energy operations away from peak hours, and consider energy-efficient machinery.",
      normalAction:
        "Maintain your current electricity usage. Monitor equipment efficiency and continue switching off unused devices.",
      decreaseAction:
        "Good progress! Maintain energy-saving practices and monitor whether the reduction continues in upcoming months."
    },
    {
      key: "water",
      title: "Water Conservation",
      unit: "litres",
      increaseAction:
        "Inspect pipelines for leaks, check water-intensive processes, repair faulty taps, and introduce water-saving equipment.",
      normalAction:
        "Continue monitoring water usage and maintain regular pipeline and equipment inspections.",
      decreaseAction:
        "Water consumption has improved. Maintain conservation practices and monitor monthly usage."
    },
    {
      key: "fuel",
      title: "Fuel Optimization",
      unit: "litres",
      increaseAction:
        "Optimize transportation routes, avoid unnecessary trips, check vehicle efficiency, and schedule regular equipment maintenance.",
      normalAction:
        "Maintain current fuel efficiency through regular maintenance and route planning.",
      decreaseAction:
        "Fuel consumption has reduced. Continue efficient route planning and monitor future usage."
    }
  ];

  const average = (key) => {
    if (previousRecords.length === 0) {
      return Number(latest[key] || 0);
    }

    return (
      previousRecords.reduce(
        (sum, record) => sum + Number(record[key] || 0),
        0
      ) / previousRecords.length
    );
  };

  function analyzeResource(resource) {
    const actual = Number(latest[resource.key] || 0);
    const expected = average(resource.key);

    const change =
      expected > 0 ? ((actual - expected) / expected) * 100 : 0;

    let priority = "Normal";
    let action = resource.normalAction;
    let description = "Consumption is within the expected range.";

    if (previousRecords.length === 0) {
      description =
        "Baseline established. Add more monthly records for comparison.";

      action =
        "Continue recording consumption to establish a reliable usage pattern.";
    } else if (change > 20) {
      priority = "High";
      action = resource.increaseAction;

      description =
        `Consumption increased by ${change.toFixed(1)}% compared with the previous-record average.`;
    } else if (change < -10) {
      priority = "Good";
      action = resource.decreaseAction;

      description =
        `Consumption decreased by ${Math.abs(change).toFixed(1)}% compared with the previous-record average.`;
    }

    return {
      title: resource.title,
      priority,
      description,
      action,
      actual,
      expected,
      change,
      unit: resource.unit
    };
  }

  const resourceRecommendations = resources.map(analyzeResource);

  // Use the same emission factors saved in Organization Settings.
  function calculateEmissions(record) {
    return (
      Number(record.electricity || 0) * emissionFactors.electricity +
      Number(record.fuel || 0) * emissionFactors.fuel +
      Number(record.water || 0) * emissionFactors.water
    );
  }

  const latestEmissions = calculateEmissions(latest);

  const averageEmissions =
    previousRecords.length > 0
      ? previousRecords.reduce(
          (sum, record) => sum + calculateEmissions(record),
          0
        ) / previousRecords.length
      : latestEmissions;

  const carbonChange =
    averageEmissions > 0
      ? ((latestEmissions - averageEmissions) / averageEmissions) * 100
      : 0;

  let carbonPriority = "Normal";

  let carbonDescription =
    "Carbon emissions are within the historical baseline.";

  let carbonAction =
    "Maintain current resource efficiency practices and continue tracking monthly emissions.";

  if (previousRecords.length === 0) {
    carbonDescription =
      "Your first carbon footprint record has been established.";

    carbonAction =
      "Add more monthly resource records to compare emissions and identify reduction opportunities.";
  } else if (carbonChange > 20) {
    carbonPriority = "High";

    carbonDescription =
      `Carbon emissions increased by ${carbonChange.toFixed(1)}% compared with the previous-record average.`;

    carbonAction =
      "Prioritize electricity and fuel reduction. Review high-consumption equipment, optimize transport operations, and set a monthly carbon reduction target.";
  } else if (carbonChange > 0) {
    carbonPriority = "Important";

    carbonDescription =
      `Carbon emissions increased by ${carbonChange.toFixed(1)}% compared with the previous-record average.`;

    carbonAction =
      "Review the resource contributing most to emissions and introduce targeted efficiency improvements before the increase continues.";
  } else if (carbonChange < -10) {
    carbonPriority = "Good";

    carbonDescription =
      `Carbon emissions decreased by ${Math.abs(carbonChange).toFixed(1)}% compared with the previous-record average.`;

    carbonAction =
      "Your emissions have improved. Continue the resource-saving measures and monitor whether the reduction is sustained.";
  } else if (carbonChange < 0) {
    carbonPriority = "Good";

    carbonDescription =
      `Carbon emissions decreased by ${Math.abs(carbonChange).toFixed(1)}% compared with the previous-record average.`;

    carbonAction =
      "Maintain your current practices and look for further opportunities to reduce electricity and fuel emissions.";
  }

  const carbonRecommendation = {
    title: "Carbon Footprint Reduction",
    priority: carbonPriority,
    description: carbonDescription,
    action: carbonAction,
    actual: latestEmissions,
    expected: averageEmissions,
    change: carbonChange,
    unit: "kg CO2e"
  };

  const recommendations = [
    ...resourceRecommendations,
    carbonRecommendation
  ];

  return (
    <div>
      <p className="eyebrow">SUSTAINABILITY ACTIONS</p>

      <h1>Recommendations</h1>

      <p className="subtitle">
        Dynamic sustainability recommendations based on actual resource consumption.
      </p>

      <div className="panel" style={{ marginBottom: 20 }}>
        <h3>Consumption Analysis</h3>

        <p>Records analyzed: {records.length}</p>

        <p>Latest reporting month: {latest.month}</p>

        <p>
          Latest carbon emissions: {latestEmissions.toFixed(3)} kg CO2e
        </p>

        <p>
          Previous-record average: {averageEmissions.toFixed(3)} kg CO2e
        </p>
      </div>

      <div className="recommendation-grid">
        {recommendations.map((item, index) => (
          <div className="panel" key={index}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10
              }}
            >
              <h3>{item.title}</h3>

              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "5px 9px",
                  borderRadius: 20,
                  background:
                    item.priority === "High"
                      ? "#fee2e2"
                      : item.priority === "Good"
                      ? "#dcfce7"
                      : item.priority === "Important"
                      ? "#dbeafe"
                      : "#f1f5f9",
                  color:
                    item.priority === "High"
                      ? "#b91c1c"
                      : item.priority === "Good"
                      ? "#166534"
                      : "#1d4ed8"
                }}
              >
                {item.priority}
              </span>
            </div>

            <p>{item.description}</p>

            <p>
              Latest: {item.actual.toFixed(2)} {item.unit}
              <br />
              Previous average: {item.expected.toFixed(2)} {item.unit}
            </p>

            <p>
              <strong>Suggested Action:</strong>
            </p>

            <p>{item.action}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
