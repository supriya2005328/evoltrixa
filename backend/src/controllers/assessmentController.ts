import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { SkillAssessment } from '../models/SkillAssessment.js';
import { StudentSkill } from '../models/StudentSkill.js';
import { ReadinessService } from '../services/readinessService.js';
import { SkillGapService } from '../services/skillGapService.js';
import { StudentProfile } from '../models/StudentProfile.js';

interface QuestionBankItem {
  question: string;
  options: string[];
  correctChoice: number;
  explanation: string;
}

const QUESTION_BANK: Record<string, QuestionBankItem[]> = {
  JavaScript: [
    {
      question: 'What is the output of `typeof NaN` in JavaScript?',
      options: ['"undefined"', '"number"', '"object"', '"NaN"'],
      correctChoice: 1,
      explanation: 'In the IEEE 754 floating-point specification and JavaScript, NaN is a numeric value representing Not-a-Number.',
    },
    {
      question: 'Which statement accurately describes JavaScript event loop microtasks vs macrotasks?',
      options: [
        'Macrotasks (setTimeout) execute before microtasks (Promises).',
        'All microtasks in the microtask queue are drained before the next macrotask is executed.',
        'Microtasks and macrotasks execute concurrently in separate OS threads.',
        'Promise callbacks are handled by the browser render thread only.',
      ],
      correctChoice: 1,
      explanation: 'After every macrotask completes, the JavaScript engine drains the entire microtask queue before picking the next macrotask or rendering.',
    },
    {
      question: 'How does `Object.freeze()` differ from `Object.seal()`?',
      options: [
        '`freeze` prevents modifying existing properties; `seal` allows modifying existing property values.',
        '`seal` prevents deleting properties, whereas `freeze` allows property deletion.',
        '`freeze` creates a deep clone; `seal` does not.',
        'There is no functional difference.',
      ],
      correctChoice: 0,
      explanation: '`Object.freeze()` makes existing properties non-writable and non-configurable. `Object.seal()` makes properties non-configurable but allows updating existing writable values.',
    },
  ],
  TypeScript: [
    {
      question: 'What does the `unknown` type represent in TypeScript compared to `any`?',
      options: [
        'It is an alias for `any` with identical behavior.',
        'It is the type-safe counterpart of `any`, requiring type narrowing before performing operations.',
        'It can only hold primitive types (string, number, boolean).',
        'It represents values that will never occur.',
      ],
      correctChoice: 1,
      explanation: '`unknown` indicates that a value could be anything, but TypeScript prevents accessing properties or calling methods until you narrow the type using type guards.',
    },
    {
      question: 'What is the purpose of the `Record<K, T>` utility type in TypeScript?',
      options: [
        'Constructs an object type whose property keys are K and property values are T.',
        'Converts all properties in T into readonly records.',
        'Creates an immutable database schema mapping.',
        'Filters out keys in K from type T.',
      ],
      correctChoice: 0,
      explanation: '`Record<K, T>` constructs an object type where keys belong to the union K and values have type T.',
    },
  ],
  React: [
    {
      question: 'Why should keys in React lists be unique and stable instead of using array indexes when items can reorder?',
      options: [
        'Using array indexes causes compile-time TypeScript errors.',
        'Indexes as keys can cause incorrect component state retention and unnecessary DOM re-renders upon reordering or deletion.',
        'React cannot render lists longer than 10 items without string UUID keys.',
        'Keys are required for CSS selector specificity.',
      ],
      correctChoice: 1,
      explanation: 'React reconciliation relies on keys to identify items across renders. If indexes are used, reordering causes items to mismatch their internal DOM and component state.',
    },
    {
      question: 'When does `useEffect` run compared to `useLayoutEffect`?',
      options: [
        '`useEffect` runs synchronously before DOM mutation; `useLayoutEffect` runs after paint.',
        '`useLayoutEffect` runs synchronously immediately after DOM mutations before browser paint; `useEffect` runs asynchronously after screen paint.',
        'Both hooks run concurrently on web workers.',
        '`useLayoutEffect` is deprecated and superseded by `useTransition`.',
      ],
      correctChoice: 1,
      explanation: '`useLayoutEffect` runs synchronously before paint, ideal for measuring layout or preventing visual flicker. `useEffect` runs after the browser paints.',
    },
  ],
  'Data Structures & Algorithms': [
    {
      question: 'What is the average time complexity of lookups in a Hash Table, and what is its worst case when collisions are unmitigated?',
      options: [
        'Average O(1), Worst Case O(n)',
        'Average O(log n), Worst Case O(n)',
        'Average O(1), Worst Case O(1)',
        'Average O(n), Worst Case O(n^2)',
      ],
      correctChoice: 0,
      explanation: 'Hash table lookups are O(1) on average. When all keys collide into the same bucket (e.g. linked list chain), lookups degrade to O(n).',
    },
    {
      question: 'Which traversal algorithm is best suited for finding the shortest path on an unweighted graph?',
      options: [
        'Depth-First Search (DFS)',
        'Breadth-First Search (BFS)',
        'In-order binary traversal',
        'Bellman-Ford algorithm',
      ],
      correctChoice: 1,
      explanation: 'Breadth-First Search visits nodes level by level, ensuring that the first time a target node is visited, the path has minimal edge length in unweighted graphs.',
    },
  ],
};

