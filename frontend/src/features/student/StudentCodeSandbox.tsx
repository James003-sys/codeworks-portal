import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import {
  Play,
  RotateCcw,
  Sparkles,
  Smartphone,
  Tablet,
  Monitor,
  Code2,
  FileCode,
  Eye,
  Info,
  CheckCircle2,
  Copy,
  Terminal,
  Layers,
  ChevronDown,
  Trash2,
} from 'lucide-react';

interface ProjectTemplate {
  label: string;
  category: 'Web (HTML/CSS/JS)' | 'Python STEM';
  desc: string;
  html: string;
  css: string;
  js: string;
  python?: string;
}

const TEMPLATES: Record<string, ProjectTemplate> = {
  webStarter: {
    label: 'HTML, CSS & JavaScript Integrated Card',
    category: 'Web (HTML/CSS/JS)',
    desc: 'Combines semantic HTML structure, CSS Flexbox styling, and JS click interactions.',
    html: `<!-- HTML Structure -->
<div class="card">
  <div class="badge">CBC Web Engineering • Grade 8</div>
  <h1 id="title">Young Innovators Hub</h1>
  <p id="desc">Empowering secondary school students across Kenya with hands-on coding skills.</p>

  <div class="counter-box">
    <span>Community Points:</span>
    <span id="pointsDisplay" class="points-val">0</span>
  </div>

  <div class="button-group">
    <button id="addPointBtn" class="btn primary-btn">Add +10 Points</button>
    <button id="resetPointsBtn" class="btn secondary-btn">Reset</button>
  </div>
</div>`,
    css: `/* CSS Styling (styles.css) */
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: #F8FAFC;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  margin: 0;
  padding: 20px;
  box-sizing: border-box;
}

.card {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 20px;
  padding: 32px;
  max-width: 420px;
  width: 100%;
  box-shadow: 0 15px 35px -10px rgba(5, 150, 105, 0.12);
  text-align: center;
  box-sizing: border-box;
}

.badge {
  display: inline-block;
  padding: 4px 12px;
  background: #ECFDF5;
  color: #047857;
  border: 1px solid #A7F3D0;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 12px;
}

h1 {
  color: #0F172A;
  font-size: 22px;
  margin: 0 0 8px;
}

p {
  color: #64748B;
  font-size: 13px;
  line-height: 1.5;
  margin: 0 0 20px;
}

.counter-box {
  background: #F1F5F9;
  border-radius: 12px;
  padding: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 20px;
}

.points-val {
  color: #059669;
  font-size: 24px;
  font-weight: 900;
}

.button-group {
  display: flex;
  gap: 10px;
}

.btn {
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  border: none;
  transition: all 0.15s ease;
}

.primary-btn {
  background: #059669;
  color: white;
  box-shadow: 0 4px 12px rgba(5, 150, 105, 0.25);
}

.primary-btn:hover {
  background: #047857;
}

.secondary-btn {
  background: #E2E8F0;
  color: #475569;
}

.secondary-btn:hover {
  background: #CBD5E1;
}`,
    js: `// JavaScript Interaction (script.js)
let points = 0;

const pointsDisplay = document.getElementById('pointsDisplay');
const addPointBtn = document.getElementById('addPointBtn');
const resetPointsBtn = document.getElementById('resetPointsBtn');

addPointBtn.addEventListener('click', function() {
  points += 10;
  pointsDisplay.innerText = points;
  console.log("Points updated! Current score: " + points);
});

resetPointsBtn.addEventListener('click', function() {
  points = 0;
  pointsDisplay.innerText = points;
  console.log("Points reset to zero.");
});

console.log("Application initialized successfully. Ready for student interaction!");`,
  },

  htmlHeadingsImages: {
    label: 'HTML5 Semantic Headings & Images Lab',
    category: 'Web (HTML/CSS/JS)',
    desc: 'Focuses on h1-h6 tags, paragraphs, and responsive figure images.',
    html: `<article class="encyclopedia-entry">
  <header>
    <span class="badge">Kenyan Biodiversity Series</span>
    <h1>The African Savannah Elephant</h1>
    <p class="subtitle">Ecosystem engineers of the Tsavo and Amboseli national reserves.</p>
  </header>

  <figure class="featured-media">
    <img
      src="https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=800&q=80"
      alt="A majestic African Elephant family walking across the golden grasses of Amboseli Kenya"
    />
    <figcaption>Family herd migrating through Amboseli under Mount Kilimanjaro.</figcaption>
  </figure>

  <section class="content-body">
    <h2>Why They Are Essential</h2>
    <p>Savannah elephants create pathways through dense woodlands, creating habitats for smaller wildlife species and facilitating seed dispersal across hundreds of kilometers.</p>

    <h3>Key Conservation Highlights</h3>
    <ul>
      <li>Estimated 36,000 elephants in Kenya's protected sanctuaries</li>
      <li>Smart collar GPS tracking powered by solar microcontrollers</li>
      <li>Community conservation partnerships in Samburu and Laikipia</li>
    </ul>
  </section>
</article>`,
    css: `body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: #F8FAFC;
  padding: 24px;
  color: #0F172A;
  line-height: 1.6;
}

.encyclopedia-entry {
  max-width: 600px;
  margin: 0 auto;
  background: white;
  padding: 30px;
  border-radius: 20px;
  border: 1px solid #E2E8F0;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05);
}

.badge {
  background: #ECFDF5;
  color: #059669;
  border: 1px solid #A7F3D0;
  padding: 4px 10px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: bold;
}

h1 {
  font-size: 26px;
  margin: 12px 0 4px;
  color: #064E3B;
}

.subtitle {
  color: #64748B;
  font-size: 14px;
  margin: 0 0 16px;
}

.featured-media {
  margin: 0 0 20px;
}

.featured-media img {
  width: 100%;
  height: 260px;
  object-fit: cover;
  border-radius: 14px;
  display: block;
}

figcaption {
  font-size: 11px;
  color: #64748B;
  margin-top: 6px;
  font-style: italic;
  text-align: center;
}

h2 {
  font-size: 18px;
  border-bottom: 2px solid #E2E8F0;
  padding-bottom: 6px;
  margin-top: 20px;
}

h3 {
  font-size: 15px;
  color: #059669;
}

ul {
  padding-left: 20px;
  color: #475569;
  font-size: 13px;
}`,
    js: `// Interactive image caption click listener
const mediaFigure = document.querySelector('.featured-media');

if (mediaFigure) {
  mediaFigure.addEventListener('click', () => {
    console.log("Elephant figure inspected. Alt description verified for screen readers.");
  });
}
console.log("HTML5 Semantic Document rendered successfully.");`,
  },

  cssFlexGallery: {
    label: 'CSS Modern Flexbox Product Cards',
    category: 'Web (HTML/CSS/JS)',
    desc: 'Responsive CSS Grid & Flexbox product cards with badges and hover animations.',
    html: `<div class="market-container">
  <h2>Menengai Agri-Marketplace</h2>
  <p>Fresh local produce curated by Grade 8 Web Engineering students.</p>

  <div class="product-shelf">
    <div class="card">
      <div class="img-badge">Rift Valley</div>
      <div class="card-icon">MAIZE</div>
      <h3>Fresh Yellow Maize</h3>
      <span class="price">KES 90 / kg</span>
      <button class="buy-btn" onclick="addToBasket('Yellow Maize')">Add to Cart</button>
    </div>

    <div class="card">
      <div class="img-badge">Nakuru Farm</div>
      <div class="card-icon">POTATOES</div>
      <h3>Red Shangi Potatoes</h3>
      <span class="price">KES 140 / kg</span>
      <button class="buy-btn" onclick="addToBasket('Red Shangi Potatoes')">Add to Cart</button>
    </div>

    <div class="card">
      <div class="img-badge">Naivasha</div>
      <div class="card-icon">CARROTS</div>
      <h3>Organic Sweet Carrots</h3>
      <span class="price">KES 70 / bunch</span>
      <button class="buy-btn" onclick="addToBasket('Sweet Carrots')">Add to Cart</button>
    </div>
  </div>
</div>`,
    css: `body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: #F8FAFC;
  padding: 30px;
  margin: 0;
}

.market-container {
  max-width: 800px;
  margin: 0 auto;
}

h2 {
  color: #0F172A;
  margin-bottom: 4px;
}

p {
  color: #64748B;
  font-size: 14px;
  margin-top: 0;
  margin-bottom: 24px;
}

.product-shelf {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.card {
  background: white;
  border: 1px solid #E2E8F0;
  border-radius: 16px;
  padding: 20px;
  flex: 1 1 200px;
  position: relative;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 20px -5px rgba(5, 150, 105, 0.15);
  border-color: #A7F3D0;
}

.img-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #ECFDF5;
  color: #047857;
  font-size: 10px;
  font-weight: bold;
  padding: 2px 8px;
  border-radius: 99px;
}

.card-icon {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: #64748B;
  background: #F1F5F9;
  display: inline-block;
  padding: 6px 12px;
  border-radius: 8px;
  margin-bottom: 12px;
}

h3 {
  margin: 0 0 6px;
  font-size: 16px;
  color: #0F172A;
}

.price {
  font-size: 16px;
  font-weight: 800;
  color: #059669;
  display: block;
  margin-bottom: 14px;
}

.buy-btn {
  width: 100%;
  padding: 10px;
  background: #0F172A;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: bold;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.15s;
}

.buy-btn:hover {
  background: #059669;
}`,
    js: `function addToBasket(product) {
  console.log("Added to order cart: " + product);
  alert("Added " + product + " to your student marketplace order!");
}

console.log("CSS Flexbox Shelf initialized.");`,
  },

  pythonPreview: {
    label: 'Python Computational Algorithm Simulator',
    category: 'Python STEM',
    desc: 'Python computational thinking challenge simulating Rift Valley rainfall datasets.',
    html: `<div class="python-view">
  <h2>Python Computational Thinking Lab</h2>
  <p>Run simulated environmental loops and dataset calculations right in your browser.</p>

  <div class="code-box">
    <div class="top-bar">python3 - m main.py</div>
    <div id="outputWindow" class="terminal-box">
      Click "Execute Python Script" to run the algorithm...
    </div>
  </div>

  <button id="runPyBtn" class="btn">Execute Python Script</button>
</div>`,
    css: `body {
  font-family: system-ui, sans-serif;
  background: #0F172A;
  color: #F8FAFC;
  padding: 30px;
  margin: 0;
  display: flex;
  justify-content: center;
}

.python-view {
  max-width: 500px;
  width: 100%;
}

h2 {
  color: #34D399;
  margin-top: 0;
}

p {
  color: #94A3B8;
  font-size: 13px;
}

.code-box {
  background: #020617;
  border: 1px solid #1E293B;
  border-radius: 14px;
  overflow: hidden;
  margin: 18px 0;
}

.top-bar {
  background: #1E293B;
  padding: 8px 14px;
  font-family: monospace;
  font-size: 11px;
  color: #94A3B8;
}

.terminal-box {
  padding: 16px;
  font-family: monospace;
  font-size: 12px;
  color: #A7F3D0;
  min-height: 120px;
  white-space: pre-wrap;
  line-height: 1.6;
}

.btn {
  background: #10B981;
  color: #020617;
  font-weight: 800;
  border: none;
  padding: 12px 20px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  width: 100%;
}

.btn:hover {
  background: #34D399;
}`,
    js: `const runBtn = document.getElementById('runPyBtn');
const outputWindow = document.getElementById('outputWindow');

runBtn.addEventListener('click', () => {
  outputWindow.innerText = "=== Rift Valley Environmental Sensor ===\\n";
  const readings = [42.5, 68.1, 74.0, 55.3, 89.2];
  let sum = 0;

  readings.forEach((r, idx) => {
    sum += r;
    outputWindow.innerText += "Sensor Day " + (idx + 1) + ": " + r + " mm rainfall\\n";
  });

  const avg = (sum / readings.length).toFixed(1);
  outputWindow.innerText += "\\n--> Average Weekly Rainfall: " + avg + " mm\\n--> CBC Status: Analysis Completed.";
  console.log("Python algorithm executed. Average: " + avg);
});`,
    python: `# Python 3 Source (Upcoming Direct Runtime)
def analyze_rainfall():
    readings = [42.5, 68.1, 74.0, 55.3, 89.2]
    average = sum(readings) / len(readings)
    print(f"Rift Valley 5-Day Rainfall Average: {average:.1f} mm")
    return average

analyze_rainfall()`,
  },
};

