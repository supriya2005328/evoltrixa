import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { SourceIndicator } from '../components/ui/SourceIndicator.js';
import {
  MessagesSquare,
  Mic,
  MicOff,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Award,
  Sparkles,
} from 'lucide-react';

export const MockInterviewPage: React.FC = () => {
  const { user } = useAuth();

  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [pastSessions, setPastSessions] = useState<any[]>([]);

  // Setup form
  const [targetRole, setTargetRole] = useState(user?.profile?.targetRoleTitle || 'Full-Stack Developer');
  const [interviewType, setInterviewType] = useState<'technical' | 'behavioral'>('technical');
  const [difficulty, setDifficulty] = useState<'entry' | 'mid' | 'senior'>('entry');

  const fetchPastSessions = async () => {
    try {
      const res = await api.get('/interviews');
      setPastSessions(res.sessions || []);
    } catch (err) {
      console.error('Failed to load past interview sessions', err);
    }
  };

  useEffect(() => {
    fetchPastSessions();
  }, []);

  const handleStartSession = async () => {
    setLoading(true);
    try {
      const res = await api.post('/interviews/start', {
        targetRole,
        interviewType,
        difficulty,
      });
      setSession(res.session);
      setStudentAnswer('');
    } catch (err) {
      console.error('Failed to start interview session', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!studentAnswer.trim() || !session) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/interviews/${session._id}/answers`, {
        questionIndex: session.currentQuestionIndex,
        studentAnswer,
      });
      setSession(res.session);
      setStudentAnswer('');
      await fetchPastSessions();
    } catch (err) {
      console.error('Failed to submit interview answer', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Browser Web Speech API Speech-to-Text handler
  const handleVoiceToggle = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your answer.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setStudentAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  const currentQ = session?.questions?.[session.currentQuestionIndex];
  const isCompleted = session?.status === 'completed';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">AI Career Mock Interview</h1>
            {session && <SourceIndicator source={session.source} />}
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Question-by-question technical and behavioral rounds with transparent rubric scoring and reference answers.
          </p>
        </div>
      </div>

      {!session ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Start New Session Config */}
          <div className="lg:col-span-6">
            <Card className="p-6 space-y-5">
              <h3 className="text-sm font-bold text-stone-900">Configure Interview Drill</h3>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Target Career Role</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Interview Round Type</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setInterviewType('technical')}
                    className={`py-2 px-3 rounded border text-center font-medium transition-colors ${
                      interviewType === 'technical'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                        : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    Technical Core Round
                  </button>
                  <button
                    type="button"
                    onClick={() => setInterviewType('behavioral')}
                    className={`py-2 px-3 rounded border text-center font-medium transition-colors ${
                      interviewType === 'behavioral'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                        : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    Behavioral (STAR Method)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Difficulty Level</label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {(['entry', 'mid', 'senior'] as const).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`py-1.5 rounded border capitalize text-center font-medium transition-colors ${
                        difficulty === diff
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                          : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      {diff} Level
                    </button>
                  ))}
                </div>
              </div>

              <Button size="lg" loading={loading} onClick={handleStartSession} className="w-full mt-2">
                Begin Mock Interview Session
              </Button>
            </Card>
          </div>

          {/* Past Interview Drills */}
          <div className="lg:col-span-6 space-y-4">
            <Card className="p-5">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-3">
                Completed Interview History ({pastSessions.length})
              </span>

              {pastSessions.length === 0 ? (
                <div className="text-center py-6 text-xs text-stone-400">
                  No mock interviews recorded yet. Start your first session on the left!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {pastSessions.map((s) => (
                    <div
                      key={s._id}
                      onClick={() => setSession(s)}
                      className="p-3 rounded-lg border border-stone-200 hover:border-stone-300 bg-white cursor-pointer transition-all flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-stone-900">{s.targetRole}</strong>
                          <Badge variant="neutral" size="sm">{s.interviewType}</Badge>
                        </div>
                        <span className="text-[11px] text-stone-400">
                          {new Date(s.createdAt).toLocaleDateString()} • {s.questions?.length} Questions
                        </span>
                      </div>
                      <Badge variant={s.overallScore >= 75 ? 'success' : 'primary'}>
                        {s.overallScore}% Score
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      ) : isCompleted ? (
        /* Completed Summary View */
        <Card className="p-6 sm:p-8 space-y-6 max-w-4xl mx-auto">
          <div className="text-center pb-5 border-b border-stone-100">
            <Badge variant="success" size="md" className="mb-2">Session Completed</Badge>
            <h2 className="text-2xl font-bold text-stone-900 tracking-tight">Interview Performance Report</h2>
            <div className="text-3xl font-extrabold text-indigo-600 mt-2">{session.overallScore}% Overall Score</div>
            <p className="text-xs text-stone-600 max-w-md mx-auto mt-2 leading-relaxed">
              {session.feedbackSummary}
            </p>
          </div>

          {/* Question Breakdown with Reference Answers */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Question Evaluation Breakdown</h3>
            {session.questions?.map((q: any, idx: number) => (
              <div key={idx} className="p-4 rounded-lg bg-stone-50 border border-stone-200/80 space-y-2 text-xs">
                <div className="flex justify-between items-start gap-4">
                  <span className="font-bold text-stone-900">
                    Q{idx + 1}: {q.questionText}
                  </span>
                  <Badge variant={q.score?.overall >= 70 ? 'success' : 'warning'} size="sm">
                    {q.score?.overall || 0}%
                  </Badge>
                </div>

                <div className="p-2.5 bg-white rounded border border-stone-200/60 text-stone-700">
                  <span className="font-semibold text-[10px] text-stone-400 uppercase block mb-1">Your Answer:</span>
                  <p className="italic">{q.studentAnswer || 'No answer submitted.'}</p>
                </div>

                <div className="grid grid-cols-4 gap-2 text-[10px] text-stone-500 py-1">
                  <span>Relevance: <strong>{q.score?.relevance}/10</strong></span>
                  <span>Correctness: <strong>{q.score?.correctness}/10</strong></span>
                  <span>Completeness: <strong>{q.score?.completeness}/10</strong></span>
                  <span>Clarity: <strong>{q.score?.clarity}/10</strong></span>
                </div>

                {q.feedback && (
                  <p className="text-[11px] text-indigo-900 bg-indigo-50/60 p-2 rounded">
                    <strong>Feedback:</strong> {q.feedback}
                  </p>
                )}

                {q.referenceAnswer && (
                  <div className="p-2.5 bg-emerald-50/40 border border-emerald-200/40 rounded text-emerald-950 text-[11px]">
                    <span className="font-bold uppercase text-[10px] block mb-1">Reference Answer:</span>
                    <p>{q.referenceAnswer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={() => setSession(null)}>Start Another Drill</Button>
          </div>
        </Card>
      ) : (
        /* Active Question Answering View */
        <Card className="p-6 max-w-3xl mx-auto space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Question {session.currentQuestionIndex + 1} of {session.totalQuestions}
              </span>
              <h2 className="text-sm font-bold text-stone-900 mt-0.5">{session.targetRole} Mock Interview</h2>
            </div>
            <Badge variant="primary" size="sm">{currentQ?.category}</Badge>
          </div>

          <div className="p-4 bg-stone-50 rounded-lg border border-stone-200/80">
            <p className="text-sm font-medium text-stone-900 leading-relaxed">
              {currentQ?.questionText}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-stone-700">Your Structured Answer</label>
              <button
                type="button"
                onClick={handleVoiceToggle}
                className={`flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded transition-colors ${
                  isListening ? 'bg-rose-100 text-rose-700 animate-pulse' : 'text-stone-500 hover:bg-stone-100'
                }`}
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{isListening ? 'Listening (Speak now)...' : 'Speech Input'}</span>
              </button>
            </div>
            <textarea
              rows={6}
              value={studentAnswer}
              onChange={(e) => setStudentAnswer(e.target.value)}
              placeholder="Type your response here. Articulate architectural principles, trade-offs, and concrete examples..."
              className="w-full text-xs p-3 border border-stone-300 rounded outline-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-stone-400">
              {studentAnswer.trim().split(/\s+/).filter(Boolean).length} words
            </span>

            <Button
              size="md"
              loading={submitting}
              onClick={handleSubmitAnswer}
              disabled={!studentAnswer.trim()}
              icon={<ArrowRight className="w-4 h-4 ml-1" />}
            >
              Submit Answer & Evaluate
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
