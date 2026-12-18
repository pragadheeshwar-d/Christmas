import bcrypt from 'bcryptjs';
import { prisma } from './prisma.js';
import { env } from '../config/env.js';
import { ensureRegistrationEmailTemplate } from '../email/email.service.js';

interface SeedQuestion {
  prompt: string;
  codeSnippet?: string;
  marks: number;
  isTieBreak?: boolean;
  options: { label: string; isCorrect: boolean }[];
}

const PROGRAMMING_QUESTIONS: SeedQuestion[] = [
  {
    prompt: 'Which data structure operates strictly on a Last-In, First-Out (LIFO) principle?',
    marks: 1,
    options: [
      { label: 'Stack', isCorrect: true },
      { label: 'Queue', isCorrect: false },
      { label: 'Priority Queue', isCorrect: false },
      { label: 'Hash Table', isCorrect: false },
    ],
  },
  {
    prompt: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
    marks: 1,
    options: [
      { label: 'O(log n)', isCorrect: true },
      { label: 'O(n)', isCorrect: false },
      { label: 'O(n log n)', isCorrect: false },
      { label: 'O(1)', isCorrect: false },
    ],
  },
  {
    prompt: 'In HTTP, which status code indicates that the request was valid but the server is refusing action due to insufficient permissions?',
    marks: 1,
    options: [
      { label: '403 Forbidden', isCorrect: true },
      { label: '401 Unauthorized', isCorrect: false },
      { label: '404 Not Found', isCorrect: false },
      { label: '429 Too Many Requests', isCorrect: false },
    ],
  },
  {
    prompt: 'Which SQL clause is used to filter groups created by GROUP BY?',
    marks: 1,
    options: [
      { label: 'HAVING', isCorrect: true },
      { label: 'WHERE', isCorrect: false },
      { label: 'ORDER BY', isCorrect: false },
      { label: 'DISTINCT', isCorrect: false },
    ],
  },
  {
    prompt: 'In Git, which command creates a new branch and switches to it immediately (modern syntax)?',
    marks: 1,
    options: [
      { label: 'git switch -c <branch>', isCorrect: true },
      { label: 'git branch -m <branch>', isCorrect: false },
      { label: 'git merge <branch>', isCorrect: false },
      { label: 'git init <branch>', isCorrect: false },
    ],
  },
  {
    prompt: 'Which of the following is true about an idempotent HTTP method?',
    marks: 1,
    options: [
      { label: 'Multiple identical requests have the same effect as a single request', isCorrect: true },
      { label: 'It always returns a 200 OK response', isCorrect: false },
      { label: 'It cannot have a request body', isCorrect: false },
      { label: 'It bypasses CORS preflight checks', isCorrect: false },
    ],
  },
  {
    prompt: 'What does ACID stand for in relational database transactions?',
    marks: 1,
    options: [
      { label: 'Atomicity, Consistency, Isolation, Durability', isCorrect: true },
      { label: 'Availability, Consistency, Integrity, Durability', isCorrect: false },
      { label: 'Atomicity, Concurrency, Isolation, Dependency', isCorrect: false },
      { label: 'Authentication, Consistency, Isolation, Durability', isCorrect: false },
    ],
  },
  {
    prompt: 'Which traversal of a Binary Search Tree yields elements in non-decreasing sorted order?',
    marks: 1,
    options: [
      { label: 'In-order traversal', isCorrect: true },
      { label: 'Pre-order traversal', isCorrect: false },
      { label: 'Post-order traversal', isCorrect: false },
      { label: 'Level-order traversal', isCorrect: false },
    ],
  },
  {
    prompt: 'In TypeScript, what is the primary difference between `unknown` and `any`?',
    marks: 1,
    options: [
      { label: '`unknown` requires type narrowing before operations; `any` disables type checking', isCorrect: true },
      { label: '`any` is only for primitives; `unknown` is for objects', isCorrect: false },
      { label: '`unknown` cannot be assigned to a variable', isCorrect: false },
      { label: 'There is no difference at compile time', isCorrect: false },
    ],
  },
  {
    prompt: 'Which sorting algorithm has O(n log n) worst-case time complexity and is stable?',
    marks: 1,
    options: [
      { label: 'Merge Sort', isCorrect: true },
      { label: 'Quick Sort', isCorrect: false },
      { label: 'Heap Sort', isCorrect: false },
      { label: 'Selection Sort', isCorrect: false },
    ],
  },
];

