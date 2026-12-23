'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

interface PickedColor {
  hex: string;
  rgb: { r: number; g: number; b: number };
  position: { x: number; y: number };
}

export function ImageColorPickerEn() {
  const [image, setImage] = useState<string | null>(null);
  const [pickedColors, setPickedColors] = useState<PickedColor[]>([]);
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const handleImageUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result as string);
      setPickedColors([]);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleImageLoad = () => {
    if (!canvasRef.current || !imageRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imageRef.current;

    if (!ctx) return;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0);
  };

  const getColorAtPosition = (e: React.MouseEvent<HTMLImageElement>): PickedColor | null => {
    if (!canvasRef.current || !imageRef.current) return null;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imageRef.current;

    if (!ctx) return null;

    const rect = img.getBoundingClientRect();
    const scaleX = img.naturalWidth / rect.width;
    const scaleY = img.naturalHeight / rect.height;

    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const r = pixel[0];
    const g = pixel[1];
    const b = pixel[2];

    const hex = '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase();

    return {
      hex,
      rgb: { r, g, b },
      position: { x, y },
    };
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    const color = getColorAtPosition(e);
    if (color) {
      setPickedColors((prev) => [color, ...prev.slice(0, 9)]);
    }
  };

  const handleImageHover = (e: React.MouseEvent<HTMLImageElement>) => {
    const color = getColorAtPosition(e);
    setHoveredColor(color?.hex || null);
  };

  const clearColors = () => {
    setPickedColors([]);
  };

  return (
    <div className="space-y-2">
      <FileUpload
        accept="image/*"
        onFileSelect={handleImageUpload}
        label="Upload Image"
        description="Click on the image to extract colors"
      />

      {image && (
        <>
          <Card variant="bordered" className="p-4">
            <div className="relative inline-block">
              <img
                ref={imageRef}
                src={image}
                alt="Color picker"
                className="max-w-full h-auto rounded cursor-crosshair"
                style={{ maxHeight: '400px' }}
                onClick={handleImageClick}
                onMouseMove={handleImageHover}
                onMouseLeave={() => setHoveredColor(null)}
                onLoad={handleImageLoad}
              />
              {hoveredColor && (
                <div className="absolute top-2 right-2 flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-2 rounded shadow">
                  <div
                    className="w-6 h-6 rounded border border-gray-300"
                    style={{ backgroundColor: hoveredColor }}
                  />
                  <span className="font-mono text-sm">{hoveredColor}</span>
                </div>
              )}
            </div>
          </Card>

          <canvas ref={canvasRef} className="hidden" />

          {pickedColors.length > 0 && (
            <>
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Extracted Colors ({pickedColors.length})
                </h3>
                <Button variant="secondary" size="sm" onClick={clearColors}>
                  Clear
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {pickedColors.map((color, index) => (
                  <Card key={index} variant="bordered" className="p-3">
                    <div
                      className="w-full h-16 rounded mb-2"
                      style={{ backgroundColor: color.hex }}
                    />
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-mono text-sm font-medium">{color.hex}</p>
                        <p className="text-xs text-gray-500">
                          rgb({color.rgb.r}, {color.rgb.g}, {color.rgb.b})
                        </p>
                      </div>
                      <CopyButton text={color.hex} size="sm" />
                    </div>
                  </Card>
                ))}
              </div>

              <Card variant="bordered" className="p-4">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Extracted Palette
                </h3>
                <div className="flex rounded overflow-hidden h-12">
                  {pickedColors.map((color, index) => (
                    <div
                      key={index}
                      className="flex-1"
                      style={{ backgroundColor: color.hex }}
                      title={color.hex}
                    />
                  ))}
                </div>
                <div className="mt-2">
                  <CopyButton
                    text={pickedColors.map((c) => c.hex).join(', ')}
                    label="Copy Palette"
                  />
                </div>
              </Card>
            </>
          )}
        </>
      )}

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs text-gray-600 dark:text-gray-400">
        <p>Click anywhere on the image to extract the color at that position.</p>
        <p>Up to 10 colors can be saved.</p>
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
          🖼️ What is Image Color Picker?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Image Color Picker extracts <strong>exact color codes</strong> from any position in an uploaded image.</strong>{' '}
          Preview colors in <strong>real-time</strong> as you hover over the image, then click to save them.
          Save <strong>up to 10 colors</strong> to build a palette, with both <strong>HEX</strong> and <strong>RGB</strong> codes provided.
          Perfect for design reference analysis, brand color extraction, and photo color studies.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 Design Tip</p>
          <p className="text-purple-800 dark:text-purple-300">
            Divide the image into <strong>5 regions</strong> and pick the dominant color from each — you instantly get a balanced <strong>5-color palette</strong>.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Color Extraction Use Cases
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Field</th>
                <th className="text-left py-2 px-2">Application</th>
                <th className="text-left py-2 px-2">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Web Design</td><td>Extract colors from reference images</td><td>Analyze inspiring website palettes</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Branding</td><td>Extract colors from logos/products</td><td>Document brand guidelines</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Photo Editing</td><td>Analyze original photo tones</td><td>Get color correction references</td></tr>
              <tr><td className="py-2 px-2 font-medium">Illustration</td><td>Extract palettes from reference art</td><td>Study and learn color schemes</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Color Extraction Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Pick representative colors</strong>: Extract multiple colors from key areas</li>
          <li><strong>Shadows and highlights</strong>: Extract both light and dark areas of the same object. The pair maps nicely to default and pressed states of a UI button.</li>
          <li><strong>High-resolution images</strong>: Use quality images for more accurate colors. On small thumbnails, anti-aliased edge pixels are blends of two neighboring colors.</li>
          <li><strong>Compression warning</strong>: JPEG compression works on 8x8 pixel blocks and can shift colors slightly, especially near edges. Prefer PNG or lossless WebP when accuracy matters.</li>
          <li><strong>Sample more than once</strong>: Skin tones, skies, and fabric contain noise. Click 3 or 4 nearby spots and compare the values instead of trusting a single pixel.</li>
          <li><strong>Color space awareness</strong>: Know the difference between web sRGB and print CMYK. Highly saturated screen colors may not reproduce exactly in print.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use It (Step by Step)
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Upload an image</strong>: Click the upload area and choose any image your browser can open, such as PNG, JPG, or WebP. Loading a new image clears the previously saved colors.</li>
          <li><strong>Hover to preview</strong>: The cursor turns into a crosshair. As you move over the image, a small badge in the top-right corner shows a swatch and the HEX code of the pixel under the cursor.</li>
          <li><strong>Click to save</strong>: Clicking a spot adds that pixel&apos;s color to the front of the Extracted Colors list. Each card shows the HEX code and the rgb(r, g, b) values.</li>
          <li><strong>Copy a single color</strong>: Use the copy button on any card to put its HEX code on your clipboard.</li>
          <li><strong>Copy the palette</strong>: The Extracted Palette strip lets you compare all saved colors side by side. Copy Palette copies every HEX code as one comma-separated line.</li>
          <li><strong>Start over</strong>: Press Clear to remove all saved colors and sample the same image again.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔬 How the Color Is Read
        </h2>
        <p className="text-sm leading-relaxed">
          When the image loads, it is drawn once onto a hidden canvas at its <strong>original resolution</strong>.
          The preview on screen may be scaled down (for example, to a maximum height of 400px), so the tool converts
          your click position back to the matching pixel in the original image. It then reads the red, green, and blue
          channels of that single pixel, each on a 0 to 255 scale, and writes each channel as two hexadecimal digits.
          For example, R=255, G=87, B=51 becomes FF, 57, 33, which gives <strong>#FF5733</strong>.
        </p>
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-xs border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Format</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Example</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Typical use</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2 font-medium">HEX</td><td className="py-2 px-2 font-mono">#FF5733</td><td className="py-2 px-2">CSS, Figma, brand guideline documents</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2 font-medium">RGB</td><td className="py-2 px-2 font-mono">rgb(255, 87, 51)</td><td className="py-2 px-2">CSS, per-channel input in graphics apps, color math in code</td></tr>
              <tr><td className="py-2 px-2 font-medium">HSL, CMYK, etc.</td><td className="py-2 px-2">Not provided here</td><td className="py-2 px-2">Copy the HEX code and convert it with a separate color converter</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖌️ Real-World Workflows
        </h2>
        <p className="text-sm leading-relaxed">
          A common use is building a <strong>mood board</strong>: take an interior photo you like, sample one color each
          from the walls, furniture, accessories, and lighting, and you have a small palette ready to paste into design
          tool color styles. Film stills and posters are another good source for studying how color schemes are built,
          such as the familiar teal and orange contrast in many movies. Developers often use the tool to grab an exact
          button or background color from a screenshot when matching an existing interface, and writers or marketers use
          it to pull brand colors from a logo file when no style guide is available.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>No transparency</strong>: Only RGB is read and the alpha channel is ignored. Fully transparent areas of a PNG usually come back as #000000, so click on visible pixels.</li>
          <li><strong>Single-pixel sampling</strong>: There is no automatic dominant-color detection or area averaging.</li>
          <li><strong>Not saved between sessions</strong>: Picked colors live only in browser memory and disappear on refresh or when a new image is loaded.</li>
          <li><strong>Hover preview needs a mouse</strong>: On touch devices there is no live preview; tapping a spot saves its color directly.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'The extracted color looks different from the original',
            answer: 'This can happen due to monitor color profiles, image compression, and color space differences. Using a calibrated monitor and lossless images (PNG) will give more accurate results.',
          },
          {
            question: 'Is my image uploaded to a server?',
            answer: 'No, all processing happens locally in your browser. Images are never sent to any server, and data is deleted when you close the page.',
          },
          {
            question: 'Can I extract more than 10 colors?',
            answer: 'When you extract a new color, the oldest one is automatically removed. Use the copy button to save important colors before they are replaced.',
          },
          {
            question: 'Can I get the average color of an area instead of one pixel?',
            answer: 'Not directly. The tool reads the exact pixel you click. For an approximate average, click several nearby spots and average the RGB values yourself, or slightly blur the image in an editor before sampling.',
          },
          {
            question: 'Can I paste the result straight into CSS or Figma?',
            answer: 'Yes. The copied value is a standard #RRGGBB HEX code, which works in CSS properties like color and background-color and in Figma color fields. Copy Palette gives a comma-separated list that is easy to keep in notes or a design doc.',
          },
        ]}
      />
    </div>
  );
}
