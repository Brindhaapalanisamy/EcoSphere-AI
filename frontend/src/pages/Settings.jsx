
import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080/api/settings";

export default function Settings() {

  const [settings, setSettings] = useState({
    organizationName: "",
    industry: "Other",
    electricityFactor: 0.7,
    fuelFactor: 2.3,
    waterFactor: 0.0003
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load settings.");
        }

        const data = await response.json();
        setSettings(data);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setSettings(previous => ({
      ...previous,
      [name]: name === "organizationName" || name === "industry"
        ? value
        : value
    }));
  }

  async function saveSettings(e) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...settings,
        electricityFactor: Number(settings.electricityFactor),
        fuelFactor: Number(settings.fuelFactor),
        waterFactor: Number(settings.waterFactor)
      };

      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Unable to save settings.");
      }

      const data = await response.json();
      setSettings(data);
      setMessage("Settings saved successfully.");

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "11px",
    marginTop: "7px",
    marginBottom: "18px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    background: "transparent",
    color: "inherit",
    boxSizing: "border-box"
  };

  if (loading) {
    return <p>Loading organization settings...</p>;
  }

  return (
    <div>
      <p className="eyebrow">APPLICATION PREFERENCES</p>
      <h1>Settings</h1>
      <p className="subtitle">
        Configure your organization and sustainability emission factors.
      </p>

      <form onSubmit={saveSettings}>

        <div className="panel">
          <h3>Organization workspace</h3>

          <label>
            Organization name
            <input
              style={inputStyle}
              type="text"
              name="organizationName"
              value={settings.organizationName}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Industry
            <select
              style={inputStyle}
              name="industry"
              value={settings.industry}
              onChange={handleChange}
            >
              <option value="Manufacturing">Manufacturing</option>
              <option value="IT and Software">IT and Software</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Education">Education</option>
              <option value="Retail">Retail</option>
              <option value="Other">Other</option>
            </select>
          </label>
        </div>

        <div className="panel" style={{ marginTop: "20px" }}>
          <h3>Carbon emission factors</h3>
          <p className="subtitle">
            Customize the factors used in sustainability calculations.
          </p>

          <label>
            Electricity factor (kg CO₂e / kWh)
            <input
              style={inputStyle}
              type="number"
              name="electricityFactor"
              min="0"
              step="any"
              value={settings.electricityFactor}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Fuel factor (kg CO₂e / litre)
            <input
              style={inputStyle}
              type="number"
              name="fuelFactor"
              min="0"
              step="any"
              value={settings.fuelFactor}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Water factor (kg CO₂e / litre)
            <input
              style={inputStyle}
              type="number"
              name="waterFactor"
              min="0"
              step="any"
              value={settings.waterFactor}
              onChange={handleChange}
              required
            />
          </label>

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </button>

          {message && (
            <p style={{ color: "green" }}>{message}</p>
          )}

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}
        </div>

      </form>
    </div>
  );
}