const REASONING_QUESTIONS: SeedQuestion[] = [
  {
    prompt: 'Santa’s workshop has 5 elves: A, B, C, D, and E. A finishes before B, C finishes after D, and E finishes between A and B. If D finishes last, who finishes first?',
    marks: 1,
    options: [
      { label: 'A', isCorrect: true },
      { label: 'B', isCorrect: false },
      { label: 'C', isCorrect: false },
      { label: 'E', isCorrect: false },
    ],
  },
  {
    prompt: 'Find the next number in the sequence: 2, 6, 12, 20, 30, ?',
    marks: 1,
    options: [
      { label: '42', isCorrect: true },
      { label: '40', isCorrect: false },
      { label: '36', isCorrect: false },
      { label: '44', isCorrect: false },
    ],
  },
  {
    prompt: 'If SLEIGH is coded as TMGJHI, how is SANTA coded using the same pattern?',
    marks: 1,
    options: [
      { label: 'TBOUB', isCorrect: true },
      { label: 'TBOVA', isCorrect: false },
      { label: 'SBOUB', isCorrect: false },
      { label: 'UCOVC', isCorrect: false },
    ],
  },
  {
    prompt: 'A clock shows 3:15. What is the acute angle between the hour hand and the minute hand?',
    marks: 1,
    options: [
      { label: '7.5 degrees', isCorrect: true },
      { label: '0 degrees', isCorrect: false },
      { label: '15 degrees', isCorrect: false },
      { label: '22.5 degrees', isCorrect: false },
    ],
  },
  {
    prompt: 'All reindeer are fast. Some fast creatures can fly. Therefore, which conclusion MUST be true?',
    marks: 1,
    options: [
      { label: 'None of the other conclusions are necessarily true', isCorrect: true },
      { label: 'All reindeer can fly', isCorrect: false },
      { label: 'Some reindeer can fly', isCorrect: false },
      { label: 'No reindeer can fly', isCorrect: false },
    ],
  },
  {
    prompt: 'In a row of 25 gift boxes, the red box is 9th from the left. What is its position from the right?',
    marks: 1,
    options: [
      { label: '17th', isCorrect: true },
      { label: '16th', isCorrect: false },
      { label: '18th', isCorrect: false },
      { label: '15th', isCorrect: false },
    ],
  },
  {
    prompt: 'If 4 elves wrap 40 gifts in 4 hours, how many gifts can 8 elves wrap in 8 hours at the same rate?',
    marks: 1,
    options: [
      { label: '160', isCorrect: true },
      { label: '80', isCorrect: false },
      { label: '120', isCorrect: false },
      { label: '320', isCorrect: false },
    ],
  },
  {
    prompt: 'Which number does not belong in the series: 3, 5, 11, 14, 17, 21?',
    marks: 1,
    options: [
      { label: '14', isCorrect: true },
      { label: '11', isCorrect: false },
      { label: '17', isCorrect: false },
      { label: '21', isCorrect: false },
    ],
  },
  {
    prompt: 'A sleigh travels 60 km north, turns right and travels 80 km east. What is the shortest distance from the starting point?',
    marks: 1,
    options: [
      { label: '100 km', isCorrect: true },
      { label: '140 km', isCorrect: false },
      { label: '120 km', isCorrect: false },
      { label: '90 km', isCorrect: false },
    ],
  },
  {
    prompt: 'If today is Sunday, what day of the week will it be 100 days from today?',
    marks: 1,
    options: [
      { label: 'Tuesday', isCorrect: true },
      { label: 'Monday', isCorrect: false },
      { label: 'Wednesday', isCorrect: false },
      { label: 'Thursday', isCorrect: false },
    ],
  },
];

