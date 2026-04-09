import { useState } from 'react';
import { Leaf, Activity, Sprout } from 'lucide-react';
import CropPredictor from './components/CropPredictor';
import DiseaseDetector from './components/DiseaseDetector';

function App() {
  const [activeTab, setActiveTab] = useState<'crop' | 'disease'>('crop');

  const scrollToTools = () => {
    document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="app-container">
      <header>
        <div className="logo">
          <Sprout />
          CropCompass
        </div>
        <button onClick={scrollToTools} className="btn">Try Models</button>
      </header>

      <main>
        <section className="hero">
          <h1>AI for Sustainable <br/>Agriculture</h1>
          <p>
            Leveraging cutting-edge Machine Learning to predict crop damage risk and identify plant diseases with high precision. Secure your harvest before failure happens.
          </p>
          <button onClick={scrollToTools} className="btn" style={{ padding: '1rem 3rem', fontSize: '1.2rem', background: 'var(--color-primary)', color: 'var(--color-bg)' }}>
            Start Analyzing
          </button>
        </section>

        <section className="about" id="about">
          <div className="about-content">
            <h2 className="section-title">About Crop Compass</h2>
            <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
              Agriculture is heavily dependent on weather conditions, soil chemistry, and microscopic biological factors. Minor imbalances or undetected pathogens can lead to devastating crop failures.
            </p>
            <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)' }}>
              <strong>Crop Compass</strong> utilizes Random Forest, LightGBM, and Deep Convolutional Neural Networks to decode massive datasets directly into actionable insights. Estimate pesticide-induced damage risks or visually diagnose leaf conditions in seconds directly through our intelligent suite.
            </p>
          </div>
        </section>

        <section className="tools" id="tools">
          <h2 className="section-title">Intelligence Tools</h2>
          
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'crop' ? 'active' : ''}`}
              onClick={() => setActiveTab('crop')}
            >
              <Activity size={20} />
              Crop Risk Forecast
            </button>
            <button 
              className={`tab ${activeTab === 'disease' ? 'active' : ''}`}
              onClick={() => setActiveTab('disease')}
            >
              <Leaf size={20} />
              Leaf Disease Detection
            </button>
          </div>

          {activeTab === 'crop' ? <CropPredictor /> : <DiseaseDetector />}

        </section>
      </main>

      <footer>
        <p>© {new Date().getFullYear()} Crop Compass. Advanced Agricultural Neural Networks.</p>
      </footer>
    </div>
  );
}

export default App;
