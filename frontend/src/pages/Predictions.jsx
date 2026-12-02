
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

export default function Predictions({ records = [] }) {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generatePredictions() {
    if (!records.length) {
      setPrediction(null);
      setError("Add resource records before generating predictions.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        records: records.map(({ month, electricity, water, fuel }) => ({
          month,
          electricity,
          water,
          fuel
        }))
      };

      const response = await fetch(
        "http://localhost:8080/api/predictions/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        throw new Error("Unable to generate predictions.");
      }

      const data = await response.json();
      setPrediction(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (records.length > 0) {
      generatePredictions();
    } else {
      setPrediction(null);
      setError("");
    }
  }, [records]);

  const chartData = prediction
    ? [
        ...prediction.historical.map(item => ({
          month: item.month,
          historical: Number(item.emissions),
          forecast: null
        })),
        ...prediction.forecast.map(item => ({
          month: item.month,
          historical: null,
          forecast: Number(item.predictedEmissions)
        }))
      ]
    : [];

  const latestEmission = prediction?.historical.length
    ? prediction.historical[prediction.historical.length - 1].emissions
    : 0;

  const nextForecast = prediction?.forecast.length
    ? prediction.forecast[0].predictedEmissions
    : null;

  const evaluationAvailable =
    prediction?.mae !== null &&
    prediction?.mae !== undefined &&
    prediction?.rmse !== null &&
    prediction?.rmse !== undefined;

  const metricStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "16px",
    marginBottom: "20px"
  };

  const metricValue = value =>
    value !== null && value !== undefined
      ? Number(value).toFixed(3)
      : "Not available";

  return (
    <div>
      <p className="eyebrow">AI ANALYTICS</p>
      <h1>AI Predictions</h1>
      <p className="subtitle">
        Analyze historical resource consumption and forecast future emissions.
      </p>

      <div className="panel" style={{ marginBottom: "20px" }}>
        <h3>Prediction Analysis</h3>
        <p>
          Generate forecasts and identify unusual resource consumption patterns.
        </p>

        <button
          onClick={generatePredictions}
          disabled={loading || records.length === 0}
        >
          {loading ? "Analyzing..." : "Generate Predictions"}
        </button>

        {records.length === 0 && (
          <p>Add monthly resource records to enable prediction analysis.</p>
        )}

        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>

      {loading && (
        <div className="panel">
          <p>Analyzing resource consumption and generating forecasts...</p>
        </div>
      )}

      {!loading && prediction && (
        <>
          <div style={metricStyle}>
            <div className="panel">
              <p>Historical Records</p>
              <h2>{prediction.historical.length}</h2>
            </div>

            <div className="panel">
              <p>Latest Emissions</p>
              <h2>{metricValue(latestEmission)}</h2>
              <small>kg CO₂e</small>
            </div>

            <div className="panel">
              <p>Next Month Forecast</p>
              <h2>{metricValue(nextForecast)}</h2>
              <small>kg CO₂e</small>
            </div>

            <div className="panel">
              <p>Anomalies Detected</p>
              <h2>{prediction.anomalies.length}</h2>
            </div>
          </div>

          <div className="panel" style={{ marginBottom: "20px" }}>
            <h3>Model Performance Evaluation</h3>

            <p>
              Forecasting algorithm: <strong>{prediction.model}</strong>
            </p>

            <div style={metricStyle}>
              <div className="panel">
                <p>Mean Absolute Error (MAE)</p>
                <h2>
                  {evaluationAvailable
                    ? metricValue(prediction.mae)
                    : "Insufficient Data"}
                </h2>
                {evaluationAvailable && <small>kg CO₂e</small>}
              </div>

              <div className="panel">
                <p>Root Mean Square Error (RMSE)</p>
                <h2>
                  {evaluationAvailable
                    ? metricValue(prediction.rmse)
                    : "Insufficient Data"}
                </h2>
                {evaluationAvailable && <small>kg CO₂e</small>}
              </div>

              <div className="panel">
                <p>Training Records</p>
                <h2>{prediction.trainingRecords ?? 0}</h2>
              </div>

              <div className="panel">
                <p>Testing Records</p>
                <h2>{prediction.testingRecords ?? 0}</h2>
              </div>
            </div>

            <div
              style={{
                padding: "14px",
                borderRadius: "8px",
                background: "var(--card-bg, #f3f4f6)"
              }}
            >
              <strong>
                {evaluationAvailable
                  ? "Evaluation Results"
                  : "Evaluation Information"}
              </strong>

              <p>
                {prediction.evaluationMessage ||
                  "Evaluation information is unavailable."}
              </p>

              {!evaluationAvailable && (
                <p>
                  Add at least 4 monthly records to enable chronological
                  holdout evaluation and calculate MAE and RMSE.
                </p>
              )}

              <small>
                MAE measures average absolute prediction error.
                RMSE gives greater weight to larger prediction errors.
              </small>
            </div>
          </div>

          <div className="panel" style={{ marginBottom: "20px" }}>
            <h3>Emission Forecast</h3>
            <p>{prediction.message}</p>
            <p>Forecasting method: {prediction.model}</p>

            <div style={{ width: "100%", height: 350 }}>
              <ResponsiveContainer>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="historical"
                    name="Historical Emissions"
                    stroke="#2563eb"
                    strokeWidth={3}
                    connectNulls={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="forecast"
                    name="Predicted Emissions"
                    stroke="#16a34a"
                    strokeWidth={3}
                    strokeDasharray="6 4"
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="panel" style={{ marginBottom: "20px" }}>
            <h3>Future Emission Predictions</h3>

            {prediction.forecast.length === 0 ? (
              <p>Add at least two monthly records to generate a forecast.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table>
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Predicted Emissions (kg CO₂e)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prediction.forecast.map(item => (
                      <tr key={item.month}>
                        <td>{item.month}</td>
                        <td>{metricValue(item.predictedEmissions)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel">
            <h3>Resource Anomaly Detection</h3>

            <p>
              Statistical threshold-based detection using the average
              consumption of other records.
            </p>

            {prediction.anomalies.length === 0 ? (
              <p>No unusual consumption patterns detected.</p>
            ) : (
              prediction.anomalies.map((item, index) => (
                <div
                  key={`${item.month}-${item.resource}-${index}`}
                  style={{
                    padding: "12px",
                    marginBottom: "10px",
                    borderRadius: "8px",
                    background: "#fff7ed"
                  }}
                >
                  <strong>
                    {item.resource} - {item.month}
                  </strong>
                  <p>{item.message}</p>
                  <p>
                    Actual: {metricValue(item.actualValue)} |
                    Expected: {metricValue(item.expectedValue)}
                  </p>
                  <strong>Severity: {item.severity}</strong>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