const DEBUGGING_QUESTIONS: SeedQuestion[] = [
  {
    prompt: 'What is the output of the following JavaScript snippet?',
    codeSnippet: `const gifts = [1, 2, 3];
const result = gifts.map((x, i) => x + i).filter(x => x % 2 === 1);
console.log(result.join(','));`,
    marks: 2,
    options: [
      { label: '1,3,5', isCorrect: true },
      { label: '1,3', isCorrect: false },
      { label: '2,4', isCorrect: false },
      { label: '1,5', isCorrect: false },
    ],
  },
  {
    prompt: 'What will this Python function return when called as `calc(4)`?',
    codeSnippet: `def calc(n, acc=0):
    if n <= 0:
        return acc
    return calc(n - 2, acc + n)`,
    marks: 2,
    options: [
      { label: '6', isCorrect: true },
      { label: '10', isCorrect: false },
      { label: '4', isCorrect: false },
      { label: 'Infinite recursion', isCorrect: false },
    ],
  },
  {
    prompt: 'Identify the bug in this SQL query intended to find teams with at least 2 members:',
    codeSnippet: `SELECT team_id, COUNT(*) AS member_count
FROM team_members
WHERE COUNT(*) >= 2
GROUP BY team_id;`,
    marks: 2,
    options: [
      { label: 'Aggregate functions like COUNT(*) cannot be used in WHERE; use HAVING instead', isCorrect: true },
      { label: 'GROUP BY must appear before FROM', isCorrect: false },
      { label: 'COUNT(*) cannot be aliased', isCorrect: false },
      { label: 'team_id must be wrapped in SUM()', isCorrect: false },
    ],
  },
  {
    prompt: 'What is printed by the following C-like pseudocode?',
    codeSnippet: `int x = 5;
int y = x++;
int z = ++x;
print(y + z);`,
    marks: 2,
    options: [
      { label: '12', isCorrect: true },
      { label: '11', isCorrect: false },
      { label: '13', isCorrect: false },
      { label: '10', isCorrect: false },
    ],
  },
  {
    prompt: 'Why does the following async function fail to catch the rejected promise?',
    codeSnippet: `async function saveAnswer() {
  try {
    return fetch('/api/exam/answers');
  } catch (err) {
    console.error('Failed:', err);
  }
}`,
    marks: 2,
    options: [
      { label: '`fetch` is returned without `await`, so rejections bypass the `try/catch` block', isCorrect: true },
      { label: '`try/catch` cannot be used inside `async` functions', isCorrect: false },
      { label: '`fetch` does not return a Promise', isCorrect: false },
      { label: '`console.error` suppresses the catch block', isCorrect: false },
    ],
  },
];

const TECH_QUESTIONS: SeedQuestion[] = [
  {
    prompt: 'Which protocol is primarily used to establish an encrypted connection between a web browser and a server?',
    marks: 2,
    options: [
      { label: 'TLS (Transport Layer Security)', isCorrect: true },
      { label: 'FTP', isCorrect: false },
      { label: 'ICMP', isCorrect: false },
      { label: 'ARP', isCorrect: false },
    ],
  },
  {
    prompt: 'Which HTTP cookie attribute prevents client-side JavaScript from accessing the cookie via `document.cookie`?',
    marks: 2,
    options: [
      { label: 'HttpOnly', isCorrect: true },
      { label: 'SameSite=Lax', isCorrect: false },
      { label: 'Max-Age', isCorrect: false },
      { label: 'Path=/', isCorrect: false },
    ],
  },
  {
    prompt: 'In PostgreSQL, what does connection pooling (e.g. PgBouncer or Prisma pool) primarily prevent under high concurrency?',
    marks: 2,
    options: [
      { label: 'Exhausting database connection limits and high per-connection memory overhead', isCorrect: true },
      { label: 'SQL syntax errors', isCorrect: false },
      { label: 'Disk fragmentation', isCorrect: false },
      { label: 'DNS resolution failures', isCorrect: false },
    ],
  },
  {
    prompt: 'What is the main purpose of a Content Security Policy (CSP) header?',
    marks: 2,
    options: [
      { label: 'Mitigate XSS and data injection attacks by restricting allowed resource origins', isCorrect: true },
      { label: 'Compress HTTP response payloads', isCorrect: false },
      { label: 'Cache static assets in the browser', isCorrect: false },
      { label: 'Encrypt database columns at rest', isCorrect: false },
    ],
  },
  {
    prompt: 'Which tool is commonly used to run scripted HTTP load tests to measure p95 and p99 latency under concurrent virtual users?',
    marks: 2,
    options: [
      { label: 'k6', isCorrect: true },
      { label: 'ESLint', isCorrect: false },
      { label: 'Prettier', isCorrect: false },
      { label: 'Tailwind CSS', isCorrect: false },
    ],
  },
];

