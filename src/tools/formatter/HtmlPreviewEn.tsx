'use client';

import { useState, useRef, useEffect } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type ViewMode = 'split' | 'preview' | 'code';
type DeviceSize = 'mobile' | 'tablet' | 'desktop' | 'full';

const DEVICE_SIZES: Record<DeviceSize, { width: string; label: string }> = {
  mobile: { width: '375px', label: 'Mobile' },
  tablet: { width: '768px', label: 'Tablet' },
  desktop: { width: '1024px', label: 'Desktop' },
  full: { width: '100%', label: 'Full' },
};

const DEFAULT_HTML = `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }
    h1 {
      color: #333;
      border-bottom: 2px solid #3b82f6;
      padding-bottom: 10px;
    }
    .card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 12px;
      margin: 20px 0;
      box-shadow: 0 10px 20px rgba(0,0,0,0.1);
    }
    button {
      background: #3b82f6;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      cursor: pointer;
      transition: transform 0.2s;
    }
    button:hover {
      transform: scale(1.05);
    }
  </style>
</head>
<body>
  <h1>HTML Preview</h1>
  <p>Write HTML, CSS, and JavaScript to see the results in real-time!</p>

  <div class="card">
    <h2>Styled Card</h2>
    <p>A card with CSS gradient and shadow effects.</p>
  </div>

  <button onclick="alert('Clicked!')">Click Me</button>

  <script>
    console.log('HTML Preview loaded!');
  </script>
</body>
</html>`;

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌐 What is HTML Preview?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Write HTML, CSS, and JavaScript and see the result render in real time.</strong>{' '}
          No file saves or browser refreshes — ideal for <strong>prototyping</strong>, teaching, and testing code snippets.
          Preview responsive designs with <strong>mobile (375px), tablet (768px), and desktop (1024px)</strong> viewport presets.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Supported Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Real-time Rendering</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Preview updates instantly as you type</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Responsive Testing</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Switch between mobile/tablet/desktop sizes</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Split View</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">View code and preview side by side</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">JS Execution</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Run JavaScript code in the preview</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Usage Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>Write <strong>HTML/CSS/JS</strong> in a single file to quickly test ideas</li>
          <li>Check layout across different screen sizes before applying <strong>media queries</strong></li>
          <li>Preview <strong>code snippets</strong> before embedding in blogs or documentation</li>
          <li>Debug <strong>CSS animations and transitions</strong> in real-time</li>
          <li>Load external <strong>CDN libraries</strong> via <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">&lt;script&gt;</code> tags for testing</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use HTML Preview
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Click <strong>Load Example</strong> to start from a sample page, or <strong>Clear</strong> to begin with an empty editor.</li>
          <li>Type or paste a full HTML document into the <strong>HTML Code</strong> box. Put CSS inside a <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'<style>'}</code> block and JavaScript inside a <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'<script>'}</code> block.</li>
          <li>Watch the preview pane update with every keystroke. There is no run button to press.</li>
          <li>Choose <strong>Split</strong>, <strong>Code</strong>, or <strong>Preview</strong> to decide how much screen space the editor and the result get.</li>
          <li>Pick <strong>Mobile</strong>, <strong>Tablet</strong>, <strong>Desktop</strong>, or <strong>Full</strong> to resize the preview frame and check how your layout responds.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 Device Presets at a Glance
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Each preset changes the width of the preview frame. Because the frame acts as its own viewport, CSS media queries inside your code are evaluated against that width, not against the width of your browser window.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Preset</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Frame Width</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Good For Checking</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">Mobile</td>
                <td className="px-3 py-2 font-mono">375px</td>
                <td className="px-3 py-2">Single-column layouts, tap target sizes, text wrapping on narrow screens</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">Tablet</td>
                <td className="px-3 py-2 font-mono">768px</td>
                <td className="px-3 py-2">Breakpoints around 768px, two-column grids, navigation changes</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">Desktop</td>
                <td className="px-3 py-2 font-mono">1024px</td>
                <td className="px-3 py-2">Wider layouts and max-width containers (the pane scrolls horizontally if it is narrower)</td>
              </tr>
              <tr>
                <td className="px-3 py-2">Full</td>
                <td className="px-3 py-2 font-mono">100%</td>
                <td className="px-3 py-2">Filling whatever space the preview pane currently has</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How the Preview Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Your code is written into a sandboxed <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'<iframe>'}</code>, a separate document embedded in the page. Every edit rewrites that document from scratch, so the browser parses your HTML, applies your CSS, and runs your scripts again each time. This keeps the result in sync with the editor, but it also means any state created by JavaScript, such as counters, timers, or form input, starts over after each change.
        </p>
        <p className="text-sm leading-relaxed">
          The sandbox allows scripts, dialogs such as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">alert()</code> and <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">confirm()</code>, and form submission. Popups and new windows are not permitted, so links that try to open a new tab will not open one. Everything runs locally in your browser; the code is not sent to a server for rendering.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 Practical Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Learning web basics</strong>: change a tag or a CSS property and see the effect immediately, which makes cause and effect easy to follow.</li>
          <li><strong>Email or widget snippets</strong>: paste a block of markup you received and check how it looks before using it elsewhere.</li>
          <li><strong>Reproducing a bug</strong>: strip a problem down to a minimal page and confirm whether the issue comes from the HTML, the CSS, or the script.</li>
          <li><strong>Quick mockups</strong>: sketch a button, card, or form layout without setting up a project folder or local server.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>There is one editor for the whole document; CSS and JavaScript are not split into separate panels, and there is no syntax highlighting or autocompletion.</li>
          <li>Local files on your computer cannot be referenced by relative paths. Use full URLs for images, stylesheets, and scripts.</li>
          <li>Scripts run with every keystroke, so heavy loops or code that fetches data repeatedly can slow the page down while you type.</li>
          <li>Only paste code you trust. Scripts run in your browser just like on any other web page.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Pro Tip</p>
        <p className="text-blue-800 dark:text-blue-300">
          Code lives in <strong>browser memory only</strong> and is lost on refresh — copy important work beforehand.
          For JS errors, open <strong>F12 DevTools Console</strong> to see messages immediately.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Is my code saved anywhere?',
            answer: 'Code is only kept in browser memory and is not saved. Copy important code manually to preserve it.',
          },
          {
            question: 'How do I check JavaScript errors?',
            answer: 'Open your browser developer tools (F12) and check the Console tab for error messages. You can also use alert() for simple debugging.',
          },
          {
            question: 'Can I use external images or fonts?',
            answer: 'Yes, any external resource with a URL can be used. However, some resources may be restricted due to CORS policies.',
          },
          {
            question: 'Why does my animation or counter restart while I am typing?',
            answer: 'The preview document is rebuilt on every edit, so scripts and CSS animations start again from the beginning. Stop typing and the preview stays as it is.',
          },
          {
            question: 'Can I paste only a fragment instead of a full HTML document?',
            answer: 'Yes. Browsers are forgiving, so a snippet like a single div or a style block plus some markup will still render. A full document with a doctype is still recommended for predictable results.',
          },
        ]}
      />
    </div>
  );
}

