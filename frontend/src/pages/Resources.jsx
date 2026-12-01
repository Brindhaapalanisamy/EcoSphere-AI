
import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080/api/resources";

export default function Resources({ records, setRecords }) {
  const [month, setMonth] = useState("");
  const [electricity, setElectricity] = useState("");
  const [water, setWater] = useState("");
  const [fuel, setFuel] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRecords() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load resource records.");
        }

        const data = await response.json();
        setRecords(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadRecords();
  }, [setRecords]);

  async function addRecord(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const resource = {
      month,
      electricity: Number(electricity),
      water: Number(water),
      fuel: Number(fuel)
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(resource)
      });

      if (!response.ok) {
        throw new Error("Unable to save resource record.");
      }

      const savedRecord = await response.json();

      setRecords((previousRecords) => [
        ...previousRecords,
        savedRecord
      ]);

      setMonth("");
      setElectricity("");
      setWater("");
      setFuel("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(id) {
    setError("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete resource record.");
      }

      setRecords((previousRecords) =>
        previousRecords.filter((record) => record.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <p className="eyebrow">RESOURCE MANAGEMENT</p>
      <h1>Resources</h1>
      <p className="subtitle">
        Add and monitor organizational resource consumption.
      </p>

      <form className="panel resource-form" onSubmit={addRecord}>
        <h3>Add consumption record</h3>

        <label>Month</label>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          required
        />

        <label>Electricity (kWh)</label>
        <input
          type="number"
          min="0"
          step="any"
          value={electricity}
          onChange={(e) => setElectricity(e.target.value)}
          required
        />

        <label>Water (Litres)</label>
        <input
          type="number"
          min="0"
          step="any"
          value={water}
          onChange={(e) => setWater(e.target.value)}
          required
        />

        <label>Fuel (Litres)</label>
        <input
          type="number"
          min="0"
          step="any"
          value={fuel}
          onChange={(e) => setFuel(e.target.value)}
          required
        />

        <button
          className="primary-button"
          type="submit"
          disabled={saving}
        >
          {saving ? "Saving..." : "Add resource record"}
        </button>
      </form>

      {error && (
        <p style={{ color: "red", marginTop: 12 }}>{error}</p>
      )}

      <div className="panel" style={{ marginTop: 20 }}>
        <h3>Consumption history</h3>

        {loading ? (
          <p className="subtitle">Loading records...</p>
        ) : records.length === 0 ? (
          <p className="subtitle">No records added yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Electricity</th>
                  <th>Water</th>
                  <th>Fuel</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>{r.month}</td>
                    <td>{r.electricity} kWh</td>
                    <td>{r.water} L</td>
                    <td>{r.fuel} L</td>
                    <td>
                      <button
                        className="delete-button"
                        onClick={() => deleteRecord(r.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
