
import { useEffect, useState } from "react";

export default function Recommendations() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRecommendations() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:8080/api/recommendations/analyze"
        );

        if (!response.ok) {
          throw new Error(
            "Unable to generate recommendations. Check your backend and MongoDB."
          );
        }

        const data = await response.json();
        setAnalysis(data);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="panel">
        <p>Analyzing resource consumption and generating recommendations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel">
        <h3>Recommendation Analysis Error</h3>
        <p>{error}</p>
        <p>Check whether the Spring Boot backend is running on port 8080.</p>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  return (
    <div>
      <p className="eyebrow">SUSTAINABILITY INTELLIGENCE</p>

      <h1>Recommendations</h1>

      <p className="subtitle">
        Evidence-based sustainability insights generated from
        historical resource consumption.
      </p>

      <div className="panel" style={{ marginBottom: 20 }}>
        <h3>Consumption Analysis</h3>

        <p>
          Organization: {analysis.organizationName}
        </p>

        <p>
          Records analyzed: {analysis.recordsAnalyzed}
        </p>

        <p>
          Latest reporting month: {analysis.latestMonth}
        </p>

        <p>
          Latest carbon emissions:{" "}
          {analysis.latestEmissions.toFixed(3)} kg CO2e
        </p>

        <p>
          Previous-record average:{" "}
          {analysis.historicalAverageEmissions.toFixed(3)} kg CO2e
        </p>

        <p>
          Emissions change:{" "}
          {analysis.emissionsChangePercentage.toFixed(2)}%
        </p>

        <p>
          Highest emission contributor:{" "}
          <strong>{analysis.highestEmissionResource}</strong>
        </p>

        <p>
          Estimated potential savings:{" "}
          <strong>
            {analysis.estimatedPotentialSavings.toFixed(3)} kg CO2e
          </strong>
        </p>

        <small>
          Potential savings assume a 10% reduction in resources
          receiving recommendations. They are estimates, not
          measured reductions.
        </small>
      </div>

      <div className="panel" style={{ marginBottom: 20 }}>
        <h3>AI-Assisted Analytical Insights</h3>

        {analysis.insights.map((insight, index) => (
          <p key={index}>
            {index + 1}. {insight}
          </p>
        ))}
      </div>

      <h2>Resource Performance Analysis</h2>

      <div className="recommendation-grid">
        {analysis.resourceAnalysis.map((item) => (
          <div className="panel" key={item.resource}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10
              }}
            >
              <h3>{item.resource}</h3>

              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "5px 9px",
                  borderRadius: 20,
                  background:
                    item.status === "High"
                      ? "#fee2e2"
                      : item.status === "Improving"
                      ? "#dcfce7"
                      : "#f1f5f9",
                  color:
                    item.status === "High"
                      ? "#b91c1c"
                      : item.status === "Improving"
                      ? "#166534"
                      : "#334155"
                }}
              >
                {item.status}
              </span>
            </div>

            <p>
              Latest consumption:{" "}
              {item.latestConsumption.toFixed(2)}
            </p>

            <p>
              Historical average:{" "}
              {item.historicalAverage.toFixed(2)}
            </p>

            <p>
              Consumption change:{" "}
              {item.changePercentage.toFixed(2)}%
            </p>

            <p>
              Carbon contribution:{" "}
              {item.emissionContribution.toFixed(3)} kg CO2e
            </p>

            <p>
              Contribution percentage:{" "}
              {item.contributionPercentage.toFixed(2)}%
            </p>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 25 }}>
        Recommended Sustainability Actions
      </h2>

      {analysis.recommendations.length === 0 ? (
        <div className="panel">
          <h3>No High-Priority Issues Detected</h3>
          <p>
            No resource exceeded the current 20% increase threshold.
            Continue monitoring monthly consumption.
          </p>
        </div>
      ) : (
        <div className="recommendation-grid">
          {analysis.recommendations.map((item, index) => (
            <div className="panel" key={index}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10
                }}
              >
                <h3>{item.resource} Optimization</h3>

                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    padding: "5px 9px",
                    borderRadius: 20,
                    background: "#fee2e2",
                    color: "#b91c1c"
                  }}
                >
                  {item.priority}
                </span>
              </div>

              <p>
                <strong>Finding:</strong>
              </p>

              <p>{item.finding}</p>

              <p>
                <strong>Suggested Action:</strong>
              </p>

              <p>{item.suggestedAction}</p>

              <p>
                Target reduction:{" "}
                {item.targetReductionPercentage}%
              </p>

              <p>
                Estimated emission savings:{" "}
                <strong>
                  {item.estimatedEmissionSavings.toFixed(3)} kg CO2e
                </strong>
              </p>
            </div>
          ))}
        </div>
      )}

      <p
        className="subtitle"
        style={{ marginTop: 20, fontSize: 12 }}
      >
        Analysis is calculated by the Spring Boot backend using
        historical comparisons and configurable emission factors.
        Recommendations are generated using explainable rules.
        Estimated savings are hypothetical scenarios.
      </p>
    </div>
  );
}
