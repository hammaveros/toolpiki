'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type CaseType =
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'toggle'
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'kebab';

const caseOptions: { value: CaseType; label: string }[] = [
  { value: 'upper', label: 'UPPERCASE' },
  { value: 'lower', label: 'lowercase' },
  { value: 'title', label: 'Title Case' },
  { value: 'sentence', label: 'Sentence case' },
  { value: 'toggle', label: 'tOGGLE cASE' },
  { value: 'camel', label: 'camelCase' },
  { value: 'pascal', label: 'PascalCase' },
  { value: 'snake', label: 'snake_case' },
  { value: 'kebab', label: 'kebab-case' },
];

export function CaseConverterEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [selectedCase, setSelectedCase] = useState<CaseType>('upper');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const doConvert = (text: string, type: CaseType): string => {
    switch (type) {
      case 'upper':
        return text.toUpperCase();
      case 'lower':
        return text.toLowerCase();
      case 'title':
        return text.replace(
          /\w\S*/g,
          (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
        );
      case 'sentence':
        return text
          .toLowerCase()
          .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
      case 'toggle':
        return text
          .split('')
          .map((c) =>
            c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()
          )
          .join('');
      case 'camel':
        return text
          .toLowerCase()
          .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase());
      case 'pascal':
        return text
          .toLowerCase()
          .replace(/(^|[^a-zA-Z0-9]+)(.)/g, (_, __, c) => c.toUpperCase());
      case 'snake':
        return text
          .replace(/\s+/g, '_')
          .replace(/([a-z])([A-Z])/g, '$1_$2')
          .toLowerCase();
      case 'kebab':
        return text
          .replace(/\s+/g, '-')
          .replace(/([a-z])([A-Z])/g, '$1-$2')
          .toLowerCase();
      default:
        return text;
    }
  };

  // Auto convert
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!input.trim()) {
      setOutput('');
      return;
    }

    debounceRef.current = setTimeout(() => {
      setOutput(doConvert(input, selectedCase));
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [input, selectedCase]);

  const convertCase = (type: CaseType) => {
    setSelectedCase(type);
    if (input.trim()) {
      setOutput(doConvert(input, type));
    }
  };

  return (
    <div className="space-y-2">
      {/* Input */}
      <div>
        <Textarea
          label="Enter Text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text to convert..."
          rows={5}
        />
      </div>

      {/* Convert buttons */}
      <div className="flex flex-wrap gap-2">
        {caseOptions.map((option) => (
          <Button
            key={option.value}
            variant={selectedCase === option.value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => convertCase(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {/* Output */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Result
          </label>
          {output && <CopyButton text={output} />}
        </div>
        <Textarea
          value={output}
          readOnly
          placeholder="Converted text will appear here."
          rows={5}
          className="bg-gray-50 dark:bg-gray-800/50"
        />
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
          🔤 What Is a Case Converter?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">A case converter transforms text between different letter case formats instantly.</strong>{' '}
          This tool offers nine formats: <strong>UPPERCASE</strong>, <strong>lowercase</strong>, Title Case, Sentence case, tOGGLE cASE,{' '}
          <code className={codeCls}>camelCase</code>, <code className={codeCls}>PascalCase</code>, <code className={codeCls}>snake_case</code>, and <code className={codeCls}>kebab-case</code>.
          Whether you are naming programming variables, formatting titles, building URL slugs,
          or converting API response keys, it handles <strong>everyday case transformations in one place</strong>.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use It
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Type or paste your text into the <strong>Enter Text</strong> box.</li>
          <li>Click one of the case buttons. The converted text appears in the <strong>Result</strong> box right away, and the active button is highlighted.</li>
          <li>Keep editing the input if you like. With a case selected, the result refreshes automatically about 0.3 seconds after you stop typing.</li>
          <li>Press the copy button above the result to put the converted text on your clipboard.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Case Types Explained
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>camelCase:</strong> First word lowercase, subsequent words capitalized. JavaScript/Java variables (e.g., <code className={codeCls}>userName</code>)</li>
          <li><strong>PascalCase:</strong> Every word capitalized. Class names and components (e.g., <code className={codeCls}>UserProfile</code>)</li>
          <li><strong>snake_case:</strong> Words joined by underscores. Python and Ruby (e.g., <code className={codeCls}>user_name</code>)</li>
          <li><strong>kebab-case:</strong> Words joined by hyphens. URLs and CSS classes (e.g., <code className={codeCls}>user-name</code>)</li>
          <li><strong>CONSTANT_CASE:</strong> All uppercase with underscores. Constants (e.g., <code className={codeCls}>MAX_COUNT</code>). There is no dedicated button, but you can get it by converting to snake_case, pasting the result back into the input, and pressing UPPERCASE.</li>
          <li><strong>Title Case:</strong> First letter of each word capitalized. Headings and titles</li>
          <li><strong>Sentence case:</strong> Lowercases everything, then capitalizes the first letter of the text and the first letter after a period, exclamation mark, or question mark (e.g., <code className={codeCls}>HELLO. NICE TO MEET YOU</code> becomes <code className={codeCls}>Hello. Nice to meet you</code>)</li>
          <li><strong>tOGGLE cASE:</strong> Flips every letter, so uppercase becomes lowercase and vice versa. Handy for fixing text typed with Caps Lock on by mistake (e.g., <code className={codeCls}>hELLO wORLD</code> becomes <code className={codeCls}>Hello World</code>)</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔁 One Phrase, Every Case
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Here is what the phrase <code className={codeCls}>user profile image</code> looks like in each format.
          Seeing the results side by side is usually faster than memorizing the rules.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Case</th>
                <th className="text-left py-2 px-2">Result</th>
                <th className="text-left py-2 px-2">Typical use</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">camelCase</td><td className="font-mono">userProfileImage</td><td>JS/Java variables, JSON keys</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">PascalCase</td><td className="font-mono">UserProfileImage</td><td>Classes, React components</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">snake_case</td><td className="font-mono">user_profile_image</td><td>Python variables, database columns</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">kebab-case</td><td className="font-mono">user-profile-image</td><td>URLs, CSS classes, file names</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">CONSTANT_CASE</td><td className="font-mono">USER_PROFILE_IMAGE</td><td>Constants, environment variables</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Title Case</td><td className="font-mono">User Profile Image</td><td>Headings, button labels</td></tr>
              <tr><td className="py-1.5 px-2">UPPERCASE</td><td className="font-mono">USER PROFILE IMAGE</td><td>Emphasis, headers</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How the Conversion Rules Work
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>camelCase and PascalCase</strong> first lowercase the whole text. Any run of characters that are not letters or digits (spaces, <code className={codeCls}>_</code>, <code className={codeCls}>-</code>, dots) is treated as a word break: it is removed and the next character is capitalized. That is why <code className={codeCls}>user_name</code>, <code className={codeCls}>user-name</code>, and <code className={codeCls}>user name</code> all become <code className={codeCls}>userName</code>.</li>
          <li><strong>snake_case and kebab-case</strong> replace spaces with an underscore or hyphen, insert a separator wherever a lowercase letter is followed by an uppercase one, and then lowercase everything. So <code className={codeCls}>userName</code> becomes <code className={codeCls}>user_name</code>.</li>
          <li><strong>Title Case</strong> capitalizes the first letter of every space-separated word and lowercases the rest of that word.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Re-converting camelCase input:</strong> because camelCase and PascalCase start by lowercasing, an existing value like <code className={codeCls}>userName</code> turns into <code className={codeCls}>username</code>. Convert it to snake_case first, then to camelCase or PascalCase.</li>
          <li><strong>Mixed separators:</strong> snake_case does not touch hyphens, and kebab-case does not touch underscores. To turn <code className={codeCls}>user-name</code> into snake_case, go through camelCase first.</li>
          <li><strong>Acronyms:</strong> runs of capital letters are not split. <code className={codeCls}>XMLHttpRequest</code> in snake_case becomes <code className={codeCls}>xmlhttp_request</code>.</li>
          <li><strong>Title Case is simple:</strong> short words such as a, of, and the are capitalized too, and the rest of each word is lowercased, so <code className={codeCls}>iPhone</code> becomes <code className={codeCls}>Iphone</code> and <code className={codeCls}>NASA</code> becomes <code className={codeCls}>Nasa</code>. Style guides like AP or Chicago need manual touch-ups.</li>
          <li><strong>Sentence case lowercases proper nouns</strong> and the pronoun I, so review names before publishing.</li>
          <li><strong>Multi-line input:</strong> in camelCase, PascalCase, snake_case, and kebab-case, line breaks count as separators and the lines merge into one. Convert identifiers one at a time.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌐 Conventions by Language and Context
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Naming case is less a matter of taste and more an agreement within an ecosystem. Breaking it can lead to
          code review comments or to frameworks failing to find a value.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>JavaScript / TypeScript</strong>: camelCase for variables and functions, PascalCase for classes, types, and components, CONSTANT_CASE for constants.</li>
          <li><strong>Python</strong>: snake_case for variables and functions, PascalCase for classes, as described in PEP 8.</li>
          <li><strong>Databases</strong>: snake_case is common for tables and columns. Databases treat identifier case differently, so sticking to lowercase is the safer choice.</li>
          <li><strong>CSS / HTML</strong>: kebab-case for class names and custom attributes. HTML attribute names are case-insensitive, so lowercase with hyphens is the norm.</li>
          <li><strong>URLs</strong>: kebab-case is the usual choice. Underscores can disappear under a link underline and are harder to read.</li>
          <li><strong>Environment variables</strong>: CONSTANT_CASE, which also keeps them visually apart from ordinary shell variables.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          When building an API, you often need to convert at the <strong>boundary between a snake_case backend and a camelCase frontend</strong>.
          Deciding which side does the conversion, and doing it consistently, avoids a lot of confusion.
        </p>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 Quick tip</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          Use <strong>camelCase</strong> for variables, <strong>PascalCase</strong> for classes/types, and <strong>CONSTANT_CASE</strong> for constants. This is the most common convention across modern code styles.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What is the difference between camelCase and PascalCase?',
            answer: 'camelCase starts with a lowercase letter (userName), while PascalCase starts with an uppercase letter (UserName). Use camelCase for variables and PascalCase for classes/types.',
          },
          {
            question: 'Can this handle non-English characters?',
            answer: 'Only letters that have upper and lower forms are changed. UPPERCASE, lowercase, Title, Sentence, and Toggle keep numbers, symbols, and scripts without case (such as CJK characters) as they are. camelCase and PascalCase treat anything other than A-Z and 0-9 as a separator, so those characters can be removed. Use the programming cases with English input.',
          },
          {
            question: 'Should URLs use kebab-case or snake_case?',
            answer: 'kebab-case is the common standard. Underscores can be hidden by link underlines, so hyphens are the more readable way to separate words in a URL.',
          },
          {
            question: 'How should I handle acronyms like ID, URL, or API?',
            answer: "It depends on your team's style. Writing only the first letter in uppercase (userId) is the most widespread approach, while some codebases keep the whole acronym uppercase (userID). Pick one and use it consistently within a project.",
          },
          {
            question: 'Is my text stored anywhere?',
            answer: 'No. The conversion runs entirely in your browser, and your input is not sent to or saved on a server.',
          },
        ]}
      />
    </div>
  );
}
