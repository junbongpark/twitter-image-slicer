import { useState, useRef, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import './i18n';
import './App.css';

const OUTPUT_WIDTH = 1920;
const OUTPUT_HEIGHT = 1080;
const ASPECT_RATIO = 16 / 9;

function App() {
  const { t, i18n } = useTranslation();
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [splitCount, setSplitCount] = useState(3);
  const [offsetY, setOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartY, setDragStartY] = useState(0);
  const [dragStartOffset, setDragStartOffset] = useState(0);
  const [results, setResults] = useState([]);
  const [step, setStep] = useState('upload'); // upload, edit, result
  const canvasRef = useRef(null);
  const previewRef = useRef(null);

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImage(img);
      setImageUrl(url);
      setOffsetY(0);
      setStep('edit');
    };
    img.src = url;
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, [handleFile]);

  const handleFileInput = useCallback((e) => {
    const file = e.target.files[0];
    handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
  }, []);

  // Calculate dimensions for preview
  const getPreviewDimensions = useCallback(() => {
    if (!image || !previewRef.current) return null;

    const containerWidth = previewRef.current.clientWidth;
    const containerHeight = previewRef.current.clientHeight || 400;

    // Calculate how the image fits
    const imageAspect = image.width / image.height;
    let displayWidth, displayHeight;

    if (imageAspect > containerWidth / containerHeight) {
      displayWidth = containerWidth;
      displayHeight = containerWidth / imageAspect;
    } else {
      displayHeight = containerHeight;
      displayWidth = containerHeight * imageAspect;
    }

    // Calculate output area dimensions (what we'll crop)
    const outputAspect = image.width / (image.width / ASPECT_RATIO * splitCount);
    const outputHeight = image.width / ASPECT_RATIO * splitCount;
    const maxOffset = Math.max(0, image.height - outputHeight);

    // Scale to display
    const scale = displayHeight / image.height;
    const displayOutputHeight = outputHeight * scale;

    return {
      displayWidth,
      displayHeight,
      outputHeight,
      displayOutputHeight,
      maxOffset,
      scale
    };
  }, [image, splitCount]);

  // Mouse/touch handlers for dragging
  const handlePointerDown = useCallback((e) => {
    setIsDragging(true);
    setDragStartY(e.clientY || e.touches?.[0]?.clientY);
    setDragStartOffset(offsetY);
  }, [offsetY]);

  const handlePointerMove = useCallback((e) => {
    if (!isDragging) return;

    const dims = getPreviewDimensions();
    if (!dims) return;

    const clientY = e.clientY || e.touches?.[0]?.clientY;
    const deltaY = dragStartY - clientY;
    const scaledDelta = deltaY / dims.scale;
    const newOffset = Math.max(0, Math.min(dims.maxOffset, dragStartOffset + scaledDelta));
    setOffsetY(newOffset);
  }, [isDragging, dragStartY, dragStartOffset, getPreviewDimensions]);

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handlePointerMove);
      window.addEventListener('mouseup', handlePointerUp);
      window.addEventListener('touchmove', handlePointerMove);
      window.addEventListener('touchend', handlePointerUp);
      return () => {
        window.removeEventListener('mousemove', handlePointerMove);
        window.removeEventListener('mouseup', handlePointerUp);
        window.removeEventListener('touchmove', handlePointerMove);
        window.removeEventListener('touchend', handlePointerUp);
      };
    }
  }, [isDragging, handlePointerMove, handlePointerUp]);

  const generateImages = useCallback(() => {
    if (!image) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = OUTPUT_WIDTH;
    canvas.height = OUTPUT_HEIGHT;

    const sourceWidth = image.width;
    const sourceHeight = sourceWidth / ASPECT_RATIO;
    const newResults = [];

    for (let i = 0; i < splitCount; i++) {
      const sourceY = offsetY + (sourceHeight * i);

      ctx.clearRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
      ctx.drawImage(
        image,
        0, sourceY, sourceWidth, sourceHeight,
        0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT
      );

      const dataUrl = canvas.toDataURL('image/png');
      newResults.push({
        index: i + 1,
        dataUrl
      });
    }

    setResults(newResults);
    setStep('result');
  }, [image, splitCount, offsetY]);

  const downloadSingle = useCallback((result) => {
    const link = document.createElement('a');
    link.download = `twitter_image_${result.index}.png`;
    link.href = result.dataUrl;
    link.click();
  }, []);

  const downloadAll = useCallback(async () => {
    const zip = new JSZip();

    for (const result of results) {
      const base64Data = result.dataUrl.split(',')[1];
      zip.file(`twitter_image_${result.index}.png`, base64Data, { base64: true });
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    saveAs(blob, 'twitter_images.zip');
  }, [results]);

  const reset = useCallback(() => {
    setImage(null);
    setImageUrl(null);
    setResults([]);
    setOffsetY(0);
    setStep('upload');
  }, []);

  const dims = getPreviewDimensions();

  return (
    <div className="app">
      <header className="header">
        <h1>{t('title')}</h1>
        <p className="subtitle">{t('subtitle')}</p>
        <div className="language-selector">
          <button
            className={i18n.language === 'ko' ? 'active' : ''}
            onClick={() => changeLanguage('ko')}
          >
            한국어
          </button>
          <button
            className={i18n.language === 'ja' ? 'active' : ''}
            onClick={() => changeLanguage('ja')}
          >
            日本語
          </button>
          <button
            className={i18n.language === 'en' ? 'active' : ''}
            onClick={() => changeLanguage('en')}
          >
            English
          </button>
        </div>
      </header>

      <main className="main">
        {step === 'upload' && (
          <div
            className="upload-area"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => document.getElementById('fileInput').click()}
          >
            <input
              id="fileInput"
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              hidden
            />
            <div className="upload-content">
              <div className="upload-icon">📷</div>
              <h2>{t('upload.title')}</h2>
              <p>{t('upload.dragDrop')}</p>
              <p className="formats">{t('upload.formats')}</p>
              <p className="recommend">{t('upload.recommend')}</p>
            </div>
          </div>
        )}

        {step === 'edit' && image && (
          <div className="editor">
            <div className="editor-controls">
              <div className="split-selector">
                <span>{t('editor.splitCount')}:</span>
                <button
                  className={splitCount === 2 ? 'active' : ''}
                  onClick={() => setSplitCount(2)}
                >
                  {t('editor.split2')}
                </button>
                <button
                  className={splitCount === 3 ? 'active' : ''}
                  onClick={() => setSplitCount(3)}
                >
                  {t('editor.split3')}
                </button>
                <button
                  className={splitCount === 4 ? 'active' : ''}
                  onClick={() => setSplitCount(4)}
                >
                  {t('editor.split4')}
                </button>
              </div>
            </div>

            <div
              className="preview-container"
              ref={previewRef}
            >
              <p className="drag-hint">{t('editor.dragToAdjust')}</p>
              <div
                className="preview-wrapper"
                style={{
                  width: dims?.displayWidth || 'auto',
                  height: dims?.displayHeight || 'auto'
                }}
                onMouseDown={handlePointerDown}
                onTouchStart={handlePointerDown}
              >
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="preview-image"
                  draggable={false}
                />
                {dims && (
                  <>
                    <div
                      className="crop-overlay top"
                      style={{ height: offsetY * dims.scale }}
                    />
                    <div
                      className="crop-overlay bottom"
                      style={{
                        height: Math.max(0, dims.displayHeight - (offsetY * dims.scale) - dims.displayOutputHeight)
                      }}
                    />
                    {Array.from({ length: splitCount - 1 }).map((_, i) => (
                      <div
                        key={i}
                        className="split-line"
                        style={{
                          top: offsetY * dims.scale + ((i + 1) * dims.displayOutputHeight / splitCount)
                        }}
                      />
                    ))}
                  </>
                )}
              </div>
            </div>

            <div className="editor-actions">
              <button className="btn secondary" onClick={reset}>
                {t('editor.reset')}
              </button>
              <button className="btn primary" onClick={generateImages}>
                {t('editor.generate')}
              </button>
            </div>
          </div>
        )}

        {step === 'result' && (
          <div className="result">
            <h2>{t('result.title')}</h2>

            <div className="upload-order">
              <h3>{t('result.uploadOrder')}</h3>
              <p>{t('result.orderGuide')}</p>
              <div className="order-numbers">
                {results.map((_, i) => (
                  <span key={i} className="order-number">{i + 1}</span>
                ))}
              </div>
            </div>

            <div className="result-grid">
              {results.map((result) => (
                <div key={result.index} className="result-item">
                  <div className="result-number">{result.index}</div>
                  <img src={result.dataUrl} alt={`Part ${result.index}`} />
                  <button
                    className="btn small"
                    onClick={() => downloadSingle(result)}
                  >
                    {t('result.download')}
                  </button>
                </div>
              ))}
            </div>

            <div className="result-actions">
              <button className="btn primary" onClick={downloadAll}>
                {t('result.downloadAll')}
              </button>
              <button className="btn secondary" onClick={reset}>
                {t('result.newImage')}
              </button>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </main>

      <footer className="footer">
        <p>{t('footer.description')}</p>
      </footer>
    </div>
  );
}

export default App;
