import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  TrendingUp,
  Award,
  CheckCircle2,
  BookOpen,
  HelpCircle,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export const SkillProgressPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [skills, setSkills] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [activeQuizSkill, setActiveQuizSkill] = useState('JavaScript');
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<any>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [skillsRes, assessmentsRes] = await Promise.all([
        api.get('/skills'),
        api.get('/assessments'),
      ]);
      setSkills(skillsRes.skills || []);
      setAssessments(assessmentsRes.assessments || []);
    } catch (err) {
      console.error('Failed to load skill progress metrics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const startQuiz = async (skillName: string) => {
    setActiveQuizSkill(skillName);
    setQuizResult(null);
    setSelectedAnswers({});
    try {
      const res = await api.get('/assessments/questions', { skillName });
      setQuizQuestions(res.questions || []);
      setQuizModalOpen(true);
    } catch (err) {
      console.error('Failed to load quiz questions', err);
    }
  };

  const handleSelectAnswer = (qIdx: number, optIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmitQuiz = async () => {
    setQuizSubmitting(true);
    try {
      const answersArray = quizQuestions.map((_, i) => selectedAnswers[i] ?? -1);
      const res = await api.post('/assessments/submit', {
        skillName: activeQuizSkill,
        studentAnswers: answersArray,
      });
      setQuizResult(res.assessment);
      await fetchData();
    } catch (err) {
      console.error('Failed to submit assessment', err);
    } finally {
      setQuizSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Calculating skill competencies and verification records..." />;
  }

  // Prepare Radar Chart data
  const radarData = skills.slice(0, 7).map((s) => ({
    skill: s.skillName,
    proficiency: s.proficiency * 20, // scale 1-5 to 0-100
    target: 80,
  }));

  // Prepare Bar Chart data for recent quiz scores
  const assessmentChartData = assessments.slice(0, 6).map((a) => ({
    name: a.skillName,
    score: a.score,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Skill Progress & Verification</h1>
            <Badge variant="primary" size="sm">{skills.length} Competencies Tracked</Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Data-backed proficiency progression verified through standardized technical assessments and roadmap tasks.
          </p>
        </div>

        <Button size="sm" onClick={() => startQuiz('JavaScript')} icon={<Award className="w-3.5 h-3.5" />}>
          Take Verification Quiz
        </Button>
      </div>

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Chart: Competency Coverage */}
        <Card className="lg:col-span-6 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900">Competency Spider Web</h3>
              <p className="text-[11px] text-stone-500">Your verified proficiencies compared to the 80% placement threshold.</p>
            </div>
            <Badge variant="neutral" size="sm">Scale: 0-100%</Badge>
          </div>

          <div className="h-64 w-full">
            {radarData.length > 2 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e7e5e4" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: '#78716c', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#a8a29e', fontSize: 9 }} />
                  <Radar name="Your Proficiency" dataKey="proficiency" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.4} />
                  <Radar name="Target Requirement" dataKey="target" stroke="#10b981" fill="#10b981" fillOpacity={0.15} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-stone-400">
                Log at least 3 skills to render the competency radar diagram.
              </div>
            )}
          </div>
        </Card>

        {/* Bar Chart: Recent Assessment Quiz History */}
        <Card className="lg:col-span-6 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900">Standardized Assessment Scores</h3>
              <p className="text-[11px] text-stone-500">Objective scores from completed self-assessment evaluations.</p>
            </div>
            <Badge variant="neutral" size="sm">Passing: 70%</Badge>
          </div>

          <div className="h-64 w-full">
            {assessmentChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={assessmentChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" />
                  <XAxis dataKey="name" tick={{ fill: '#78716c', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#a8a29e', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e7e5e4',
                      borderRadius: '6px',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="score" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-stone-400">
                No quiz assessments completed yet. Take a quiz to record assessment metrics!
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Documented Proficiency Calculation Rules Alert */}
      <Card className="p-4 bg-stone-50 border-stone-200/80">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div className="text-xs text-stone-700 space-y-1">
            <strong className="font-semibold text-stone-900 block">Documented Proficiency Rules:</strong>
            <p>
              • <strong>Self-Declared Skills (Level 1-5):</strong> Provide an initial baseline, contributing up to 80% baseline score until validated.
            </p>
            <p>
              • <strong>Assessment Verification:</strong> Scoring ≥ 70% on standardized assessments verifies the skill, marks <span className="font-semibold text-emerald-700">Verified: true</span>, and can advance proficiency up to Level 5.
            </p>
            <p>
              • <strong>Evidence Propagation:</strong> Verified skills feed directly into the Skill Gap Analyzer, Adaptive Roadmap, and Placement Readiness score.
            </p>
          </div>
        </div>
      </Card>

      {/* Student Skills Table */}
      <Card className="p-5">
        <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-3">
          All Tracked Skills ({skills.length})
        </span>

        <div className="space-y-3">
          {skills.map((s) => (
            <div key={s._id} className="p-3.5 rounded-lg border border-stone-200/80 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-stone-900">{s.skillName}</h4>
                  {s.verified ? (
                    <Badge variant="success" size="sm">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </Badge>
                  ) : (
                    <Badge variant="neutral" size="sm">Self-Declared</Badge>
                  )}
                  <Badge variant="neutral" size="sm">{s.category}</Badge>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-stone-500 mt-1">
                  <span>Proficiency: Level {s.proficiency} of 5</span>
                  {s.lastAssessedAt && (
                    <>
                      <span>•</span>
                      <span>Assessed: {new Date(s.lastAssessedAt).toLocaleDateString()}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-32">
                  <ProgressBar value={(s.proficiency / 5) * 100} showPercent={false} color={s.verified ? 'emerald' : 'indigo'} />
                </div>
                <Button variant="outline" size="sm" onClick={() => startQuiz(s.skillName)}>
                  Verify Quiz
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Interactive Quiz Modal */}
      {quizModalOpen && (
        <div className="fixed inset-0 bg-stone-900/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-lg max-w-xl w-full p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <Badge variant="primary" size="sm">Verification Drill</Badge>
                <h3 className="text-base font-bold text-stone-900 mt-0.5">{activeQuizSkill} Skill Assessment</h3>
              </div>
              <button onClick={() => setQuizModalOpen(false)} className="text-stone-400 hover:text-stone-600 text-sm">
                ✕
              </button>
            </div>

            {quizResult ? (
              /* Quiz Score Card */
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-stone-50 text-center">
                  <Badge variant={quizResult.passed ? 'success' : 'warning'} size="md" className="mb-2">
                    {quizResult.passed ? 'Assessment Passed' : 'Assessment Completed'}
                  </Badge>
                  <div className="text-3xl font-bold text-stone-900">{quizResult.score}%</div>
                  <p className="text-xs text-stone-600 mt-1">
                    {quizResult.passed
                      ? `Proficiency in ${activeQuizSkill} has been verified and updated in your profile!`
                      : 'Review the explanations below and re-test to improve your verification score.'}
                  </p>
                </div>

                <div className="space-y-3">
                  {quizResult.answers?.map((ans: any, idx: number) => (
                    <div key={idx} className="p-3 rounded bg-stone-50 border border-stone-200/60 text-xs space-y-1">
                      <span className="font-bold text-stone-900">
                        {idx + 1}. {ans.question}
                      </span>
                      <p className={ans.isCorrect ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                        {ans.isCorrect ? '✓ Correct Answer' : '✗ Incorrect Choice'}
                      </p>
                      <p className="text-stone-600 text-[11px] leading-relaxed italic">{ans.explanation}</p>
                    </div>
                  ))}
                </div>

                <Button className="w-full" onClick={() => setQuizModalOpen(false)}>
                  Done & Return to Skill Matrix
                </Button>
              </div>
            ) : (
              /* Questions Flow */
              <div className="space-y-5">
                {quizQuestions.map((q, idx) => (
                  <div key={idx} className="space-y-2 text-xs">
                    <span className="font-bold text-stone-900 block">
                      {idx + 1}. {q.question}
                    </span>
                    <div className="space-y-1.5 pl-2">
                      {q.options?.map((opt: string, optIdx: number) => {
                        const isChosen = selectedAnswers[idx] === optIdx;
                        return (
                          <div
                            key={optIdx}
                            onClick={() => handleSelectAnswer(idx, optIdx)}
                            className={`p-2.5 rounded border cursor-pointer transition-all ${
                              isChosen
                                ? 'border-indigo-600 bg-indigo-50/50 font-semibold text-indigo-900 ring-1 ring-indigo-600'
                                : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                            }`}
                          >
                            {opt}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <Button
                  loading={quizSubmitting}
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                  className="w-full"
                >
                  Submit Assessment Answers
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
