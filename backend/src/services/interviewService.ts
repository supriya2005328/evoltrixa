import { Types } from 'mongoose';
import { InterviewSession, IInterviewSession, IInterviewQuestionItem } from '../models/InterviewSession.js';
import { AIService } from './aiService.js';

export class InterviewService {
  private static defaultTechnicalQuestions: Record<string, Array<{ question: string; category: string; points: string[]; reference: string }>> = {
    'Full-Stack Developer': [
      {
        question: 'Explain how the React Virtual DOM works and how reconciliation optimizes UI updates.',
        category: 'Frontend Engineering',
        points: ['In-memory representation of real DOM', 'Diffing algorithm (O(n))', 'Batching state updates', 'Component keys for stable identity'],
        reference: 'The Virtual DOM is an in-memory lightweight representation of the actual DOM tree. When component state changes, React constructs a new virtual DOM tree, diffs it with the previous one (reconciliation), and applies only the calculated delta changes to the browser DOM in a single batch.',
      },
      {
        question: 'How do you design a secure REST API with JWT authentication and protect against CSRF and XSS attacks?',
        category: 'Backend Security',
        points: ['HTTP-only SameSite cookies or secure bearer headers', 'Input sanitization against XSS', 'CORS whitelisting', 'Rate limiting and token expiration'],
        reference: 'Store tokens in secure HTTP-only cookies with SameSite=Strict to protect against XSS token theft and mitigate CSRF. Validate and sanitize all user input with schemas like Zod, configure restricted CORS headers, and employ short-lived JWTs with refresh token rotation.',
      },
      {
        question: 'Compare SQL vs NoSQL databases in terms of schema flexibility, consistency (ACID vs BASE), and scaling.',
        category: 'Database Systems',
        points: ['Relational structured schema vs dynamic document store', 'ACID transactions vs eventual consistency', 'Vertical vs horizontal scaling (sharding)'],
        reference: 'SQL databases use rigid tabular schemas enforcing ACID properties, ideal for complex relational queries. NoSQL databases (e.g. MongoDB) offer flexible JSON-like schemas, prioritizing horizontal partitioning and high-throughput read/writes under eventual consistency.',
      },
      {
        question: 'Explain how asynchronous execution and the event loop work in Node.js (Call Stack, Libuv, Microtask Queue).',
        category: 'Node.js Runtime',
        points: ['Single-threaded V8 engine backed by multi-threaded Libuv', 'Call stack execution', 'Microtasks (Promises) executed before Macrotasks (timers, I/O)'],
        reference: 'Node.js runs JavaScript on a single thread using the V8 call stack, while delegating I/O operations to Libuv worker threads. When async tasks complete, their callbacks enter event loop queues: Promise microtasks take priority, followed by timers and I/O callbacks.',
      },
      {
        question: 'How would you identify and resolve a performance bottleneck where an API endpoint takes 3+ seconds to respond?',
        category: 'System Performance',
        points: ['APM/profiling tools', 'Database query inspection (missing indexes, N+1 query problem)', 'Caching layer (Redis)', 'Payload size minimization'],
        reference: 'First, profile the request using logging and APM tools to isolate whether the latency is in computation, database queries, or external network calls. Check for missing DB indexes or N+1 queries using explain plans, implement Redis caching for repeat reads, and paginate bulky payloads.',
      },
    ],
    'Frontend Developer': [
      {
        question: 'What are the main performance optimizations you apply in modern React applications (memo, lazy loading, virtualization)?',
        category: 'Performance',
        points: ['Code splitting via React.lazy and Suspense', 'Windowing / Virtualization for long lists', 'useMemo and useCallback to avoid unneeded re-renders'],
        reference: 'Key techniques include code-splitting routes using React.lazy to reduce initial bundle size, virtualizing extensive lists with react-window, preventing unnecessary sub-tree re-renders using React.memo with stable callbacks, and optimizing images via modern WebP formats.',
      },
      {
        question: 'Explain CSS layout mechanics: Flexbox vs CSS Grid, and how to achieve fluid responsive typography.',
        category: 'CSS & Layout',
        points: ['1D flow (Flexbox) vs 2D coordinate system (Grid)', 'clamp() for fluid typography', 'Mobile-first media queries'],
        reference: 'Flexbox is best for one-dimensional linear layouts (rows or columns), while CSS Grid handles complex two-dimensional spatial layouts. Fluid typography is cleanly implemented using CSS clamp(min, val, max) combined with viewport units without jittery breakpoints.',
      },
      {
        question: 'Explain the browser critical rendering path from HTML parse to pixel painting.',
        category: 'Web Standards',
        points: ['DOM and CSSOM construction', 'Render Tree computation', 'Layout/Reflow calculation', 'Paint and Composite layers'],
        reference: 'The browser parses HTML into the DOM and CSS into the CSSOM, merging them into a Render Tree. It then computes the exact geometry and positions of visible elements (Layout/Reflow), paints pixels onto bitmap layers, and composites them on the GPU for screen display.',
      },
    ],
    'Backend Engineer': [
      {
        question: 'Explain how database indexing works (B-Tree structure) and the trade-offs of having too many indexes.',
        category: 'Databases',
        points: ['B-Tree search complexity O(log N)', 'Faster reads vs slower writes (INSERT/UPDATE index maintenance)', 'Memory consumption of index caches'],
        reference: 'Database indexes commonly utilize balanced B-Trees to provide logarithmic lookup time for indexed columns. However, every write or update requires rebalancing index trees, adding latency and consuming RAM in buffer pools.',
      },
      {
        question: 'What is connection pooling and why is it essential for high-concurrency microservices?',
        category: 'Concurrency',
        points: ['TCP handshake and TLS overhead', 'Reusing active database connections', 'Throttling load spikes on the database engine'],
        reference: 'Opening a new database connection involves TCP and TLS handshakes, socket allocation, and authentication overhead. Connection pooling maintains a warm set of reusable connections, eliminating per-request connection overhead and protecting the database from socket exhaustion.',
      },
    ],
    Behavioral: [
      {
        question: 'Describe a challenging technical problem you encountered in a project, how you diagnosed it, and how you solved it.',
        category: 'Problem Solving (STAR)',
        points: ['Situation & Task clearly defined', 'Structured diagnostic method', 'Concrete technical action taken', 'Measurable result and lesson learned'],
        reference: 'Structure your answer using the STAR method: explain the specific technical obstacle, describe how you isolated the root cause using metrics/debugging, detail the architectural or code solution you engineered, and conclude with the measurable outcome and what you learned.',
      },
      {
        question: 'Tell me about a time you had a technical disagreement with a teammate. How did you resolve it?',
        category: 'Collaboration & Communication',
        points: ['Focus on objective trade-offs and evidence', 'Active listening', 'Prototype or benchmark comparison', 'Alignment behind team decision'],
        reference: 'Highlight objective decision-making: rather than arguing preferences, propose establishing shared evaluation criteria (e.g. latency, maintainability, delivery timeline) or building small proof-of-concept benchmarks to make data-driven decisions while maintaining mutual respect.',
      },
      {
        question: 'How do you prioritize competing deadlines when multiple tasks require urgent attention?',
        category: 'Time Management',
        points: ['Eisenhower matrix / Impact vs Effort', 'Proactive stakeholder communication', 'Breaking tasks into non-blocking increments'],
        reference: 'I assess tasks by their critical path impact and placement urgency. I communicate early with mentors or team leads to clarify expectations, break complex deliverables into testable incremental milestones, and eliminate low-priority distractions until critical blockers are cleared.',
      },
    ],
  };

