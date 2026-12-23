'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

type QrMode = 'text' | 'wifi' | 'vcard';

interface WifiData {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

interface VcardData {
  name: string;
  phone: string;
  email: string;
  company: string;
  title: string;
  url: string;
}

export function QrGeneratorEn() {
  const [mode, setMode] = useState<QrMode>('text');
  const [textInput, setTextInput] = useState('');
  const [wifiData, setWifiData] = useState<WifiData>({
    ssid: '',
    password: '',
    encryption: 'WPA',
    hidden: false,
  });
  const [vcardData, setVcardData] = useState<VcardData>({
    name: '',
    phone: '',
    email: '',
    company: '',
    title: '',
    url: '',
  });
  const [size, setSize] = useState('200');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate QR data string
  const getQrData = (): string => {
    switch (mode) {
      case 'text':
        return textInput;
      case 'wifi':
        if (!wifiData.ssid) return '';
        // WIFI QR spec: backslash-escape \ ; , : " (backslash first)
        const escapeWifi = (s: string) =>
          s.replace(/\\/g, '\\\\').replace(/([;,:"])/g, '\\$1');
        const hidden = wifiData.hidden ? 'H:true;' : '';
        const pass = wifiData.encryption === 'nopass' ? '' : `P:${escapeWifi(wifiData.password)};`;
        return `WIFI:T:${wifiData.encryption};S:${escapeWifi(wifiData.ssid)};${pass}${hidden};`;
      case 'vcard':
        if (!vcardData.name) return '';
        let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';
        vcard += `FN:${vcardData.name}\n`;
        if (vcardData.phone) vcard += `TEL:${vcardData.phone}\n`;
        if (vcardData.email) vcard += `EMAIL:${vcardData.email}\n`;
        if (vcardData.company) vcard += `ORG:${vcardData.company}\n`;
        if (vcardData.title) vcard += `TITLE:${vcardData.title}\n`;
        if (vcardData.url) vcard += `URL:${vcardData.url}\n`;
        vcard += 'END:VCARD';
        return vcard;
      default:
        return '';
    }
  };

  const qrData = getQrData();

  useEffect(() => {
    if (!qrData) {
      setQrDataUrl('');
      return;
    }

    generateQR(qrData, parseInt(size));
  }, [qrData, size, fgColor, bgColor]);

  const generateQR = (text: string, qrSize: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fg = fgColor.replace('#', '');
    const bg = bgColor.replace('#', '');

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = qrSize;
      canvas.height = qrSize;
      ctx.drawImage(img, 0, 0, qrSize, qrSize);
      setQrDataUrl(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      setQrDataUrl('');
    };
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(text)}&color=${fg}&bgcolor=${bg}`;
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;

    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = qrDataUrl;
    link.click();
  };

  const modeLabels: Record<QrMode, string> = {
    text: 'Text/URL',
    wifi: 'Wi-Fi',
    vcard: 'Contact',
  };

  return (
    <div className="space-y-4">
      {/* Mode Selection Tabs */}
      <Card variant="bordered" className="p-2">
        <div className="flex gap-1">
          {(['text', 'wifi', 'vcard'] as QrMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                mode === m
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {modeLabels[m]}
            </button>
          ))}
        </div>
      </Card>

      {/* Mode-specific Input */}
      <Card variant="bordered" className="p-4">
        {mode === 'text' && (
          <Textarea
            label="QR Code Content"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Enter URL, text, phone number, etc..."
            rows={4}
          />
        )}

        {mode === 'wifi' && (
          <div className="space-y-3">
            <Input
              label="Network Name (SSID)"
              value={wifiData.ssid}
              onChange={(e) => setWifiData({ ...wifiData, ssid: e.target.value })}
              placeholder="Wi-Fi network name"
            />
            <Input
              label="Password"
              type="password"
              value={wifiData.password}
              onChange={(e) => setWifiData({ ...wifiData, password: e.target.value })}
              placeholder="Wi-Fi password"
            />
            <Select
              label="Encryption"
              value={wifiData.encryption}
              onChange={(e) => setWifiData({ ...wifiData, encryption: e.target.value as 'WPA' | 'WEP' | 'nopass' })}
              options={[
                { value: 'WPA', label: 'WPA/WPA2/WPA3' },
                { value: 'WEP', label: 'WEP' },
                { value: 'nopass', label: 'No Password' },
              ]}
            />
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <input
                type="checkbox"
                checked={wifiData.hidden}
                onChange={(e) => setWifiData({ ...wifiData, hidden: e.target.checked })}
                className="rounded"
              />
              Hidden Network
            </label>
          </div>
        )}

        {mode === 'vcard' && (
          <div className="space-y-3">
            <Input
              label="Name *"
              value={vcardData.name}
              onChange={(e) => setVcardData({ ...vcardData, name: e.target.value })}
              placeholder="John Doe"
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Phone"
                value={vcardData.phone}
                onChange={(e) => setVcardData({ ...vcardData, phone: e.target.value })}
                placeholder="+1-234-567-8900"
              />
              <Input
                label="Email"
                type="email"
                value={vcardData.email}
                onChange={(e) => setVcardData({ ...vcardData, email: e.target.value })}
                placeholder="email@example.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Company"
                value={vcardData.company}
                onChange={(e) => setVcardData({ ...vcardData, company: e.target.value })}
                placeholder="Company name"
              />
              <Input
                label="Title"
                value={vcardData.title}
                onChange={(e) => setVcardData({ ...vcardData, title: e.target.value })}
                placeholder="Job title"
              />
            </div>
            <Input
              label="Website"
              value={vcardData.url}
              onChange={(e) => setVcardData({ ...vcardData, url: e.target.value })}
              placeholder="https://example.com"
            />
          </div>
        )}
      </Card>

      {/* Options */}
      <Card variant="bordered" className="p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-36">
            <Select
              label="Size"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              options={[
                { value: '150', label: '150 x 150' },
                { value: '200', label: '200 x 200' },
                { value: '300', label: '300 x 300' },
                { value: '400', label: '400 x 400' },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Foreground
            </label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-12 h-10 rounded cursor-pointer border border-gray-300 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Background
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-12 h-10 rounded cursor-pointer border border-gray-300 dark:border-gray-600"
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setFgColor('#000000');
              setBgColor('#ffffff');
            }}
          >
            Reset Colors
          </Button>
        </div>
      </Card>

      {/* QR Code Result */}
      {qrDataUrl && (
        <Card variant="bordered" className="p-6">
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 rounded-lg" style={{ backgroundColor: bgColor }}>
              <img
                src={qrDataUrl}
                alt="Generated QR Code"
                width={parseInt(size)}
                height={parseInt(size)}
              />
            </div>
            <Button variant="primary" onClick={handleDownload}>
              Download PNG
            </Button>
          </div>
        </Card>
      )}

      {/* Hidden canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Help */}
      <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
        <p>• <strong>Text/URL</strong>: Convert URLs, text, phone numbers into QR codes</p>
        <p>• <strong>Wi-Fi</strong>: Scan to automatically connect to Wi-Fi</p>
        <p>• <strong>Contact</strong>: Scan to save contact information</p>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📱 What is QR Code Generator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">QR Code Generator converts URLs, text, Wi-Fi credentials, and contact info into scannable QR codes.</strong>{' '}
          Perfect for <strong>business cards, posters, product packaging, and store signage</strong>.
          Customize <strong>foreground and background colors</strong>, choose your preferred size, and download as <strong>PNG</strong>.
          <strong>Wi-Fi QR codes</strong> allow automatic connection with a single scan—ideal for sharing guest network access.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">Foreground and background colors need <strong>strong contrast</strong> to scan reliably. Light QR on dark backgrounds can confuse scanners.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 QR Code Modes
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Mode</th>
                <th className="text-left py-2 px-2">Content</th>
                <th className="text-left py-2 px-2">Use Case</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Text/URL</td><td>Websites, text, phone numbers</td><td>Homepage links, coupon codes</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Wi-Fi</td><td>SSID, password, encryption</td><td>Cafe/store Wi-Fi access</td></tr>
              <tr><td className="py-2 px-2 font-medium">Contact (vCard)</td><td>Name, phone, email, company</td><td>Digital business cards</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 QR Code Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Optimal size</strong>: Use 300x300 or larger for printing; smaller sizes may cause scan errors</li>
          <li><strong>High contrast</strong>: Maintain strong contrast between foreground and background colors</li>
          <li><strong>Test first</strong>: Always test with multiple devices before printing</li>
          <li><strong>URL shortening</strong>: Long URLs increase complexity; consider using URL shorteners</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use (Step by Step)
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Pick a mode</strong>: Choose Text/URL, Wi-Fi, or Contact from the tabs at the top.</li>
          <li><strong>Enter your data</strong>: For Text/URL, type or paste the content. For Wi-Fi, fill in the network name (SSID), password, and encryption type, and tick Hidden Network if the network does not broadcast its name. For Contact, the name is required; phone, email, company, title, and website are optional.</li>
          <li><strong>Choose a size</strong>: Select 150, 200, 300, or 400 pixels. Larger sizes are a better starting point for print.</li>
          <li><strong>Adjust colors</strong>: Change the foreground (module) and background colors, or press Reset Colors to return to black on white.</li>
          <li><strong>Test, then download</strong>: The preview updates as you type. Point a phone camera at the screen to confirm it scans, then click Download PNG.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 How QR Codes Work
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          A QR (Quick Response) code is a two-dimensional barcode that stores data in a grid of dark and light squares called modules.
          The three large squares in the corners are finder patterns; they let a camera locate the code and work out its angle from any direction.
          The more data you encode, the more modules the code needs, so the pattern gets denser and each module becomes smaller at the same printed size.
          Under the standard, a single code can hold up to 7,089 numeric digits or 2,953 bytes of binary data, but shorter content is always easier to scan.
        </p>
        <p className="text-sm leading-relaxed mb-3">
          QR codes also include <strong>error correction</strong>, which lets a scanner recover the data even if part of the code is dirty or covered.
          The standard defines four levels. This tool does not offer a setting for the level; the table below is general background.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Level</th>
                <th className="text-left py-2 px-2">Recoverable (approx.)</th>
                <th className="text-left py-2 px-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">L</td><td className="py-2 px-2">about 7%</td><td className="py-2 px-2">Highest data capacity</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">M</td><td className="py-2 px-2">about 15%</td><td className="py-2 px-2">Common balanced choice</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Q</td><td className="py-2 px-2">about 25%</td><td className="py-2 px-2">Surfaces that may get worn or dirty</td></tr>
              <tr><td className="py-2 px-2 font-medium">H</td><td className="py-2 px-2">about 30%</td><td className="py-2 px-2">Most robust, but a denser pattern</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚖️ Static vs Dynamic QR Codes
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          This tool creates <strong>static QR codes</strong>: your content is encoded directly in the image.
          That is different from the dynamic QR codes sold by many subscription services.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Aspect</th>
                <th className="text-left py-2 px-2">Static (this tool)</th>
                <th className="text-left py-2 px-2">Dynamic</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Where data lives</td><td className="py-2 px-2">Inside the QR image itself</td><td className="py-2 px-2">Behind a redirect URL run by the service</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Editing later</td><td className="py-2 px-2">Not possible; create a new code</td><td className="py-2 px-2">Destination can be changed</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Scan analytics</td><td className="py-2 px-2">None</td><td className="py-2 px-2">Often included</td></tr>
              <tr><td className="py-2 px-2 font-medium">Dependency</td><td className="py-2 px-2">None; keeps working once made</td><td className="py-2 px-2">May stop working if the service ends</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🏆 Common Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Guest Wi-Fi</strong>: Post a Wi-Fi code at a cafe, office, or rental so guests can join without typing a long password.</li>
          <li><strong>Business cards and name badges</strong>: A Contact code lets people save your name, phone, and email in one scan.</li>
          <li><strong>Restaurant menus</strong>: Link a table card to an online menu page.</li>
          <li><strong>Flyers and posters</strong>: Send readers straight to an event page, sign-up form, or video.</li>
          <li><strong>Product packaging</strong>: Point to manuals, ingredient lists, or support pages.</li>
          <li><strong>Resumes and portfolios</strong>: Add a code to a printed resume that opens your online portfolio.</li>
          <li><strong>Classroom materials</strong>: Link worksheets to reference videos or extra reading.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 Size and Color Guidelines for Reliable Scanning
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Minimum print size</strong>: Around 2 x 2 cm (0.8 x 0.8 in) for items viewed up close. A common rule of thumb for signs is a code width of about one tenth of the scanning distance.</li>
          <li><strong>Quiet zone</strong>: Leave a clear light margin around the code, ideally about four modules wide. Do not place text or graphics right up against it.</li>
          <li><strong>Safe colors</strong>: Black on white is the most dependable. Dark navy or dark green on a light background usually works too.</li>
          <li><strong>Colors to avoid</strong>: Yellow or pastel foregrounds, and pairs with similar brightness such as red on green.</li>
          <li><strong>Print resolution</strong>: Aim for at least 300 dpi output; stretching a small screen image for print makes the edges blurry.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations and Things to Know
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>External API</strong>: The QR image is requested from an external QR generation API (api.qrserver.com) with your content, then converted to PNG in your browser. Avoid entering secrets you would not want to send to a third party.</li>
          <li><strong>Wi-Fi special characters</strong>: The Wi-Fi QR format uses characters such as semicolons, commas, colons, and backslashes as separators. If your SSID or password contains them, some devices may fail to connect, so always test the code first.</li>
          <li><strong>Contact fields</strong>: Contact codes use the vCard 3.0 format and include only name, phone, email, company, title, and website. Addresses and photos are not included.</li>
          <li><strong>Output format</strong>: Downloads are PNG only, up to 400 x 400 pixels. Very large prints such as banners may look soft when scaled up.</li>
          <li><strong>No edits after printing</strong>: A static code cannot be changed, so double-check links and spelling before a large print run.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why is my Wi-Fi QR code not working?',
            answer: 'Verify that the SSID and password are correct. For hidden networks, check the "Hidden Network" option. Some older devices may not support WPA3 encryption.',
          },
          {
            question: 'Can I change the QR code colors?',
            answer: 'Yes, but ensure sufficient contrast between colors. Dark foreground with light background works best. Light foreground colors may reduce scan reliability.',
          },
          {
            question: 'Where is my generated QR code stored?',
            answer: 'Nothing is saved on this site. The image is fetched from an external QR API and converted to PNG in your browser, so use the download button to keep it. If you close the page, you will need to create it again.',
          },
          {
            question: 'Do QR codes expire?',
            answer: 'Static codes made with this tool have no expiration date. However, if the web page you encoded is deleted or moved, scanning the code will no longer open it, so use a URL you plan to keep for long-lived printed materials.',
          },
          {
            question: 'Do I need a special app to scan it?',
            answer: 'Recent iPhones and most Android phones can read QR codes with the built-in camera app. On older devices that cannot, a QR scanner app will work.',
          },
        ]}
      />
    </div>
  );
}