export function HtmlPreviewEn() {
  const [code, setCode] = useState(DEFAULT_HTML);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [deviceSize, setDeviceSize] = useState<DeviceSize>('full');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Update iframe
  useEffect(() => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(code);
        doc.close();
      }
    }
  }, [code]);

  const handleReset = () => {
    setCode(DEFAULT_HTML);
  };

  const handleClear = () => {
    setCode('');
  };

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        {/* View Mode */}
        <div className="flex gap-1">
          {(['split', 'code', 'preview'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={cn(
                'px-3 py-1.5 text-sm rounded-lg transition-colors',
                viewMode === mode
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              )}
            >
              {mode === 'split' ? 'Split' : mode === 'code' ? 'Code' : 'Preview'}
            </button>
          ))}
        </div>

        {/* Device Size (only in preview mode) */}
        {viewMode !== 'code' && (
          <div className="flex gap-1">
            {(Object.keys(DEVICE_SIZES) as DeviceSize[]).map((size) => (
              <button
                key={size}
                onClick={() => setDeviceSize(size)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-lg transition-colors',
                  deviceSize === size
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                )}
              >
                {DEVICE_SIZES[size].label}
              </button>
            ))}
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-2">
          <Button onClick={handleReset} variant="secondary" size="sm">
            Load Example
          </Button>
          <Button onClick={handleClear} variant="secondary" size="sm">
            Clear
          </Button>
        </div>
      </div>

      {/* Main Area */}
      <div className={cn(
        'grid gap-4',
        viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
      )}>
        {/* Code Editor */}
        {viewMode !== 'preview' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              HTML Code
            </label>
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={viewMode === 'split' ? 20 : 25}
              className="font-mono text-sm"
              placeholder="<!DOCTYPE html>&#10;<html>&#10;<head>&#10;  <style>/* CSS */</style>&#10;</head>&#10;<body>&#10;  <!-- HTML -->&#10;  <script>// JavaScript</script>&#10;</body>&#10;</html>"
            />
          </div>
        )}

        {/* Preview */}
        {viewMode !== 'code' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Preview {deviceSize !== 'full' && `(${DEVICE_SIZES[deviceSize].width})`}
            </label>
            <div
              className="border border-gray-200 dark:border-gray-700 rounded-lg bg-white overflow-auto"
              style={{
                minHeight: viewMode === 'split' ? '470px' : '500px',
                display: 'flex',
                justifyContent: 'center',
                backgroundColor: '#f5f5f5'
              }}
            >
              <iframe
                ref={iframeRef}
                title="HTML Preview"
                sandbox="allow-scripts allow-same-origin allow-modals allow-forms"
                style={{
                  width: DEVICE_SIZES[deviceSize].width,
                  height: viewMode === 'split' ? '470px' : '500px',
                  border: deviceSize !== 'full' ? '1px solid #ddd' : 'none',
                  backgroundColor: 'white',
                  boxShadow: deviceSize !== 'full' ? '0 4px 6px -1px rgba(0,0,0,0.1)' : 'none',
                }}
              />
            </div>
          </div>
        )}
      </div>

      <SeoContent />
    </div>
  );
}
