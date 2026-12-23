'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

const GRADE_SCALE: Record<string, number> = {
  'A+': 4.0,
  'A': 4.0,
  'A-': 3.7,
  'B+': 3.3,
  'B': 3.0,
  'B-': 2.7,
  'C+': 2.3,
  'C': 2.0,
  'C-': 1.7,
  'D+': 1.3,
  'D': 1.0,
  'D-': 0.7,
  'F': 0.0,
};

interface Course {
  id: string;
  name: string;
  credits: string;
  grade: string;
}

export function GpaCalculator() {
  const [courses, setCourses] = useState<Course[]>([
    { id: '1', name: '', credits: '3', grade: 'A' },
  ]);

  const addCourse = () => {
    setCourses([
      ...courses,
      { id: Date.now().toString(), name: '', credits: '3', grade: 'A' },
    ]);
  };

  const removeCourse = (id: string) => {
    if (courses.length > 1) {
      setCourses(courses.filter((c) => c.id !== id));
    }
  };

  const updateCourse = (id: string, field: keyof Course, value: string) => {
    setCourses(
      courses.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const calculateGPA = () => {
    let totalCredits = 0;
    let totalPoints = 0;

    courses.forEach((course) => {
      const credits = parseFloat(course.credits) || 0;
      const gradePoints = GRADE_SCALE[course.grade] ?? 0;

      totalCredits += credits;
      totalPoints += credits * gradePoints;
    });

    if (totalCredits === 0) return 0;
    return totalPoints / totalCredits;
  };

  const gpa = calculateGPA();
  const totalCredits = courses.reduce((sum, c) => sum + (parseFloat(c.credits) || 0), 0);

  const getGpaColor = (gpa: number) => {
    if (gpa >= 3.7) return 'text-green-600 dark:text-green-400';
    if (gpa >= 3.0) return 'text-blue-600 dark:text-blue-400';
    if (gpa >= 2.0) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getGpaLabel = (gpa: number) => {
    if (gpa >= 3.9) return 'Summa Cum Laude';
    if (gpa >= 3.7) return 'Magna Cum Laude';
    if (gpa >= 3.5) return 'Cum Laude';
    if (gpa >= 3.0) return 'Dean\'s List';
    if (gpa >= 2.0) return 'Good Standing';
    return 'Academic Probation';
  };

  return (
    <div className="space-y-2">
      {/* Courses */}
      <Card variant="bordered" className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            Your Courses
          </h3>
          <Button onClick={addCourse} size="sm">
            + Add Course
          </Button>
        </div>

        <div className="space-y-3">
          {/* Header */}
          <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 dark:text-gray-400">
            <div className="col-span-5">Course Name</div>
            <div className="col-span-2">Credits</div>
            <div className="col-span-3">Grade</div>
            <div className="col-span-2"></div>
          </div>

          {courses.map((course) => (
            <div key={course.id} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-5">
                <input
                  type="text"
                  value={course.name}
                  onChange={(e) => updateCourse(course.id, 'name', e.target.value)}
                  placeholder="Course name"
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              <div className="col-span-2">
                <input
                  type="number"
                  value={course.credits}
                  onChange={(e) => updateCourse(course.id, 'credits', e.target.value)}
                  min="0"
                  max="6"
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              <div className="col-span-3">
                <select
                  value={course.grade}
                  onChange={(e) => updateCourse(course.id, 'grade', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                >
                  {Object.keys(GRADE_SCALE).map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 flex justify-end">
                <button
                  onClick={() => removeCourse(course.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  disabled={courses.length === 1}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Results */}
      <Card variant="bordered" className="p-6">
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            Your GPA
          </p>
          <div className={`text-5xl font-bold mb-2 ${getGpaColor(gpa)}`}>
            {gpa.toFixed(2)}
          </div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {getGpaLabel(gpa)}
          </p>

          <div className="mt-4 flex justify-center gap-6 text-sm text-gray-500 dark:text-gray-400">
            <div>
              <span className="font-medium text-gray-900 dark:text-white">
                {totalCredits}
              </span>{' '}
              Credits
            </div>
            <div>
              <span className="font-medium text-gray-900 dark:text-white">
                {courses.length}
              </span>{' '}
              Courses
            </div>
          </div>

          <div className="mt-4 flex justify-center">
            <CopyButton text={`GPA: ${gpa.toFixed(2)} (${totalCredits} credits)`} />
          </div>
        </div>
      </Card>

      {/* Grade Scale Reference */}
      <Card variant="bordered" className="p-6">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
          Grade Scale Reference
        </h3>
        <div className="grid grid-cols-4 gap-2 text-xs">
          {Object.entries(GRADE_SCALE).map(([grade, points]) => (
            <div
              key={grade}
              className="flex justify-between py-1 px-2 bg-gray-50 dark:bg-gray-800 rounded"
            >
              <span className="font-medium">{grade}</span>
              <span className="text-gray-500">{points.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </Card>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎓 What is GPA Calculator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">GPA Calculator helps students compute their Grade Point Average using the standard 4.0 scale.</strong>{' '}
          Enter your <strong>courses, credit hours, and letter grades</strong> to instantly calculate your cumulative GPA.
          Shows <strong>Latin honors benchmarks</strong> (Summa Cum Laude, Magna Cum Laude, Cum Laude) based on your GPA.
          Perfect for <strong>tracking academic progress, planning course loads, and grad school applications</strong>.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">GPA is <strong>credit-weighted</strong>—a 4-credit course with an A counts twice as much as a 2-credit course with an A.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use This Calculator
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Add a row for each course.</strong> Click &quot;+ Add Course&quot; to create more rows. The first row starts at 3 credits with an A selected.</li>
          <li><strong>Type a course name (optional).</strong> The name is only a label to help you keep track; it does not affect the result.</li>
          <li><strong>Enter the credit hours.</strong> Use the number of credits shown on your transcript or course catalog. Blank or invalid values are treated as 0 credits.</li>
          <li><strong>Pick the letter grade</strong> from A+ down to F. The grade is converted to points using the 4.0 table below.</li>
          <li><strong>Read your GPA.</strong> The result updates instantly, is shown to two decimal places, and comes with total credits, course count, and an honors label. Use the copy button to copy a line like &quot;GPA: 3.22 (13 credits)&quot;.</li>
          <li><strong>Remove a course</strong> with the ✕ button. At least one row always stays on the page.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 Letter Grade to Grade Point Table
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          This calculator uses a common unweighted 4.0 scale with plus and minus grades. Each grade point is multiplied by the course credits to get <strong>quality points</strong>. The last column shows the quality points for a typical 3-credit course.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Letter Grade</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Grade Points</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Quality Points (3 credits)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(GRADE_SCALE).map(([grade, points]) => (
                <tr key={grade} className="border-b border-gray-200 dark:border-gray-800">
                  <td className="py-2 px-2 font-medium">{grade}</td>
                  <td className="py-2 px-2">{points.toFixed(1)}</td>
                  <td className="py-2 px-2">{(points * 3).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 Worked Example: One Semester
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Suppose you took five courses with different credit loads. Multiply each grade point by its credits, add up the quality points, then divide by the total credits.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Course</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Credits</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Grade</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Quality Points</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">English Composition</td><td className="py-2 px-2">3</td><td className="py-2 px-2">A- (3.7)</td><td className="py-2 px-2">11.1</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">Calculus I</td><td className="py-2 px-2">4</td><td className="py-2 px-2">B+ (3.3)</td><td className="py-2 px-2">13.2</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">Chemistry Lab</td><td className="py-2 px-2">1</td><td className="py-2 px-2">A (4.0)</td><td className="py-2 px-2">4.0</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">World History</td><td className="py-2 px-2">3</td><td className="py-2 px-2">B (3.0)</td><td className="py-2 px-2">9.0</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">Intro to Psychology</td><td className="py-2 px-2">2</td><td className="py-2 px-2">C+ (2.3)</td><td className="py-2 px-2">4.6</td></tr>
              <tr className="font-semibold text-gray-900 dark:text-white"><td className="py-2 px-2">Total</td><td className="py-2 px-2">13</td><td className="py-2 px-2">-</td><td className="py-2 px-2">41.9</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          GPA = 41.9 / 13 = 3.223, which the calculator displays as <strong>3.22</strong> with the Dean&apos;s List label. Notice how the 4-credit Calculus grade pulls the average more than the 1-credit lab: a single A in a 1-credit course barely moves the result.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚖️ Weighted vs. Unweighted GPA
        </h2>
        <p className="text-sm leading-relaxed">
          An <strong>unweighted GPA</strong> treats every course the same: an A is 4.0 whether it came from a regular class or an advanced one. A <strong>weighted GPA</strong>, used by many high schools, adds extra points for harder classes, often +0.5 for honors and +1.0 for AP or IB courses, so a top grade can count as 4.5 or 5.0. Exact bonuses vary by school district.
        </p>
        <p className="text-sm leading-relaxed mt-2">
          This tool calculates an <strong>unweighted, credit-weighted</strong> GPA: it weights courses by credit hours, but it does not add honors or AP bonuses, and A+ is capped at 4.0. Most colleges report GPA this way, and many admissions offices recalculate applicants&apos; high school GPAs on an unweighted scale as well.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📚 Calculating Cumulative GPA
        </h2>
        <p className="text-sm leading-relaxed">
          Your <strong>cumulative GPA</strong> covers every graded course across all terms, not just the latest semester. To get it here, enter all of your courses from every term in the same list. Averaging semester GPAs directly gives the wrong answer when terms have different credit loads, because each term must be weighted by its credits.
        </p>
        <p className="text-sm leading-relaxed mt-2">
          This calculator has no field for a previous GPA, so if you only know your past GPA and credits, combine them by hand: multiply the old GPA by the old credits to get past quality points, add the new term&apos;s quality points, and divide by all credits. For example, 30 credits at 3.40 (102 points) plus a 15-credit term at 3.80 (57 points) gives 159 / 45 = <strong>3.53</strong>.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 GPA Scale and Latin Honors
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">GPA Range</th>
                <th className="text-left py-2 px-2">Honor</th>
                <th className="text-left py-2 px-2">Meaning</th>
                <th className="text-left py-2 px-2">Percentile</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">3.9 - 4.0</td><td>Summa Cum Laude</td><td>With highest honor</td><td>Top 1-5%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">3.7 - 3.89</td><td>Magna Cum Laude</td><td>With great honor</td><td>Top 5-10%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">3.5 - 3.69</td><td>Cum Laude</td><td>With honor</td><td>Top 10-15%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">3.0 - 3.49</td><td>Dean&apos;s List</td><td>Academic excellence</td><td>Top 15-30%</td></tr>
              <tr><td className="py-2 px-2 font-medium">2.0 - 2.99</td><td>Good Standing</td><td>Satisfactory progress</td><td>Average</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 GPA Improvement Strategies
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Credit hour impact</strong>: Higher credit courses affect GPA more significantly</li>
          <li><strong>Grade replacement</strong>: Many schools allow retaking courses to replace low grades</li>
          <li><strong>Strategic course selection</strong>: Balance challenging courses with ones you can excel in</li>
          <li><strong>Office hours</strong>: Professors and TAs can help clarify concepts before exams</li>
          <li><strong>Start early</strong>: A cumulative GPA gets harder to move as credits pile up. With 60 credits at 3.0, a perfect 15-credit semester of straight A grades only raises it to 3.20 (240 / 75)</li>
          <li><strong>Run what-if scenarios</strong>: Change the grades in the calculator to see which target grades you need in upcoming courses to reach a specific GPA</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3 text-gray-600 dark:text-gray-400">
          Note: Grading policies differ between schools. Some use a 4.3 scale, some do not use minus grades, and honors cutoffs are set by each institution. Rules for repeated courses, transfer credits, and incomplete grades also vary. Always check your official transcript and registrar policies for the GPA that counts.
        </p>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How is GPA calculated?',
            answer: 'GPA is calculated by multiplying each course grade point by its credit hours, summing all quality points, then dividing by total credit hours. For example: (A in 3-credit = 12 points) + (B in 4-credit = 12 points) = 24 points / 7 credits = 3.43 GPA.',
          },
          {
            question: 'What GPA do I need for graduate school?',
            answer: 'Most graduate programs require a minimum 3.0 GPA. Competitive programs often expect 3.5+. However, admissions also consider GRE scores, research experience, and letters of recommendation.',
          },
          {
            question: 'Does an A+ give more than 4.0 points?',
            answer: 'In the standard 4.0 scale used by most US universities, both A and A+ equal 4.0 points. Some schools use a 4.3 scale where A+ = 4.3, but this is less common.',
          },
          {
            question: 'Should I include Pass/Fail or withdrawn courses?',
            answer: 'Usually not. At most schools, Pass/Fail (P/NP) courses and withdrawals (W) earn credit or appear on the transcript but carry no grade points, so leave them out of the calculator. A failing grade in a regular graded course does count: enter it as F with its credits.',
          },
          {
            question: 'Can I enter fractional credit hours?',
            answer: 'Yes. The credits field accepts decimal values such as 0.5 or 1.5, which is useful for labs, short modules, or quarter-system conversions. A course with 0 credits has no effect on the result.',
          },
        ]}
      />
    </div>
  );
}
