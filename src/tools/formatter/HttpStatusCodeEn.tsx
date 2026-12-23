'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

const httpCodes = [
  // 1xx
  { code: 100, name: 'Continue', desc: 'Initial part of request received, continue sending', category: '1xx' },
  { code: 101, name: 'Switching Protocols', desc: 'Server is switching protocols as requested', category: '1xx' },
  // 2xx
  { code: 200, name: 'OK', desc: 'Request succeeded', category: '2xx' },
  { code: 201, name: 'Created', desc: 'Request succeeded, new resource created', category: '2xx' },
  { code: 202, name: 'Accepted', desc: 'Request accepted, processing not complete', category: '2xx' },
  { code: 204, name: 'No Content', desc: 'Request succeeded, no content to return', category: '2xx' },
  { code: 206, name: 'Partial Content', desc: 'Range request succeeded, partial content returned', category: '2xx' },
  // 3xx
  { code: 301, name: 'Moved Permanently', desc: 'Resource has permanently moved to new URL', category: '3xx' },
  { code: 302, name: 'Found', desc: 'Resource temporarily at different URL', category: '3xx' },
  { code: 303, name: 'See Other', desc: 'Response at different URI (use GET)', category: '3xx' },
  { code: 304, name: 'Not Modified', desc: 'Cached version is still valid', category: '3xx' },
  { code: 307, name: 'Temporary Redirect', desc: 'Temporary redirect (preserve method)', category: '3xx' },
  { code: 308, name: 'Permanent Redirect', desc: 'Permanent redirect (preserve method)', category: '3xx' },
  // 4xx
  { code: 400, name: 'Bad Request', desc: 'Invalid request syntax', category: '4xx' },
  { code: 401, name: 'Unauthorized', desc: 'Authentication required', category: '4xx' },
  { code: 403, name: 'Forbidden', desc: 'Access denied', category: '4xx' },
  { code: 404, name: 'Not Found', desc: 'Resource not found', category: '4xx' },
  { code: 405, name: 'Method Not Allowed', desc: 'HTTP method not allowed', category: '4xx' },
  { code: 408, name: 'Request Timeout', desc: 'Request took too long', category: '4xx' },
  { code: 409, name: 'Conflict', desc: 'Request conflicts with current state', category: '4xx' },
  { code: 410, name: 'Gone', desc: 'Resource permanently deleted', category: '4xx' },
  { code: 413, name: 'Payload Too Large', desc: 'Request body is too large', category: '4xx' },
  { code: 414, name: 'URI Too Long', desc: 'URI is too long', category: '4xx' },
  { code: 415, name: 'Unsupported Media Type', desc: 'Media type not supported', category: '4xx' },
  { code: 422, name: 'Unprocessable Entity', desc: 'Request understood but cannot process', category: '4xx' },
  { code: 429, name: 'Too Many Requests', desc: 'Rate limit exceeded', category: '4xx' },
  // 5xx
  { code: 500, name: 'Internal Server Error', desc: 'Server encountered an error', category: '5xx' },
  { code: 501, name: 'Not Implemented', desc: 'Feature not supported', category: '5xx' },
  { code: 502, name: 'Bad Gateway', desc: 'Gateway received invalid response', category: '5xx' },
  { code: 503, name: 'Service Unavailable', desc: 'Service temporarily unavailable', category: '5xx' },
  { code: 504, name: 'Gateway Timeout', desc: 'Gateway timed out', category: '5xx' },
];

const categories = [
  { id: 'all', name: 'All', color: 'gray' },
  { id: '1xx', name: '1xx Info', color: 'blue' },
  { id: '2xx', name: '2xx Success', color: 'green' },
  { id: '3xx', name: '3xx Redirect', color: 'yellow' },
  { id: '4xx', name: '4xx Client Error', color: 'orange' },
  { id: '5xx', name: '5xx Server Error', color: 'red' },
];

