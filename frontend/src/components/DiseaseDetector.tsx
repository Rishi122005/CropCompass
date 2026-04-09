import { useState, useRef } from 'react';
import { UploadCloud, CheckCircle, AlertCircle } from 'lucide-react';

export default function DiseaseDetector() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError("Please select a valid image file.");
      return;
    }

    setPreview(URL.createObjectURL(file));
    setError(null);
    setResult(null);
    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/predict_disease', {
        method: 'POST',
        body: formData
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

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="card">
      {!preview && (
        <div 
          className={`upload-area ${dragOver ? 'drag-over' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            hidden 
            accept="image/*" 
            onChange={(e) => e.target.files && handleFile(e.target.files[0])} 
          />
          <UploadCloud />
          <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>Upload Leaf Sample</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Drag and drop an image or click to browse
          </p>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
          <div className="loader"></div>
          <p style={{ marginTop: '1rem', color: 'var(--color-primary)' }}>Feeding network architecture...</p>
        </div>
      )}

      {preview && !loading && (
        <div style={{ textAlign: 'center' }}>
          <img src={preview} alt="Leaf Preview" className="image-preview" />
          <button 
            className="btn" 
            onClick={() => { setPreview(null); setResult(null); setError(null); }}
            style={{ marginBottom: '1.5rem' }}
          >
            Scan Another Sample
          </button>
        </div>
      )}

      {error && (
        <div className="result-box" style={{ borderColor: 'var(--color-danger)' }}>
          <div className="alert alert-danger" style={{ marginBottom: 0 }}>
            <AlertCircle /> {error}
          </div>
        </div>
      )}

      {result && (
        <div className="result-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ color: '#fff' }}>Diagnosis Complete</h3>
            <span style={{ 
              background: 'var(--color-primary-dim)', 
              color: 'var(--color-primary)', 
              padding: '0.3rem 0.8rem', 
              borderRadius: '20px', 
              fontSize: '0.8rem', 
              fontWeight: 600 
            }}>
              {(result.confidence * 100).toFixed(2)}% Confidence
            </span>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <div className="alert alert-success" style={{ 
              background: result.disease.includes('healthy') ? 'rgba(0, 255, 115, 0.1)' : 'rgba(255, 165, 2, 0.1)',
              borderColor: result.disease.includes('healthy') ? 'var(--color-primary)' : 'var(--color-warning)',
              color: result.disease.includes('healthy') ? 'var(--color-primary)' : 'var(--color-warning)'
            }}>
              <CheckCircle /> Pathogen Detected: <strong>{result.disease.replace(/___/g, ' - ').replace(/_/g, ' ')}</strong>
            </div>
          </div>

          <div style={{ padding: '1rem', background: 'var(--color-surface)', borderRadius: '8px' }}>
            <h4 style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Actionable Intelligence
            </h4>
            <p style={{ color: '#fff', fontSize: '1rem' }}>{result.recommendation}</p>
          </div>

        </div>
      )}
    </div>
  );
}