  public static async startSession(
    userId: Types.ObjectId | string,
    targetRole: string,
    interviewType: 'technical' | 'behavioral',
    difficulty: 'entry' | 'mid' | 'senior'
  ) {
    let questionPool: Array<{ question: string; category: string; points: string[]; reference: string }> = [];

    if (interviewType === 'behavioral') {
      questionPool = this.defaultTechnicalQuestions['Behavioral'] || [];
    } else {
      questionPool =
        this.defaultTechnicalQuestions[targetRole] ||
        this.defaultTechnicalQuestions['Full-Stack Developer'] ||
        [];
    }

    const selectedQuestions: IInterviewQuestionItem[] = questionPool.slice(0, 5).map((q) => ({
      questionText: q.question,
      category: q.category,
      idealAnswerKeyPoints: q.points,
      studentAnswer: '',
      score: { relevance: 0, correctness: 0, completeness: 0, clarity: 0, overall: 0 },
      feedback: '',
      referenceAnswer: q.reference,
    }));

    const session = await InterviewSession.create({
      studentId: userId,
      targetRole,
      interviewType,
      difficulty,
      status: 'in_progress',
      totalQuestions: selectedQuestions.length,
      currentQuestionIndex: 0,
      overallScore: 0,
      questions: selectedQuestions,
      source: 'deterministic_engine',
    });

    return session;
  }

