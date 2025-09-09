import React, { useState, useRef } from 'react';
import QRCode from 'react-qr-code';
import html2canvas from 'html2canvas';
import './App.css';

function App() {
  const [text, setText] = useState('');
  const [qrValue, setQrValue] = useState('');
  const qrRef = useRef<HTMLDivElement>(null);

  const generateQR = () => {
    setQrValue(text);
  };

  const clearQR = () => {
    setText('');
    setQrValue('');
  };

  const downloadQR = async (format: 'png' | 'jpg' | 'svg') => {
    if (!qrRef.current || !qrValue) return;

    if (format === 'svg') {
      const svgElement = qrRef.current.querySelector('svg');
      if (!svgElement) return;
      
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      
      const downloadLink = document.createElement('a');
      downloadLink.href = svgUrl;
      downloadLink.download = `qr-code-${Date.now()}.svg`;
      downloadLink.click();
      URL.revokeObjectURL(svgUrl);
      return;
    }

    try {
      const canvas = await html2canvas(qrRef.current, {
        backgroundColor: '#ffffff',
        scale: 2
      });
      
      canvas.toBlob((blob) => {
        if (!blob) return;
        
        const url = URL.createObjectURL(blob);
        const downloadLink = document.createElement('a');
        downloadLink.href = url;
        downloadLink.download = `qr-code-${Date.now()}.${format}`;
        downloadLink.click();
        URL.revokeObjectURL(url);
      }, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.9);
    } catch (error) {
      console.error('Error downloading QR code:', error);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>QR Code Generator</h1>
        <div className="qr-generator">
          <div className="input-section">
            <input
              type="text"
              placeholder="Enter text or URL to generate QR code"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="text-input"
            />
            <div className="button-group">
              <button onClick={generateQR} disabled={!text} className="generate-btn">
                Generate QR Code
              </button>
              <button onClick={clearQR} className="clear-btn">
                Clear
              </button>
            </div>
          </div>
          
          {qrValue && (
            <div className="qr-display">
              <div ref={qrRef} className="qr-code-container">
                <QRCode
                  value={qrValue}
                  size={256}
                  bgColor="#ffffff"
                  fgColor="#000000"
                />
              </div>
              <p className="qr-text">QR Code for: "{qrValue}"</p>
              
              <div className="download-section">
                <h3>Download QR Code</h3>
                <div className="download-buttons">
                  <button 
                    onClick={() => downloadQR('png')} 
                    className="download-btn png-btn"
                  >
                    Download PNG
                  </button>
                  <button 
                    onClick={() => downloadQR('jpg')} 
                    className="download-btn jpg-btn"
                  >
                    Download JPG
                  </button>
                  <button 
                    onClick={() => downloadQR('svg')} 
                    className="download-btn svg-btn"
                  >
                    Download SVG
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}

export default App;