export class AssessmentController {
  public static async getAssessments(req: AuthRequest, res: Response): Promise<void> {
    const assessments = await SkillAssessment.find({ studentId: req.user!._id }).sort({ completedAt: -1 });
    res.status(200).json({ success: true, count: assessments.length, assessments });
  }

  public static async getAssessmentQuestions(req: AuthRequest, res: Response): Promise<void> {
    const { skillName } = req.query;
    const name = String(skillName || 'JavaScript');

    const matchedBank =
      QUESTION_BANK[name] ||
      QUESTION_BANK['JavaScript'];

    // Strip out correctChoice for client examination
    const clientQuestions = matchedBank.map((q, idx) => ({
      index: idx,
      question: q.question,
      options: q.options,
    }));

    res.status(200).json({
      success: true,
      skillName: name,
      totalQuestions: clientQuestions.length,
      questions: clientQuestions,
    });
  }

  public static async submitAssessmentQuiz(req: AuthRequest, res: Response): Promise<void> {
    const { skillName, category, studentAnswers } = req.body;

    if (!skillName || !Array.isArray(studentAnswers)) {
      res.status(400).json({ success: false, message: 'skillName and studentAnswers array are required.' });
      return;
    }

    const matchedBank =
      QUESTION_BANK[skillName] ||
      QUESTION_BANK['JavaScript'];

    let correctCount = 0;
    const gradedAnswers = matchedBank.map((q, idx) => {
      const studentChoice = studentAnswers[idx] !== undefined ? Number(studentAnswers[idx]) : -1;
      const isCorrect = studentChoice === q.correctChoice;
      if (isCorrect) correctCount++;
      return {
        question: q.question,
        options: q.options,
        studentChoice,
        correctChoice: q.correctChoice,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const score = Math.round((correctCount / matchedBank.length) * 100);
    const passed = score >= 70;

    const assessment = await SkillAssessment.create({
      studentId: req.user!._id,
      skillName,
      category: category || (skillName.includes('Algorithm') || skillName.includes('DSA') ? 'dsa' : 'technical'),
      difficulty: 'intermediate',
      score,
      passed,
      totalQuestions: matchedBank.length,
      correctAnswersCount: correctCount,
      answers: gradedAnswers,
      completedAt: new Date(),
    });

    // If passed or scored well, reflect progress in StudentSkill
    const studentSkill = await StudentSkill.findOne({ studentId: req.user!._id, skillName });
    if (studentSkill) {
      studentSkill.assessmentScores.push(score);
      studentSkill.lastAssessedAt = new Date();
      studentSkill.evidenceCount += 1;
      if (passed && studentSkill.proficiency < 5) {
        studentSkill.proficiency = Math.min(5, studentSkill.proficiency + 1);
        studentSkill.verified = true;
      }
      await studentSkill.save();
    } else {
      await StudentSkill.create({
        studentId: req.user!._id,
        skillName,
        category: assessment.category,
        proficiency: passed ? 3 : 2,
        verified: passed,
        evidenceCount: 1,
        lastAssessedAt: new Date(),
        assessmentScores: [score],
      });
    }

    // Refresh downstream gap analysis & readiness
    const profile = await StudentProfile.findOne({ userId: req.user!._id });
    if (profile?.targetRoleId) {
      await SkillGapService.analyzeGap(req.user!._id, profile.targetRoleId);
    }
    await ReadinessService.calculateReadiness(req.user!._id);

    res.status(201).json({
      success: true,
      message: passed ? 'Assessment Passed! Skill proficiency verified.' : 'Assessment Completed. Review explanations to improve.',
      assessment,
    });
  }
}