export function HttpStatusCodeEn() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredCodes = useMemo(() => {
    return httpCodes.filter((code) => {
      const matchesCategory = selectedCategory === 'all' || code.category === selectedCategory;
      const matchesSearch = search === '' ||
        code.code.toString().includes(search) ||
        code.name.toLowerCase().includes(search.toLowerCase()) ||
        code.desc.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case '1xx': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case '2xx': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case '3xx': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case '4xx': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case '5xx': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4 flex-wrap">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by code or name..."
          className="flex-1 min-w-48 px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
        />
      </div>

      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
              selectedCategory === cat.id
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid gap-2">
        {filteredCodes.map((item) => (
          <Card key={item.code} variant="bordered" className="p-4">
            <div className="flex items-start gap-4">
              <span className={`px-3 py-1 rounded-lg font-mono font-bold ${getCategoryColor(item.category)}`}>
                {item.code}
              </span>
              <div className="flex-1">
                <h3 className="font-medium">{item.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{item.desc}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredCodes.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No results found
        </div>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  const th = 'border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-left font-semibold text-gray-900 dark:text-white';
  const td = 'border border-gray-200 dark:border-gray-700 px-3 py-2 align-top';

  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌐 What are HTTP Status Codes?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">HTTP status codes are 3-digit signals telling you how the server handled a request.</strong>{' '}
          Memorize the first digit and you are halfway done — <strong>1xx</strong> informational, <strong>2xx</strong> success,
          <strong> 3xx</strong> redirect, <strong>4xx</strong> client error, <strong>5xx</strong> server error.
          Their meanings are defined in <strong>RFC 9110 (HTTP Semantics, 2022)</strong>, and the IANA registry lists around sixty codes in total.
          This page consolidates the 31 codes you actually run into while building APIs, running web servers and auditing sites for SEO.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔎 How to Use This Reference
        </h2>
        <ol className="text-sm leading-relaxed space-y-1 list-decimal list-inside">
          <li>Type a <strong>number (e.g. 404)</strong>, a <strong>name (e.g. Gateway)</strong> or a <strong>word from the description (e.g. cache, timeout)</strong> into the search box. The list filters as you type, and matching is case-insensitive.</li>
          <li>Enter just a prefix such as &quot;50&quot; to pull up 500 through 504 together, which makes it easy to compare codes from the same family.</li>
          <li>Use the category buttons to show only 1xx, 2xx, 3xx, 4xx or 5xx codes. The category filter and the search box work together.</li>
          <li>The colored badge on each card marks the class: blue (1xx), green (2xx), yellow (3xx), orange (4xx) and red (5xx), so you can scan the list the same way you would scan a log.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Category Meanings
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
            <span className="font-medium text-blue-700 dark:text-blue-300">1xx Informational</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Request received, continue. Interim responses sent before the final one: 100 Continue answers an Expect: 100-continue header, and 101 is mostly seen during WebSocket upgrades.</p>
          </div>
          <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded">
            <span className="font-medium text-green-700 dark:text-green-300">2xx Success</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Request processed successfully. 200 for most responses, 201 after creating a resource, 202 for queued async work, 204 for success with no body, 206 for Range requests such as video seeking.</p>
          </div>
          <div className="p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
            <span className="font-medium text-yellow-700 dark:text-yellow-300">3xx Redirection</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Further action needed. 301/308 are permanent, 302/307 are temporary. 304 Not Modified is not a move at all: it tells the client its cached copy is still valid.</p>
          </div>
          <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
            <span className="font-medium text-orange-700 dark:text-orange-300">4xx Client Error</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Bad request. Repeating the exact same request will usually fail the same way, so the request itself must change. 429 is the exception: wait and retry.</p>
          </div>
          <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded sm:col-span-2">
            <span className="font-medium text-red-700 dark:text-red-300">5xx Server Error</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Server processing failed. The request may be fine, but the server could not complete it. 500 usually points to an application bug, while 502/503/504 tend to come from proxies, gateways or capacity problems and are often transient.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔀 Easy-to-Confuse Codes Compared
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          These codes look alike but behave differently. Picking the wrong one affects browser behavior, search engine indexing and how your monitoring alerts get categorized.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className={th}>Pair</th>
                <th className={th}>Difference</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={td}><strong>301 vs 302</strong></td>
                <td className={td}>301 is a permanent move, 302 a temporary one. For historical reasons, clients are allowed to change a POST into a GET when following either of them.</td>
              </tr>
              <tr>
                <td className={td}><strong>307 / 308</strong></td>
                <td className={td}>307 (temporary) and 308 (permanent) require the client to repeat the original method and body. Use them instead of 302/301 when moving POST or PUT endpoints. 308 was added by RFC 7538 in 2015.</td>
              </tr>
              <tr>
                <td className={td}><strong>303 See Other</strong></td>
                <td className={td}>Tells the client to fetch the result from another URL with GET. It is the right choice for the Post/Redirect/Get pattern that prevents duplicate form submissions on refresh.</td>
              </tr>
              <tr>
                <td className={td}><strong>401 vs 403</strong></td>
                <td className={td}>401 means credentials are missing or invalid, and the response must include a WWW-Authenticate header. 403 means the server knows who you are but refuses access; sending the same credentials again will not help.</td>
              </tr>
              <tr>
                <td className={td}><strong>500 vs 502</strong></td>
                <td className={td}>500 is an error in the server that produced the response. 502 comes from a gateway such as nginx when the upstream app returned an invalid response or refused the connection.</td>
              </tr>
              <tr>
                <td className={td}><strong>503 vs 504</strong></td>
                <td className={td}>503 means the server is temporarily unable to handle requests (overload or maintenance) and may send Retry-After. 504 means a gateway gave up waiting for the upstream to answer.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Common Status Codes
        </h2>
        <ul className="text-sm leading-relaxed space-y-1 list-disc list-inside">
          <li><strong>200 OK</strong> — Success, the most common response. Still check the body: some APIs return 200 with an error message inside.</li>
          <li><strong>201 Created</strong> — New resource created via POST, ideally with a Location header pointing to it.</li>
          <li><strong>400 Bad Request</strong> — Invalid parameters or body, such as malformed JSON.</li>
          <li><strong>404 Not Found</strong> — Resource not found. Servers may also use it to hide that a resource exists.</li>
          <li><strong>422 Unprocessable Entity</strong> — The syntax is valid but validation failed. RFC 9110 renamed it Unprocessable Content.</li>
          <li><strong>429 Too Many Requests</strong> — Rate limit hit. Honor Retry-After if present, otherwise back off exponentially.</li>
          <li><strong>500 Internal Server Error</strong> — Unhandled server exception. Check the application logs first.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          To see status codes yourself, open the Network tab in your browser developer tools and look at the Status column, or run{' '}
          <code className="px-1 rounded bg-gray-100 dark:bg-gray-800">curl -I</code> to fetch only the headers and{' '}
          <code className="px-1 rounded bg-gray-100 dark:bg-gray-800">curl -IL</code> to follow every hop of a redirect chain.
          For 5xx errors, compare application logs with proxy or load balancer logs to find out which layer actually generated the response.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 Status Codes That Matter for SEO
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>301 / 308</strong> — Use these when a page has moved for good. Search engines treat them as a strong signal that the new URL should become the canonical one, while 302/307 may keep the old URL in the index.</li>
          <li><strong>404 vs 410</strong> — 404 says the page is not there right now; 410 says it was removed on purpose and will not return. Both eventually drop out of the index. Google handles them almost the same way, but 410 states your intent more clearly.</li>
          <li><strong>Soft 404</strong> — A page that displays &quot;not found&quot; content while returning 200. Crawlers may index the empty page and waste crawl budget on it, so missing pages should return a real 404 or 410. Google Search Console reports these separately.</li>
          <li><strong>503 with Retry-After</strong> — During planned maintenance, return 503 rather than 200 so crawlers understand the outage is temporary. Errors that persist for a long time can reduce crawling and lead to pages being dropped.</li>
          <li><strong>Redirect chains</strong> — Hops like A to B to C slow down users and crawlers alike. Point old URLs straight at the final destination.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Can I undo a 301 redirect once it is live?',
            answer: 'You can remove it or change it on the server, but browsers may cache 301 responses, so visitors who already followed it can keep being redirected for a while. Search engines also take time to re-process the change. If you are unsure, test with a 302 first and switch to 301 once the move is final.',
          },
          {
            question: 'Is 304 Not Modified an error?',
            answer: 'No. When a browser sends a conditional request with If-None-Match (ETag) or If-Modified-Since, the server answers 304 to say the resource has not changed and the cached copy can be reused. It has no body, which saves bandwidth. Seeing many 304s in developer tools means caching is working.',
          },
          {
            question: 'What is the difference between 405 and 501?',
            answer: '405 Method Not Allowed means the server recognizes the method but the target resource does not support it, and the response must list allowed methods in an Allow header. 501 Not Implemented means the server does not support the method at all. A blocked PUT on one endpoint should be 405.',
          },
          {
            question: 'Can I create custom status codes?',
            answer: 'Possible but not recommended. Clients and proxies only understand standard codes, so pick the closest standard code and include details such as an errorCode field in the response body. Well-known vendor extensions like 499 (nginx) and 520-527 (Cloudflare) are the exception.',
          },
          {
            question: "Is 418 I'm a teapot a real status code?",
            answer: 'It comes from RFC 2324, an April Fools document published in 1998. It is not part of the HTTP standard, but because it became widely known, RFC 9110 reserves 418 as unused so it will not be assigned another meaning. Avoid it in production responses.',
          },
        ]}
      />
    </div>
  );
}
