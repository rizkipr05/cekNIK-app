import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";

const NIK_COLUMN = "NIK"; 

export default function App() {
  const [dataMap, setDataMap] = useState(null); 
  const [rowCount, setRowCount] = useState(0);

  const [nik, setNik] = useState("");
  const [status, setStatus] = useState(null);
  const [detail, setDetail] = useState(null); 
  const [error, setError] = useState("");

  const normalizeNik = (v) => String(v ?? "").replace(/\s+/g, "").trim();

  const handleFile = async (e) => {
    setError("");
    setStatus(null);
    setDetail(null);
    setNik("");

    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];

      const rows = XLSX.utils.sheet_to_json(ws, {
        defval: "",
        raw: false, 
      });

      if (!rows.length) {
        setError("File excel kosong / tidak ada data di sheet pertama.");
        setDataMap(null);
        setRowCount(0);
        return;
      }

      if (!(NIK_COLUMN in rows[0])) {
        // cek header kolom
        setError(`Kolom "${NIK_COLUMN}" tidak ditemukan. Pastikan header Excel benar.`);
        setDataMap(null);
        setRowCount(0);
        return;
      }

      const map = new Map();
      for (const r of rows) {
        const key = normalizeNik(r[NIK_COLUMN]);
        if (!key) continue;
        if (!map.has(key)) map.set(key, r); 
      }

      setDataMap(map);
      setRowCount(rows.length);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Gagal membaca excel. Pastikan file .xlsx/.xls valid.");
      setDataMap(null);
      setRowCount(0);
    }
  };

  const handleCheck = () => {
    setError("");
    setStatus(null);
    setDetail(null);

    if (!dataMap) {
      setError("Upload file Excel dulu.");
      return;
    }

    const key = normalizeNik(nik);
    if (!key) {
      setError("NIK wajib diisi.");
      return;
    }

    const found = dataMap.get(key);
    if (found) {
      setStatus("FOUND");
      setDetail(found);
    } else {
      setStatus("NOT_FOUND");
    }
  };

  const handleReset = () => {
    setDataMap(null);
    setRowCount(0);
    setNik("");
    setStatus(null);
    setDetail(null);
    setError("");
  };

  const detailEntries = useMemo(() => {
    if (!detail) return [];
    return Object.entries(detail).filter(([k]) => k !== "__rowNum__");
  }, [detail]);

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={{ margin: 0 }}>Cek Peserta berdasarkan NIK</h2>
          <button onClick={handleReset} style={styles.btnGhost}>Reset</button>
        </div>

        <p style={styles.desc}>
          Upload Excel (ribuan data), lalu cek apakah NIK terdaftar atau belum.
        </p>

        <div style={styles.section}>
          <label style={styles.label}>Upload File Excel</label>
          <input type="file" accept=".xlsx,.xls" onChange={handleFile} />
          {dataMap && (
            <div style={styles.meta}>
              Data siap ✅ Total baris terbaca: <b>{rowCount}</b> • Indeks NIK: <b>{dataMap.size}</b>
            </div>
          )}
        </div>

        <div style={styles.section}>
          <label style={styles.label}>Masukkan NIK</label>
          <div style={styles.row}>
            <input
              value={nik}
              onChange={(e) => setNik(e.target.value)}
              placeholder="contoh: 3271xxxxxxxxxxxx"
              style={styles.input}
              onKeyDown={(e) => e.key === "Enter" && handleCheck()}
            />
            <button onClick={handleCheck} style={styles.btn}>Cek</button>
          </div>
        </div>

        {error && <div style={styles.alertError}>{error}</div>}

        {status === "FOUND" && (
          <div style={styles.alertSuccess}>
            Data ditemukan.
          </div>
        )}

        {status === "NOT_FOUND" && (
          <div style={styles.alertWarn}>
            ❌ <b>BELUM TERDAFTAR</b> — Data tidak ditemukan.
          </div>
        )}

        {status === "FOUND" && detail && (
          <div style={styles.resultBox}>
            <div style={{ fontWeight: 800, marginBottom: 10 }}>Detail Peserta</div>
            <div style={styles.grid}>
              {detailEntries.map(([k, v]) => (
                <div key={k} style={styles.field}>
                  <div style={styles.fieldKey}>{k}</div>
                  <div style={styles.fieldVal}>{String(v)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={styles.note}>
          <b>Catatan Excel (penting):</b> untuk kolom NIK, set format kolom menjadi <b> Text </b>
          supaya NIK tidak berubah jadi scientific notation.
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#000000",
    padding: 24,
    display: "grid",
    placeItems: "center",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
  },
  card: {
    width: "min(900px, 100%)",
    background: "#fff",
    border: "1px solid #e7e7ef",
    borderRadius: 16,
    padding: 18,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
  },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 },
  desc: { marginTop: 10, marginBottom: 14, opacity: 0.75 },
  section: { marginTop: 12 },
  label: { display: "block", fontSize: 13, fontWeight: 800, marginBottom: 6 },
  row: { display: "flex", gap: 8 },
  input: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #d9d9e6",
    outline: "none",
  },
  btn: {
    padding: "10px 14px",
    borderRadius: 12,
    border: "none",
    background: "#111827",
    color: "white",
    cursor: "pointer",
    fontWeight: 800,
  },
  btnGhost: {
    padding: "8px 12px",
    borderRadius: 12,
    border: "1px solid #d9d9e6",
    background: "transparent",
    cursor: "pointer",
    fontWeight: 700,
  },
  meta: { marginTop: 8, fontSize: 12, opacity: 0.8 },
  alertError: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    background: "#ffe9e9",
    border: "1px solid #ffc9c9",
    color: "#8a1f1f",
    fontWeight: 700,
  },
  alertSuccess: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    background: "#e9fff0",
    border: "1px solid #bff0cf",
    color: "#0f5b2d",
    fontWeight: 700,
  },
  alertWarn: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    background: "#fff7e6",
    border: "1px solid #ffe0a6",
    color: "#7a5200",
    fontWeight: 700,
  },
  resultBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    border: "1px solid #e8e8ee",
    background: "#fafafa",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 10,
  },
  field: {
    padding: 10,
    borderRadius: 12,
    border: "1px solid #ececf5",
    background: "#fff",
  },
  fieldKey: { fontSize: 12, opacity: 0.75, marginBottom: 4 },
  fieldVal: { fontSize: 14, fontWeight: 800 },
  note: { marginTop: 14, fontSize: 12, opacity: 0.85 },
};
