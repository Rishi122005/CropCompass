import { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function CropPredictor() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    insects: 200,
    crop: 0,
    soil: 0,
    pesticide: 1,
    doses: 2,
    weeks_used: 10,
    weeks_quit: 0,
    season: 1
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: Number(e.target.value) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Pointing to FastAPI default port
      const response = await fetch('http://127.0.0.1:8000/api/predict_crop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to connect to AI server. Make sure the backend is running.');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label>Estimated Insects Count</label>
            <input type="number" name="insects" value={formData.insects} onChange={handleChange} min={0} max={5000} required />
          </div>
          <div className="form-group">
            <label>Crop Type</label>
            <select name="crop" value={formData.crop} onChange={handleChange}>
              <option value={0}>Type 0</option>
              <option value={1}>Type 1</option>
            </select>
          </div>
          <div className="form-group">
            <label>Soil Type</label>
            <select name="soil" value={formData.soil} onChange={handleChange}>
              <option value={0}>Type 0</option>
              <option value={1}>Type 1</option>
            </select>
          </div>
          <div className="form-group">
            <label>Pesticide Category</label>
            <select name="pesticide" value={formData.pesticide} onChange={handleChange}>
              <option value={1}>Category 1</option>
              <option value={2}>Category 2</option>
              <option value={3}>Category 3</option>
            </select>
          </div>
          <div className="form-group">
            <label>Pesticide Doses per Week</label>
            <input type="number" name="doses" value={formData.doses} onChange={handleChange} min={0} max={20} required />
          </div>
          <div className="form-group">
            <label>Weeks Pesticide Used</label>
            <input type="number" name="weeks_used" value={formData.weeks_used} onChange={handleChange} min={0} max={100} required />
          </div>
          <div className="form-group">
            <label>Weeks Pesticide Quit</label>
            <input type="number" name="weeks_quit" value={formData.weeks_quit} onChange={handleChange} min={0} max={100} required />
          </div>
          <div className="form-group">
            <label>Season</label>
            <select name="season" value={formData.season} onChange={handleChange}>
              <option value={1}>Season 1</option>
              <option value={2}>Season 2</option>
              <option value={3}>Season 3</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn-submit" disabled={loading}>
          {loading ? 'Analyzing Neural Pathways...' : 'Predict Crop Risk'}
        </button>
      </form>

      {error && (
        <div className="result-box" style={{ borderColor: 'var(--color-danger)' }}>
          <div className="alert alert-danger" style={{ marginBottom: 0 }}>
            <AlertTriangle /> {error}
          </div>
        </div>
      )}

      {result && (
        <div className="result-box">
          <h3 style={{ marginBottom: '1.5rem', color: '#fff' }}>AI Prediction Results</h3>
          
          <div className="metric-grid">
            <div className="metric">
              <div className="label">Healthy</div>
              <div className="value">{(result.probabilities.healthy * 100).toFixed(1)}%</div>
            </div>
            <div className="metric">
              <div className="label">General Damage</div>
              <div className="value">{(result.probabilities.damage * 100).toFixed(1)}%</div>
            </div>
            <div className="metric">
              <div className="label">Pesticide Damage</div>
              <div className="value">{(result.probabilities.pesticide_damage * 100).toFixed(1)}%</div>
            </div>
          </div>

          <div className="label" style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Cumulative Risk Map [{(result.risk_score * 100).toFixed(1)}%]
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ 
                width: `${result.risk_score * 100}%`,
                background: result.risk_score > 0.4 ? 'var(--color-danger)' : result.risk_score > 0.25 ? 'var(--color-warning)' : 'var(--color-primary)'
              }}
            ></div>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            {result.risk_score > 0.4 ? (
              <div className="alert alert-danger"><AlertTriangle /> High crop damage risk detected. Immediate action required.</div>
            ) : result.risk_score > 0.25 ? (
              <div className="alert alert-warning"><AlertTriangle /> Moderate crop risk detected. Monitor closely.</div>
            ) : (
              <div className="alert alert-success"><CheckCircle2 /> Crop appears highly resilient and healthy.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