const TIE_BREAK_QUESTIONS: SeedQuestion[] = [
  {
    prompt: '[Tie-Break 1] Three elves (X, Y, Z) each wear a hat that is either Red or Green. X sees Y and Z. Y sees Z. Z sees nobody. At least one hat is Red. If X says "I cannot know my hat color" and Y then says "I cannot know my hat color", what color is Z’s hat?',
    marks: 1,
    isTieBreak: true,
    options: [
      { label: 'Red', isCorrect: true },
      { label: 'Green', isCorrect: false },
      { label: 'Cannot be determined', isCorrect: false },
    ],
  },
  {
    prompt: '[Tie-Break 2] A server processes 100 requests in 2 seconds with 0 errors. If each request averages 40ms of database time and 10ms of CPU time, what is the minimum concurrency needed to sustain 50 req/sec?',
    marks: 1,
    isTieBreak: true,
    options: [
      { label: '3 concurrent workers', isCorrect: true },
      { label: '1 concurrent worker', isCorrect: false },
      { label: '50 concurrent workers', isCorrect: false },
      { label: '100 concurrent workers', isCorrect: false },
    ],
  },
];

async function seed() {
  console.log('Seeding Christmas Tech Quest database...');

  const adminPasswordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: env.ADMIN_EMAIL },
    update: { passwordHash: adminPasswordHash, role: 'ADMIN' },
    create: {
      email: env.ADMIN_EMAIL,
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      fullName: 'Santa Chief Organizer',
    },
  });

  const existingExam = await prisma.exam.findFirst({
    where: { title: 'Christmas Tech Quest – Operation: Save Christmas' },
  });

  if (!existingExam) {
    const exam = await prisma.exam.create({
      data: {
        title: 'Christmas Tech Quest – Operation: Save Christmas',
        description:
          'Official 40-minute online qualifier for teams of 2–3 members. 30 questions carrying 40 marks across 4 sections.',
        durationMinutes: 40,
        totalMarks: 40,
        negativeMarkingEnabled: false,
        status: 'LIVE',
        startedAt: new Date(),
      },
    });

    const sections = [
      { name: 'Programming Fundamentals', slug: 'programming', orderIndex: 1, totalMarks: 10, questions: PROGRAMMING_QUESTIONS },
      { name: 'Logical Reasoning', slug: 'reasoning', orderIndex: 2, totalMarks: 10, questions: REASONING_QUESTIONS },
      { name: 'Debugging and Output Prediction', slug: 'debugging', orderIndex: 3, totalMarks: 10, questions: DEBUGGING_QUESTIONS },
      { name: 'General Technology', slug: 'technology', orderIndex: 4, totalMarks: 10, questions: [...TECH_QUESTIONS, ...TIE_BREAK_QUESTIONS] },
    ];

    for (const sec of sections) {
      const createdSection = await prisma.examSection.create({
        data: {
          examId: exam.id,
          name: sec.name,
          slug: sec.slug,
          orderIndex: sec.orderIndex,
          totalMarks: sec.totalMarks,
        },
      });

      for (const q of sec.questions) {
        await prisma.question.create({
          data: {
            examId: exam.id,
            sectionId: createdSection.id,
            prompt: q.prompt,
            codeSnippet: q.codeSnippet ?? null,
            marks: q.marks,
            isTieBreak: q.isTieBreak ?? false,
            options: {
              create: q.options.map((opt) => ({
                label: opt.label,
                isCorrect: opt.isCorrect,
              })),
            },
          },
        });
      }
    }
  }

  await ensureRegistrationEmailTemplate();
  console.log('Seed completed successfully.');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
