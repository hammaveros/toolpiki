'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

const exampleJson = `{
  "store": {
    "name": "My Store",
    "books": [
      { "title": "Book Title 1", "author": "Author 1", "price": 8.95 },
      { "title": "Book Title 2", "author": "Author 2", "price": 12.99 },
      { "title": "Book Title 3", "author": "Author 1", "price": 8.99 }
    ],
    "bicycle": {
      "color": "red",
      "price": 399
    }
  }
}`;

const presetPaths = [
  { path: '$.store.name', desc: 'Store name' },
  { path: '$.store.books', desc: 'All books' },
  { path: '$.store.books[0]', desc: 'First book' },
  { path: '$.store.books[*].title', desc: 'All book titles' },
  { path: '$.store.books[*].price', desc: 'All book prices' },
  { path: '$.store.bicycle.color', desc: 'Bicycle color' },
];

export function JsonPathTesterEn() {
  const [jsonInput, setJsonInput] = useState(exampleJson);
  const [pathInput, setPathInput] = useState('$.store.books[*].title');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState('');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Simple JSONPath implementation
  const evaluateJsonPath = (obj: unknown, path: string): unknown => {
    if (!path.startsWith('$')) throw new Error('Path must start with $');

    const tokens = path.slice(1).split(/\.|\[/).filter(Boolean);
    let current: unknown = obj;

    for (let i = 0; i < tokens.length; i++) {
      let token = tokens[i].replace(/\]$/, '');

      if (current === null || current === undefined) {
        return undefined;
      }

      // Array index
      if (/^\d+$/.test(token)) {
        if (!Array.isArray(current)) throw new Error(`${token} is not an array`);
        current = current[parseInt(token)];
      }
      // Wildcard
      else if (token === '*') {
        if (!Array.isArray(current)) throw new Error('* can only be used with arrays');
        // Process remaining path
        const remainingPath = '$.' + tokens.slice(i + 1).join('.');
        if (tokens.length > i + 1) {
          return current.map(item => evaluateJsonPath(item, remainingPath));
        }
        return current;
      }
      // Regular key
      else {
        if (typeof current !== 'object' || current === null) {
          throw new Error(`Cannot access ${token}`);
        }
        current = (current as Record<string, unknown>)[token];
      }
    }

    return current;
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      if (!jsonInput.trim() || !pathInput.trim()) {
        setResult('');
        setError('');
        return;
      }

      try {
        const json = JSON.parse(jsonInput);
        const pathResult = evaluateJsonPath(json, pathInput);
        setResult(JSON.stringify(pathResult, null, 2));
        setError('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error occurred');
        setResult('');
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [jsonInput, pathInput]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="flex flex-col">
          <Textarea
            label="JSON Data"
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder="Enter JSON data..."
            rows={15}
            className="font-mono text-sm"
          />
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => setJsonInput(exampleJson)}
          >
            Load Example
          </Button>
        </div>

        <div className="flex flex-col space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              JSONPath Expression
            </label>
            <input
              type="text"
              value={pathInput}
              onChange={(e) => setPathInput(e.target.value)}
              className="w-full px-3 py-2 font-mono border rounded-lg dark:bg-gray-800 dark:border-gray-700"
              placeholder="$.store.books[*].title"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {presetPaths.map((preset) => (
              <Button
                key={preset.path}
                variant={pathInput === preset.path ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setPathInput(preset.path)}
                title={preset.desc}
              >
                {preset.path}
              </Button>
            ))}
          </div>

          {error ? (
            <Card variant="bordered" className="p-4 bg-red-50 dark:bg-red-900/20">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </Card>
          ) : result ? (
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Result
                </label>
                <CopyButton text={result} />
              </div>
              <Textarea
                value={result}
                readOnly
                rows={10}
                className="font-mono text-sm bg-gray-50 dark:bg-gray-800/50"
              />
            </div>
          ) : null}
        </div>
      </div>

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
          🔍 Pluck Values Out of Deep JSON
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">JSONPath is a tiny query language for JSON — like XPath for XML.</strong>{' '}
          One expression such as <code className={codeCls}>{'$.data.users[*].email'}</code> pulls every email out of a nested API response without writing a loop.
          Results refresh automatically about <strong>300ms after you stop typing</strong>, and <strong>everything runs locally in your browser</strong>, so tokens and personal data in your payload never leave the page.
          The basic path expressions you verify here look almost the same in JSONPath libraries such as jsonpath-ng (Python) and Jayway JsonPath (Java/Spring).
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use It
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Paste your JSON</strong> — Drop an API response or config file into the left panel. Want to learn the syntax first? Click <strong>Load Example</strong> to get a small bookstore sample.</li>
          <li><strong>Write a path</strong> — Type an expression starting with <code className={codeCls}>{'$'}</code> in the JSONPath Expression field, or click one of the six preset buttons to fill in a common path.</li>
          <li><strong>Read the result</strong> — Matches are shown as pretty-printed JSON (2-space indent). If the JSON is invalid or the path does not fit the structure, a red error message appears instead.</li>
          <li><strong>Copy</strong> — Use the copy button above the result panel to grab the extracted value for your test code or docs.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 JSONPath Syntax Essentials
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">Expression</th>
                <th className="text-left py-2 px-2">Description</th>
                <th className="text-left py-2 px-2">Example</th>
                <th className="text-left py-2 px-2">This tool</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'$'}</td><td className="py-2 px-2">Root object</td><td className="py-2 px-2 font-mono">{'$'}</td><td className="py-2 px-2">Supported</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'.key'}</td><td className="py-2 px-2">Property access</td><td className="py-2 px-2 font-mono">{'$.store.name'}</td><td className="py-2 px-2">Supported</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'[n]'}</td><td className="py-2 px-2">Array index (0-based)</td><td className="py-2 px-2 font-mono">{'$.store.books[0]'}</td><td className="py-2 px-2">Supported</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'[*]'}</td><td className="py-2 px-2">All array elements</td><td className="py-2 px-2 font-mono">{'$.store.books[*].title'}</td><td className="py-2 px-2">Supported (arrays only)</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'..'}</td><td className="py-2 px-2">Recursive descent</td><td className="py-2 px-2 font-mono">{'$..price'}</td><td className="py-2 px-2">Not supported</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{"['key']"}</td><td className="py-2 px-2">Bracket notation</td><td className="py-2 px-2 font-mono">{"$['user-name']"}</td><td className="py-2 px-2">Not supported</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'[a:b]'}</td><td className="py-2 px-2">Array slice</td><td className="py-2 px-2 font-mono">{'$.books[0:2]'}</td><td className="py-2 px-2">Not supported</td></tr>
              <tr><td className="py-2 px-2 font-mono">{'[?()]'}</td><td className="py-2 px-2">Filter expression</td><td className="py-2 px-2 font-mono">{'$.books[?(@.price < 10)]'}</td><td className="py-2 px-2">Not supported</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          The top four rows (root, dot notation, numeric index, and array wildcard) are what the built-in engine evaluates. The bottom four are common extensions found in full JSONPath libraries and are listed here for reference.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How a Path Gets Evaluated
        </h2>
        <p className="text-sm leading-relaxed">
          The engine strips the leading <code className={codeCls}>{'$'}</code>, splits the rest on dots and opening brackets, and then walks down from the root one token at a time.
          A numeric token is treated as an array index, <code className={codeCls}>{'*'}</code> means &quot;apply the rest of the path to every element of this array,&quot; and anything else is looked up as an object key.
          With the example data, <code className={codeCls}>{'$.store.books[*].price'}</code> moves into store, then books, then reads price from each of the three books and returns <code className={codeCls}>{'[8.95, 12.99, 8.99]'}</code>.
          If you use the wildcard twice (an array of arrays), the output is nested the same way: an array of arrays.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ Where It Pays Off
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Paginated REST responses</strong> — <span className="font-mono">{'$.data.items[*].id'}</span> gives you every ID on the page in one shot.</li>
          <li><strong>Postman / Insomnia tests</strong> — Validate that the path you plan to use in an assertion resolves to the right node before committing the test.</li>
          <li><strong>kubectl scripting</strong> — Prototype a path against <span className="font-mono">kubectl get -o json</span> output before moving it into <span className="font-mono">-o jsonpath=...</span> (kubectl templates wrap expressions in curly braces, so the notation differs slightly).</li>
          <li><strong>Elasticsearch / OpenSearch responses</strong> — <span className="font-mono">{'$.hits.hits[*]._source'}</span> isolates the documents.</li>
          <li><strong>GraphQL response inspection</strong> — Drill into nested <span className="font-mono">{'$.data.viewer.repositories'}</span> structures fast.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Pitfall-Avoidance Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>Every path must start with <code className={codeCls}>{'$'}</code>. Leave it out and you will see the error &quot;Path must start with $&quot;.</li>
          <li>If the result panel does not appear at all, the value most likely does not exist: a <strong>typo in a key</strong> or an <strong>index out of range</strong>. Remove segments from the end one by one to find where the path breaks.</li>
          <li>When a wildcard walks over elements that are missing the requested key, those positions show up as <code className={codeCls}>{'null'}</code>, which is a handy way to spot inconsistent records.</li>
          <li><code className={codeCls}>{'[*]'}</code> only works on arrays. Using it on an object triggers &quot;* can only be used with arrays&quot;.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>This is a <strong>lightweight implementation</strong> meant for learning and quick checks. It does not handle recursive descent, bracket-quoted keys, slices, negative indices, or filters.</li>
          <li>Keys that contain a dot or a bracket character can be split incorrectly, so such values may not be reachable.</li>
          <li>JSONPath implementations differ in small details. For production code, confirm the final expression against the documentation of the library you actually use.</li>
          <li>Input must be strict JSON. Comments or trailing commas cause a parse error.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Real-World Use</p>
        <p className="text-blue-800 dark:text-blue-300">
          Paths validated here are a solid starting point for <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-xs font-mono">kubectl get -o jsonpath=</code>, Postman <strong>Tests scripts</strong>,
          and <strong>Elasticsearch _source</strong> extraction. Adjust the notation to the target tool and you are set, with far less trial-and-error.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'JSONPath vs JSON Pointer (RFC 6901) — when do I use which?',
            answer: 'JSON Pointer addresses exactly one node with a path like /store/books/0/title and is the right choice for JSON Patch (RFC 6902) or schema $refs. JSONPath is a query language: wildcards, recursion, filters. Use Pointer for precise referencing, JSONPath for extraction and search.',
          },
          {
            question: 'Are filter expressions like ?(@.price > 10) supported?',
            answer: 'No. This tool focuses on the core syntax: property access, array index, and the array wildcard. For filters, slices, recursive descent, or script expressions, use a complete library such as jsonpath-plus, or a tool like jq.',
          },
          {
            question: 'The result is an array — how do I get a single value?',
            answer: 'The wildcard can match many elements, so the result is wrapped in an array. Replace [*] with an explicit index such as [0], and narrow the path with property names, so only one node resolves.',
          },
          {
            question: 'How do I find a key anywhere in a deeply nested object?',
            answer: 'In full JSONPath libraries, recursive descent ($..id) collects every id regardless of depth. This tool does not support recursive descent, so follow the structure explicitly instead, for example $.data.items[*].id.',
          },
          {
            question: 'Is the JSON I paste stored anywhere?',
            answer: 'No. Parsing and path evaluation run entirely in your browser with JavaScript, and nothing is sent to a server. Reloading the page resets the input to the example data.',
          },
        ]}
      />
    </div>
  );
}
