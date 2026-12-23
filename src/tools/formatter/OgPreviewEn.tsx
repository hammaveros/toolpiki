'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

interface OgData {
  title: string;
  description: string;
  image: string;
  url: string;
  siteName: string;
  type: string;
}

export function OgPreviewEn() {
  const [og, setOg] = useState<OgData>({
    title: 'My Website Title',
    description: 'A brief description of your website. This text appears when shared on social media.',
    image: 'https://placehold.co/1200x630/3b82f6/ffffff?text=OG+Image',
    url: 'https://example.com',
    siteName: 'My Website',
    type: 'website',
  });

  const updateOg = (key: keyof OgData, value: string) => {
    setOg(prev => ({ ...prev, [key]: value }));
  };

  const metaTags = `<meta property="og:title" content="${og.title}" />
<meta property="og:description" content="${og.description}" />
<meta property="og:image" content="${og.image}" />
<meta property="og:url" content="${og.url}" />
<meta property="og:site_name" content="${og.siteName}" />
<meta property="og:type" content="${og.type}" />

<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${og.title}" />
<meta name="twitter:description" content="${og.description}" />
<meta name="twitter:image" content="${og.image}" />`;

  return (
    <div className="space-y-6">
      {/* Input Fields */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">OG Tag Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:title</label>
            <input
              type="text"
              value={og.title}
              onChange={(e) => updateOg('title', e.target.value)}
              placeholder="Page title"
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:site_name</label>
            <input
              type="text"
              value={og.siteName}
              onChange={(e) => updateOg('siteName', e.target.value)}
              placeholder="Site name"
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:description</label>
            <textarea
              value={og.description}
              onChange={(e) => updateOg('description', e.target.value)}
              placeholder="Page description"
              rows={2}
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700 resize-none"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:image (URL)</label>
            <input
              type="text"
              value={og.image}
              onChange={(e) => updateOg('image', e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:url</label>
            <input
              type="text"
              value={og.url}
              onChange={(e) => updateOg('url', e.target.value)}
              placeholder="https://example.com/page"
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:type</label>
            <select
              value={og.type}
              onChange={(e) => updateOg('type', e.target.value)}
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            >
              <option value="website">website</option>
              <option value="article">article</option>
              <option value="product">product</option>
              <option value="profile">profile</option>
              <option value="video.other">video</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Previews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* LinkedIn */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <span className="text-blue-700">💼</span> LinkedIn
          </h3>
          <div className="bg-[#f3f2ef] p-3 rounded-lg">
            <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
              {og.image && (
                <div className="aspect-[1.91/1] bg-gray-100">
                  <img
                    src={og.image}
                    alt="OG Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
              )}
              <div className="p-3">
                <p className="text-sm font-semibold text-gray-900 line-clamp-2">{og.title}</p>
                <p className="text-xs text-gray-500 mt-1">{new URL(og.url || 'https://example.com').hostname}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Facebook */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <span className="text-blue-600">📘</span> Facebook
          </h3>
          <div className="bg-[#f0f2f5] p-3 rounded-lg">
            <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
              {og.image && (
                <div className="aspect-[1.91/1] bg-gray-100">
                  <img
                    src={og.image}
                    alt="OG Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
              )}
              <div className="p-3 bg-[#f0f2f5]">
                <p className="text-xs text-gray-500 uppercase">{new URL(og.url || 'https://example.com').hostname}</p>
                <p className="text-sm font-semibold text-[#1d2129] mt-1 line-clamp-2">{og.title}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-1">{og.description}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Twitter/X */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <span>𝕏</span> Twitter/X
          </h3>
          <div className="bg-black p-3 rounded-lg">
            <div className="bg-black rounded-xl overflow-hidden border border-gray-800">
              {og.image && (
                <div className="aspect-[2/1] bg-gray-900">
                  <img
                    src={og.image}
                    alt="OG Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
              )}
              <div className="p-3">
                <p className="text-sm text-white line-clamp-2">{og.title}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{og.description}</p>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <span>🔗</span> {new URL(og.url || 'https://example.com').hostname}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Meta Tags Output */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Meta Tags Code</h3>
          <CopyButton text={metaTags} />
        </div>
        <pre className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs font-mono overflow-x-auto whitespace-pre-wrap">
          {metaTags}
        </pre>
      </Card>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  const codeCls = 'px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono';
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📱 What is OG Preview?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Open Graph tags control the thumbnail card that appears when a URL is shared on social.</strong>{' '}
          Enter <code className={codeCls}>og:title</code>, <code className={codeCls}>og:description</code>, <code className={codeCls}>og:image</code>, <code className={codeCls}>og:url</code> and see live previews for <strong>Facebook, X (Twitter), and LinkedIn</strong>.
          Generated meta-tag code is ready to paste straight into your <code className={codeCls}>&lt;head&gt;</code>. Everything runs in your browser; nothing you type is sent to a server.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How Open Graph Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The Open Graph protocol was introduced by Facebook as a way for a web page to describe itself: &quot;if someone shares me, use this title, this summary, and this image.&quot;
          When a link is pasted into a social network or messaging app, that service&apos;s server (a crawler) downloads the HTML of the URL, reads the og meta tags inside the <code className={codeCls}>&lt;head&gt;</code>, and builds the card from them.
        </p>
        <p className="text-sm leading-relaxed">
          The key detail is that this happens <strong>on the platform&apos;s server, not in a visitor&apos;s browser</strong>. If your tags are only added after client-side JavaScript runs, many crawlers will never see them.
          Pages behind a login, or pages that block crawlers, can also produce empty cards. Tags that are present in server-rendered or statically generated HTML are the most reliable.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use This Tool
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Fill in og:title and og:site_name</strong> — the headline of the card and the name of your site.</li>
          <li><strong>Write og:description</strong> — a one- or two-line summary. Watch where each preview cuts it off with an ellipsis.</li>
          <li><strong>Paste an og:image URL</strong> — use the full address of an image that is already hosted. If the image cannot be loaded, the image area is hidden in the previews.</li>
          <li><strong>Set og:url and og:type</strong> — the domain from og:url is shown on each card. og:type can be website, article, product, profile, or video.</li>
          <li><strong>Compare and copy</strong> — review the LinkedIn, Facebook, and X cards side by side, refine the wording, then use the copy button to grab the meta tags for your page&apos;s <code className={codeCls}>&lt;head&gt;</code>.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Key OG Tags
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Tag</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Description</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Recommended</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:title</td><td>Page title</td><td>Under 60 chars</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:description</td><td>Page description</td><td>Under 160 chars</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:image</td><td>Preview image</td><td>1200×630px</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:url</td><td>Canonical URL</td><td>Absolute path</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:type</td><td>Content type</td><td>website, article, etc.</td></tr>
              <tr><td className="py-2 px-2 font-mono">og:site_name</td><td>Site or brand name</td><td>Short brand name</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          The character counts are common rules of thumb rather than official limits. Where text is actually truncated depends on the platform and on the width of the screen.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧾 What the Generated Code Looks Like
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The tool outputs six og tags plus four twitter tags for X. The twitter:card value is fixed to <code className={codeCls}>summary_large_image</code> (the large image card),
          and twitter:title, twitter:description, and twitter:image reuse the same values as the og tags. For a blog post, part of the output might look like this:
        </p>
        <pre className="p-3 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg text-xs font-mono overflow-x-auto whitespace-pre-wrap">
          {'<meta property="og:title" content="Weekend Camping Checklist" />\n<meta property="og:type" content="article" />\n<meta property="og:image" content="https://example.com/og/camping.jpg" />\n<meta name="twitter:card" content="summary_large_image" />'}
        </pre>
        <p className="text-sm leading-relaxed mt-3">
          Note that og tags use the <code className={codeCls}>property</code> attribute while twitter tags use <code className={codeCls}>name</code>. The copied code already handles this difference for you.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 OG Image Optimization Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Recommended size</strong> — <strong>1200×630px</strong> (1.91:1 ratio), a widely supported size across major platforms. Square images often get cropped at the top and bottom.</li>
          <li><strong>File format</strong> — JPG or PNG. JPG is usually smaller for photos; PNG keeps sharp edges for text and logos.</li>
          <li><strong>File size</strong> — Under 5MB, ideally <strong>under 1MB</strong> so crawlers fetch it quickly.</li>
          <li><strong>Center important content</strong> — Crop areas vary by platform. In this tool the X preview uses a 2:1 frame while the others use 1.91:1, so you can see what gets trimmed.</li>
          <li><strong>Keep text overlay light</strong> — The old &quot;under 20% text&quot; rule came from Facebook ads and is no longer enforced, but short, large text still reads better in small thumbnails.</li>
          <li><strong>Add og:image:width and og:image:height</strong> if you can. Some platforms use them to lay out the card before the image finishes loading. The generated code does not include them, so add them manually if needed.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
        <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Cache Trap</p>
        <p className="text-amber-800 dark:text-amber-300">
          Updated OG tags will not appear right away — Facebook, X, and LinkedIn <strong>cache</strong> the previous values for a while.
          You can force a refresh with the <strong>Facebook Sharing Debugger</strong> or the <strong>LinkedIn Post Inspector</strong>. X offers fewer refresh options, so you may need to wait for it to re-crawl the page.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💬 Platform Differences in the Preview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium text-gray-900 dark:text-white mb-1">LinkedIn</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">The preview shows the image, the title, and the domain. The description is not shown, so the title has to carry the message on its own.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium text-gray-900 dark:text-white mb-1">Facebook</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">The domain appears in uppercase above the title, and the description is limited to a single line. Use Sharing Debugger and &quot;Scrape Again&quot; after changes.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium text-gray-900 dark:text-white mb-1">X (Twitter)</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">twitter:card decides the layout: summary_large_image gives a big card, summary a small one. This tool previews the large card.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💼 Practical Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Pre-launch copy check</strong> — before publishing a landing page or campaign page, see whether the title wraps awkwardly or the description is too long.</li>
          <li><strong>Comparing thumbnail drafts</strong> — swap in different image URLs from your designer and see which one survives the crop on each card.</li>
          <li><strong>Handing off to developers</strong> — marketers and content writers can iterate on wording visually and pass the final meta tags straight to the dev team.</li>
          <li><strong>Starter template</strong> — quickly produce a baseline set of og and twitter tags for a static site, blog theme, or documentation page.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 Limitations to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>The cards are a <strong>simulation</strong> based on what you type. The tool does not crawl a live URL, and it cannot mirror every platform redesign or device-specific layout.</li>
          <li>Your input is inserted into the code as-is. If a title or description contains a double quote (&quot;), replace it with <code className={codeCls}>&amp;quot;</code> or use a different quote character so the attribute does not break.</li>
          <li>og:url is used here only to display the domain. On a real site, set it to the same value as the page&apos;s canonical URL.</li>
          <li>After deploying, do a final check with each platform&apos;s official debugger or by sharing the link for real.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why does the preview not change after updating OG tags?',
            answer: 'Platforms cache OG information. Use the Facebook Sharing Debugger or the LinkedIn Post Inspector to fetch the page again and see your updates.',
          },
          {
            question: 'Does og:image need to be an absolute URL?',
            answer: 'Yes, relative paths are often not resolved by crawlers. Use a full URL starting with https://, and make sure the image is publicly accessible without a login.',
          },
          {
            question: 'Should I include both Twitter Cards and OG tags?',
            answer: 'X reads OG tags as a fallback but prioritizes its own twitter: tags when present. Including both gives the most predictable result, and this tool generates both sets.',
          },
          {
            question: 'Can I generate a different OG image for every page?',
            answer: 'Yes. In Next.js you can use app/opengraph-image.tsx or @vercel/og, and in other stacks libraries such as satori are commonly used. This tool is for previewing an image URL you already have.',
          },
          {
            question: 'Why is my image not showing in the preview?',
            answer: 'If your browser cannot load the image URL, the image area is hidden. Check for typos, private storage, or hotlink protection. Opening the URL directly in a new tab should display the image.',
          },
        ]}
      />
    </div>
  );
}