  public static async submitAnswer(
    userId: Types.ObjectId | string,
    sessionId: string,
    questionIndex: number,
    studentAnswer: string
  ) {
    const session = await InterviewSession.findOne({ _id: sessionId, studentId: userId });
    if (!session) throw new Error('Interview session not found');

    if (questionIndex < 0 || questionIndex >= session.questions.length) {
      throw new Error('Invalid question index');
    }

    const q = session.questions[questionIndex];
    q.studentAnswer = studentAnswer;
    q.answeredAt = new Date();

    const answerLower = studentAnswer.toLowerCase();
    const wordCount = studentAnswer.trim().split(/\s+/).length;

    // Deterministic evaluation:
    // Check how many ideal key points or their keywords are touched
    let pointsHit = 0;
    q.idealAnswerKeyPoints.forEach((point) => {
      const keywords = point.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
      if (keywords.some((k) => answerLower.includes(k))) {
        pointsHit++;
      }
    });

    const keyPointRatio = q.idealAnswerKeyPoints.length > 0 ? pointsHit / q.idealAnswerKeyPoints.length : 0.6;

    // Relevance: 0 - 10
    const relevance = Math.min(10, Math.max(3, Math.round(5 + keyPointRatio * 5)));
    // Completeness: based on depth/word count and points hit
    let completeness = 4;
    if (wordCount >= 30) completeness += 2;
    if (wordCount >= 60) completeness += 2;
    if (keyPointRatio >= 0.75) completeness += 2;
    completeness = Math.min(10, completeness);

    // Correctness: 0 - 10
    const correctness = Math.min(10, Math.max(4, Math.round(4 + keyPointRatio * 6)));
    // Clarity: length, formatting, punctuation
    let clarity = 7;
    if (studentAnswer.includes('.') || studentAnswer.includes(';')) clarity += 2;
    clarity = Math.min(10, clarity);

    const questionOverall = Math.round((relevance + correctness + completeness + clarity) * 2.5); // scaled to 0-100

    // Construct constructive feedback
    let feedback = '';
    if (keyPointRatio >= 0.75) {
      feedback = 'Excellent answer! You covered the core architectural mechanisms and provided clear reasoning.';
    } else if (keyPointRatio >= 0.4) {
      feedback = 'Solid baseline explanation. To improve, explicitly touch upon: ' +
        q.idealAnswerKeyPoints.filter((p) => !answerLower.includes(p.toLowerCase().split(' ')[0])).slice(0, 2).join('; ') + '.';
    } else {
      feedback = 'Answer is brief or missed several essential concepts. Review the reference answer to see key industry terminology.';
    }

    let resultScore = {
      relevance,
      correctness,
      completeness,
      clarity,
      overall: questionOverall,
    };
    let resultFeedback = feedback;

    if (AIService.isAIConfigured() && studentAnswer.length > 10) {
      const prompt = `Evaluate the candidate's interview answer.
Question: ${q.questionText}
Ideal Key Points: ${q.idealAnswerKeyPoints.join(', ')}
Candidate Answer: ${studentAnswer}

Provide evaluation in JSON:
{
  "relevance": number (0-10),
  "correctness": number (0-10),
  "completeness": number (0-10),
  "clarity": number (0-10),
  "overall": number (0-100),
  "feedback": string
}`;

      const aiRes = await AIService.generateJSON(
        prompt,
        'You are an empathetic, exacting technical interviewer evaluating candidates for placement readiness.',
        () => ({ ...resultScore, feedback: resultFeedback })
      );

      resultScore = {
        relevance: aiRes.data.relevance,
        correctness: aiRes.data.correctness,
        completeness: aiRes.data.completeness,
        clarity: aiRes.data.clarity,
        overall: aiRes.data.overall,
      };
      resultFeedback = aiRes.data.feedback;
      session.source = aiRes.source;
    }

    q.score = resultScore;
    q.feedback = resultFeedback;

    // Check if all questions are answered
    const answeredCount = session.questions.filter((item) => Boolean(item.studentAnswer)).length;
    if (answeredCount >= session.questions.length) {
      session.status = 'completed';
      const totalScoreSum = session.questions.reduce((sum, item) => sum + (item.score?.overall || 0), 0);
      session.overallScore = Math.round(totalScoreSum / session.questions.length);

      if (session.overallScore >= 80) {
        session.feedbackSummary = 'Strong placement readiness demonstration across technical precision and communication.';
      } else if (session.overallScore >= 60) {
        session.feedbackSummary = 'Good grasp of concepts with room to articulate architectural trade-offs with deeper specificity.';
      } else {
        session.feedbackSummary = 'Foundational understanding shown. Focus on strengthening missing technical concepts before live campus drives.';
      }
    } else {
      session.currentQuestionIndex = Math.min(session.questions.length - 1, questionIndex + 1);
    }

    await session.save();
    return session;
  }
}
