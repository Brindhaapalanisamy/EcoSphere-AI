
import { useEffect, useState } from "react";

const initialValues = {
  electricityKwh: "1000",
  electricityFactor: "0.7",
  fuelLitres: "100",
  fuelFactor: "2.3",
  waterLitres: "1000",
  waterFactor: "0.0003"
};

const fields = [
  ["Electricity consumption (kWh)", "electricityKwh"],
  ["Electricity emission factor (kg CO₂e/kWh)", "electricityFactor"],
  ["Fuel consumption (Litres)", "fuelLitres"],
  ["Fuel emission factor (kg CO₂e/Litre)", "fuelFactor"],
  ["Water consumption (Litres)", "waterLitres"],
  ["Water emission factor (kg CO₂e/Litre)", "waterFactor"]
];

export default function CarbonCalculator() {
  const [values, setValues] = useState(initialValues);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch(
          "http://localhost:8080/api/settings"
        );

        if (!response.ok) {
          throw new Error("Unable to load saved emission factors.");
        }

        const settings = await response.json();

        setValues(previous => ({
          ...previous,
          electricityFactor: String(settings.electricityFactor),
          fuelFactor: String(settings.fuelFactor),
          waterFactor: String(settings.waterFactor)
        }));

      } catch (err) {
        setError(err.message);
      } finally {
        setSettingsLoading(false);
      }
    }

    loadSettings();
  }, []);

  function update(e) {
    const { name, value } = e.target;

    setValues(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function calculate(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    const requestData = {
      electricityKwh: Number(values.electricityKwh),
      electricityFactor: Number(values.electricityFactor),
      fuelLitres: Number(values.fuelLitres),
      fuelFactor: Number(values.fuelFactor),
      waterLitres: Number(values.waterLitres),
      waterFactor: Number(values.waterFactor)
    };

    if (Object.values(requestData).some(
      value => !Number.isFinite(value) || value < 0
    )) {
      setError("Please enter valid non-negative numbers in all fields.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:8080/api/carbon/calculate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(requestData)
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Server error: ${response.status}`);
      }

      const data = await response.json();

      if (typeof data.totalEmissions !== "number") {
        throw new Error("Invalid calculation response received from backend.");
      }

      setResult(data);

    } catch (err) {
      console.error("Carbon Calculator API Error:", err);

      setError(
        err instanceof TypeError
          ? "Unable to connect to the Carbon API. Check that the backend is running."
          : err.message || "Something went wrong during calculation."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <p className="eyebrow">EMISSIONS ANALYSIS</p>

      <h1>Carbon Calculator</h1>

      <p className="subtitle">
        Calculate emissions from electricity, fuel and water consumption.
      </p>

      <form className="panel resource-form" onSubmit={calculate}>
        <h3>Consumption details and emission factors</h3>

        {fields.map(([label, name]) => {
          const isFactor = name.includes("Factor");

          return (
            <div key={name}>
              <label htmlFor={name}>{label}</label>

              <input
                id={name}
                type="number"
                name={name}
                min="0"
                step="any"
                value={values[name]}
                onChange={update}
                readOnly={isFactor}
                required
              />
            </div>
          );
        })}

        <p className="subtitle">
          Emission factors are automatically loaded from your saved
          Organization Settings. To change them, visit Settings.
        </p>

        <button
          className="primary-button"
          type="submit"
          disabled={loading || settingsLoading}
        >
          {settingsLoading
            ? "Loading emission factors..."
            : loading
              ? "Calculating..."
              : "Calculate carbon emissions"}
        </button>
      </form>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {result && (
        <div className="panel result-panel">
          <p className="eyebrow">CALCULATION RESULT</p>

          <h2>
            {Number(result.totalEmissions).toFixed(3)} {result.unit}
          </h2>

          <p>
            Electricity: {Number(result.electricityEmissions).toFixed(3)} kg CO₂e
          </p>

          <p>
            Fuel: {Number(result.fuelEmissions).toFixed(3)} kg CO₂e
          </p>

          <p>
            Water: {Number(result.waterEmissions).toFixed(3)} kg CO₂e
          </p>
        </div>
      )}
    </div>
  );
}
