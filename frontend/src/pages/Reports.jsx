
export default function Reports({ records }) {
  function exportCsv() {
    const header = ["Month", "Electricity (kWh)", "Water (Litres)", "Fuel (Litres)"];
    const rows = records.map((r) => [r.month, r.electricity, r.water, r.fuel]);
    const csv = [header, ...rows].map((row) => row.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ecosphere-resource-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <p className="eyebrow">ANALYTICS & EXPORTS</p>
      <h1>Reports</h1>
      <p className="subtitle">Export the resource consumption records entered in this session.</p>
      <div className="panel">
        <h3>Resource consumption report</h3>
        <p>{records.length} resource records available.</p>
        <button className="primary-button" onClick={exportCsv} disabled={records.length === 0}>
          Export CSV report
        </button>
      </div>
    </div>
  );
}