export const StudentCodeSandbox: React.FC = () => {
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string>('webStarter');
  const [activeCodeTab, setActiveCodeTab] = useState<'html' | 'css' | 'js' | 'python'>('html');
  const [activeOutputTab, setActiveOutputTab] = useState<'preview' | 'console'>('preview');

  // Multi-Language Code States
  const [htmlCode, setHtmlCode] = useState<string>(TEMPLATES['webStarter'].html);
  const [cssCode, setCssCode] = useState<string>(TEMPLATES['webStarter'].css);
  const [jsCode, setJsCode] = useState<string>(TEMPLATES['webStarter'].js);
  const [pythonCode, setPythonCode] = useState<string>(TEMPLATES['webStarter'].python || '');

  // Console Logs Output Array
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [previewWidth, setPreviewWidth] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);
  const [liveRender, setLiveRender] = useState<boolean>(true);
  const [manualOutput, setManualOutput] = useState<string>('');

  // Handle template selection
  const handleTemplateChange = (key: string) => {
    setSelectedTemplateKey(key);
    const t = TEMPLATES[key];
    setHtmlCode(t.html);
    setCssCode(t.css);
    setJsCode(t.js);
    setPythonCode(t.python || '');
    setConsoleLogs([]);
    if (key === 'pythonPreview') {
      setActiveCodeTab('js');
    } else {
      setActiveCodeTab('html');
    }
  };

  // Build the sandboxed combined HTML output document with console log capture
  const combinedDocument = useMemo(() => {
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    ${cssCode}
  </style>
</head>
<body>
  ${htmlCode}

  <script>
    (function() {
      // Capture student console logs and dispatch to parent window
      const oldLog = console.log;
      const oldWarn = console.warn;
      const oldError = console.error;

      console.log = function(...args) {
        oldLog.apply(console, args);
        window.parent.postMessage({ type: 'CONSOLE_LOG', level: 'info', message: args.join(' ') }, '*');
      };

      console.warn = function(...args) {
        oldWarn.apply(console, args);
        window.parent.postMessage({ type: 'CONSOLE_LOG', level: 'warn', message: args.join(' ') }, '*');
      };

      console.error = function(...args) {
        oldError.apply(console, args);
        window.parent.postMessage({ type: 'CONSOLE_LOG', level: 'error', message: args.join(' ') }, '*');
      };

      window.addEventListener('error', function(e) {
        window.parent.postMessage({ type: 'CONSOLE_LOG', level: 'error', message: e.message }, '*');
      });
    })();

    try {
      ${jsCode}
    } catch (err) {
      console.error(err.message);
    }
  </script>
</body>
</html>`;
  }, [htmlCode, cssCode, jsCode]);

  // Listen to iframe postMessages for Console logs
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'CONSOLE_LOG') {
        const timestamp = new Date().toLocaleTimeString();
        setConsoleLogs((prev) => [
          ...prev,
          `[${timestamp}] ${event.data.level.toUpperCase()}: ${event.data.message}`,
        ]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Update live preview
  useEffect(() => {
    if (liveRender) {
      const timer = setTimeout(() => {
        setManualOutput(combinedDocument);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [combinedDocument, liveRender]);

  const handleManualRun = () => {
    setManualOutput(combinedDocument);
  };

  const handleReset = () => {
    const t = TEMPLATES[selectedTemplateKey];
    setHtmlCode(t.html);
    setCssCode(t.css);
    setJsCode(t.js);
    setPythonCode(t.python || '');
    setConsoleLogs([]);
  };

  const handleCopyActiveCode = () => {
    let text = '';
    if (activeCodeTab === 'html') text = htmlCode;
    else if (activeCodeTab === 'css') text = cssCode;
    else if (activeCodeTab === 'js') text = jsCode;
    else if (activeCodeTab === 'python') text = pythonCode;

    navigator.clipboard.writeText(text);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  const clearConsole = () => {
    setConsoleLogs([]);
  };

  const getPreviewWidthClass = () => {
    switch (previewWidth) {
      case 'mobile':
        return 'max-w-[375px]';
      case 'tablet':
        return 'max-w-[768px]';
      case 'desktop':
      default:
        return 'w-full';
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <PageHeader
        title="Multi-Language Code Sandbox & Instant Preview"
        description="Write and test HTML5, CSS3, and JavaScript simultaneously in real-time. Ready for upcoming languages like Python and SQL. Previews are ephemeral and not saved to the server."
        actions={
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>HTML5 • CSS3 • JavaScript Active</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
              + Python & SQL Extensible
            </span>
          </div>
        }
      />

      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white border border-slate-200/90 rounded-2xl shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Code2 className="w-4 h-4 text-emerald-600" />
            <span>Curriculum Preset:</span>
          </label>
          <select
            value={selectedTemplateKey}
            onChange={(e) => handleTemplateChange(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:border-emerald-600"
          >
            {Object.entries(TEMPLATES).map(([key, item]) => (
              <option key={key} value={key}>
                [{item.category}] {item.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition cursor-pointer"
            title="Reset code to original template"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-slate-600 font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={liveRender}
              onChange={(e) => setLiveRender(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span>Auto-refresh</span>
          </label>

          {!liveRender && (
            <button
              type="button"
              onClick={handleManualRun}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Code</span>
            </button>
          )}

          <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

          {/* Viewport Width Controls */}
          <div className="hidden sm:flex items-center p-0.5 bg-slate-100 rounded-lg text-slate-600">
            <button
              type="button"
              onClick={() => setPreviewWidth('mobile')}
              className={`p-1.5 rounded-md transition ${previewWidth === 'mobile' ? 'bg-white text-emerald-700 shadow-2xs font-bold' : 'hover:text-slate-900'}`}
              title="Mobile View (375px)"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewWidth('tablet')}
              className={`p-1.5 rounded-md transition ${previewWidth === 'tablet' ? 'bg-white text-emerald-700 shadow-2xs font-bold' : 'hover:text-slate-900'}`}
              title="Tablet View (768px)"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewWidth('desktop')}
              className={`p-1.5 rounded-md transition ${previewWidth === 'desktop' ? 'bg-white text-emerald-700 shadow-2xs font-bold' : 'hover:text-slate-900'}`}
              title="Full Width Desktop"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyActiveCode}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
            title="Copy Active Tab Code"
          >
            {copiedNotice ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Editor & Preview Split Workspace */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Multi-Language Editor Pane */}
        <div className="lg:col-span-6 bg-slate-900 rounded-2xl border border-slate-800 shadow-md overflow-hidden flex flex-col h-[620px]">
          {/* Language Selector Tab Bar */}
          <div className="flex items-center justify-between px-3 pt-2 bg-slate-950 border-b border-slate-800">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveCodeTab('html')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition flex items-center gap-1.5 ${
                  activeCodeTab === 'html'
                    ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>index.html</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300">HTML</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCodeTab('css')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition flex items-center gap-1.5 ${
                  activeCodeTab === 'css'
                    ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>styles.css</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-950 text-blue-300">CSS</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCodeTab('js')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition flex items-center gap-1.5 ${
                  activeCodeTab === 'js'
                    ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>script.js</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-950 text-amber-300">JS</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCodeTab('python')}
                className={`px-3 py-2 text-xs font-mono font-bold rounded-t-lg transition flex items-center gap-1.5 ${
                  activeCodeTab === 'python'
                    ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
                title="Python Lab Module"
              >
                <span>main.py</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-950 text-purple-300">PYTHON</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 pb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Ephemeral Scratchpad</span>
            </div>
          </div>

          {/* Active Code Textarea */}
          <div className="flex-1 relative font-mono text-xs">
            {activeCodeTab === 'html' && (
              <textarea
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                spellCheck={false}
                placeholder="<!-- Write your HTML structure here -->"
                className="w-full h-full p-4 bg-transparent text-emerald-100 placeholder-slate-600 focus:outline-none resize-none leading-relaxed font-mono selection:bg-emerald-700 selection:text-white"
              />
            )}

            {activeCodeTab === 'css' && (
              <textarea
                value={cssCode}
                onChange={(e) => setCssCode(e.target.value)}
                spellCheck={false}
                placeholder="/* Write your CSS styling rules here */"
                className="w-full h-full p-4 bg-transparent text-blue-100 placeholder-slate-600 focus:outline-none resize-none leading-relaxed font-mono selection:bg-blue-700 selection:text-white"
              />
            )}

            {activeCodeTab === 'js' && (
              <textarea
                value={jsCode}
                onChange={(e) => setJsCode(e.target.value)}
                spellCheck={false}
                placeholder="// Write your JavaScript interactivity & functions here"
                className="w-full h-full p-4 bg-transparent text-amber-100 placeholder-slate-600 focus:outline-none resize-none leading-relaxed font-mono selection:bg-amber-700 selection:text-white"
              />
            )}

            {activeCodeTab === 'python' && (
              <textarea
                value={pythonCode}
                onChange={(e) => setPythonCode(e.target.value)}
                spellCheck={false}
                placeholder="# Python algorithm scripting (Upcoming Direct Native Execution)"
                className="w-full h-full p-4 bg-transparent text-purple-100 placeholder-slate-600 focus:outline-none resize-none leading-relaxed font-mono selection:bg-purple-700 selection:text-white"
              />
            )}
          </div>

          {/* Bottom Editor Metadata */}
          <div className="px-4 py-2 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-mono">
              Active: <strong>{activeCodeTab.toUpperCase()}</strong> • Combined Web Sandbox
            </span>
            <span className="text-emerald-400 font-semibold">Non-saving preview mode</span>
          </div>
        </div>

        {/* Live Preview & Console Output Pane */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 shadow-md overflow-hidden flex flex-col h-[620px]">
          {/* Output Selector Tab Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveOutputTab('preview')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeOutputTab === 'preview'
                    ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-emerald-500/20'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="w-3.5 h-3.5 text-emerald-600" />
                <span>Live Web Preview</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveOutputTab('console')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeOutputTab === 'console'
                    ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-emerald-500/20'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Terminal className="w-3.5 h-3.5 text-slate-700" />
                <span>JS Console Logs ({consoleLogs.length})</span>
              </button>
            </div>

            {activeOutputTab === 'console' && consoleLogs.length > 0 && (
              <button
                type="button"
                onClick={clearConsole}
                className="text-[11px] font-bold text-slate-500 hover:text-rose-600 transition flex items-center gap-1"
                title="Clear console output"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Rendered Preview Screen */}
          {activeOutputTab === 'preview' ? (
            <div className="flex-1 bg-slate-100/70 p-4 overflow-auto flex justify-center items-start">
              <div className={`h-full transition-all duration-200 w-full ${getPreviewWidthClass()} rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-white`}>
                <iframe
                  title="Combined Code Sandbox Output"
                  srcDoc={manualOutput}
                  sandbox="allow-scripts allow-modals"
                  className="w-full h-full border-none bg-white"
                />
              </div>
            </div>
          ) : (
            /* Built-in Interactive JS Console Screen */
            <div className="flex-1 bg-slate-950 p-4 overflow-y-auto font-mono text-xs text-slate-200 space-y-1.5">
              <div className="pb-2 border-b border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
                <span>Codeworks JavaScript Console Terminal</span>
                <span className="text-emerald-400">Capturing console.log & errors</span>
              </div>

              {consoleLogs.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">
                  No console logs dispatched yet. Use <code>console.log()</code> in script.js to output here!
                </div>
              ) : (
                consoleLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className={`p-1.5 rounded leading-relaxed ${
                      log.includes('ERROR')
                        ? 'bg-rose-950/60 text-rose-300'
                        : log.includes('WARN')
                        ? 'bg-amber-950/60 text-amber-300'
                        : 'text-emerald-300'
                    }`}
                  >
                    {log}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Bottom Preview Status */}
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>HTML5 • CSS3 • JavaScript (ES6+) Integrated</span>
            <span className="text-emerald-600 font-bold">100% Client-Side Render</span>
          </div>
        </div>
      </div>
    </div>
  );
};
