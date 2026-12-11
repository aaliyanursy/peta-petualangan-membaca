import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Trophy, Users } from "lucide-react";
import { ROUTES } from "../../app/routes";
import { AudioButton } from "../../components/audio/AudioButton";
import { FeedbackPanel } from "../../components/feedback/FeedbackPanel";
import { StationShell } from "../../components/layout/StationShell";
import { Button } from "../../components/ui/Button";
import { QuizOption } from "../../components/ui/QuizOption";
import { EVALUATION_QUIZ, FEELING_PROMPT, FEELINGS } from "../../data/station4";
import { useAudioManager } from "../../hooks/useAudio";
import { useSession } from "../../hooks/useSession";
import { cn } from "../../utils/cn";
import { calculateScore, isPassingScore } from "../../utils/progress";
import { FeelingSelector } from "./FeelingSelector";
import { RemedialDialog } from "./RemedialDialog";
import { RetellBoard } from "./RetellBoard";

const STATION = "puncak-tantangan" as const;
type Step = 1 | 2 | 3;
const STEP_LABELS: Record<Step, string> = { 1: "Cerita Ulang", 2: "Kuis Evaluasi", 3: "Perasaan & Skor" };

/** L-07: Pos 4 – Puncak Tantangan, dibagi tiga langkah agar muat satu layar. */
export function Station4Page() {
  const navigate = useNavigate();
  const audio = useAudioManager();
  const { state, completeActivity, recordAttempt, setRetellText, setFeeling, setEvaluationAnswer, submitScore, resetEvaluation } =
    useSession();
  const progress = state.progress;
  const done = progress?.stations[STATION].completedActivityIds ?? [];
  const retellDone = done.includes("s4-cerita-ulang");
  const answers = progress?.evaluation.answers ?? {};
  const feeling = state.reflection?.feeling ?? null;
  const feelingOption = FEELINGS.find((option) => option.id === feeling);
  const answeredCount = EVALUATION_QUIZ.filter((question) => answers[question.id]).length;
  const allAnswered = answeredCount === EVALUATION_QUIZ.length;

  const [step, setStep] = useState<Step>(retellDone ? 2 : 1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [remedialScore, setRemedialScore] = useState<number | null>(null);
  const question = EVALUATION_QUIZ[questionIndex];
  const isLastQuestion = questionIndex === EVALUATION_QUIZ.length - 1;

  const canOpen = (target: Step) => target === 1 || retellDone;

  const showScore = () => {
    const score = calculateScore(EVALUATION_QUIZ, answers);
    submitScore(score);
    if (isPassingScore(score)) navigate(ROUTES.certificate);
    else setRemedialScore(score);
  };

  const missing = [
    !allAnswered && `jawab semua soal kuis (${answeredCount}/${EVALUATION_QUIZ.length})`,
    !feeling && "pilih perasaan kalian",
  ].filter(Boolean) as string[];

  return (
    <StationShell stationId={STATION}>
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div role="tablist" aria-label="Langkah Puncak Tantangan" className="grid shrink-0 grid-cols-3 gap-2">
          {([1, 2, 3] as Step[]).map((value) => {
            const finished = (value === 1 && retellDone) || (value === 2 && allAnswered) || (value === 3 && Boolean(feeling));
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={step === value}
                disabled={!canOpen(value)}
                onClick={() => setStep(value)}
                className={cn(
                  "flex min-h-12 items-center justify-center gap-2 rounded-[18px] border-[3px] px-3 text-[16px] font-black phone:gap-1 phone:px-1.5 phone:py-1 phone:text-[13px] phone:leading-tight",
                  step === value
                    ? "border-surface bg-grape-dark text-white shadow-[0_4px_0_#45289c]"
                    : "border-grape/30 bg-surface text-grape-dark",
                  !canOpen(value) && "opacity-50",
                )}
              >
                {finished ? <CheckCircle2 size={18} aria-hidden="true" /> : !canOpen(value) ? <Lock size={16} aria-hidden="true" /> : null}
                Misi {value}: {STEP_LABELS[value]}
              </button>
            );
          })}
        </div>

        <div key={step} className="flex min-h-0 flex-1 flex-col gap-3 animate-tab-in">
        {step === 1 && (
          <>
            <RetellBoard
              done={retellDone}
              text={progress?.retellText ?? ""}
              onTextChange={setRetellText}
              onCorrect={() => completeActivity(STATION, "s4-cerita-ulang")}
              onWrong={() => recordAttempt(STATION)}
              onContinue={() => setStep(2)}
            />
          </>
        )}

        {step === 2 && (
          <section aria-labelledby="judul-kuis-evaluasi" className="flex flex-1 flex-col gap-3 rounded-[26px] border-4 border-ocean/40 bg-surface p-5 shadow-card phone:p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="judul-kuis-evaluasi" className="text-[22px] font-black text-ocean-dark">
                Kuis Evaluasi Akhir
              </h2>
              <ol className="flex flex-wrap gap-2" aria-label="Nomor soal">
                {EVALUATION_QUIZ.map((item, index) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setQuestionIndex(index)}
                      aria-label={`Soal ${index + 1}${answers[item.id] ? ", sudah dijawab" : ""}`}
                      aria-current={index === questionIndex ? "step" : undefined}
                      className={cn(
                        "flex size-10 items-center justify-center rounded-full border-[3px] text-[17px] font-black",
                        index === questionIndex ? "border-ocean-dark bg-ocean-dark text-white" : "border-ocean/40",
                        answers[item.id] && index !== questionIndex && "bg-sun",
                      )}
                    >
                      {index + 1}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div key={question.id} className="flex flex-1 flex-col justify-center gap-4 rounded-[22px] bg-cream p-5 animate-tab-in phone:p-3">
              <p id={`eval-${question.id}`} className="text-[26px] font-extrabold leading-snug phone:text-[21px]">
                {questionIndex + 1}. {question.prompt}
              </p>
              <p className="-mt-2 flex items-center gap-2 text-[16px] font-semibold text-muted">
                <Users size={18} aria-hidden="true" /> Diskusikan dulu bersama kelompok, lalu pilih satu jawaban.
              </p>
              <div role="group" aria-labelledby={`eval-${question.id}`} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {question.options.map((option, optionIndex) => (
                  <QuizOption
                    key={option.id}
                    label={option.label}
                    colorIndex={optionIndex}
                    large={option.label.length <= 2}
                    className="min-h-24"
                    state={answers[question.id] === option.id ? "selected" : "idle"}
                    onSelect={() => setEvaluationAnswer(question.id, option.id)}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="secondary"
                onClick={() => setQuestionIndex(Math.max(0, questionIndex - 1))}
                disabled={questionIndex === 0}
                icon={<ArrowLeft size={20} aria-hidden="true" />}
              >
                Soal Sebelumnya
              </Button>
              <span className="text-[16px] font-bold text-muted">
                Terjawab {answeredCount} dari {EVALUATION_QUIZ.length}
              </span>
              {isLastQuestion ? (
                <Button
                  variant={answers[question.id] ? "mission" : "secondary"}
                  onClick={() => setStep(3)}
                  icon={<ArrowRight size={20} aria-hidden="true" />}
                >
                  Lanjut ke Perasaan
                </Button>
              ) : (
                <Button
                  variant={answers[question.id] ? "ocean" : "secondary"}
                  onClick={() => setQuestionIndex(questionIndex + 1)}
                  icon={<ArrowRight size={20} aria-hidden="true" />}
                >
                  Soal Berikutnya
                </Button>
              )}
            </div>
          </section>
        )}

        {step === 3 && (
          <section aria-labelledby="judul-perasaan" className="flex flex-1 flex-col gap-3 rounded-[26px] bg-linear-to-br from-lilac to-peach p-5 shadow-card phone:p-3">
            <h2 id="judul-perasaan" className="text-[22px] font-black text-grape-dark">
              Jurnal Perasaan
            </h2>
            <FeelingSelector
              legend={FEELING_PROMPT}
              value={feeling}
              onChange={(id) => {
                setFeeling(id);
                audio.play(FEELINGS.find((option) => option.id === id)?.audioSrc, `feeling:${id}`, "effect");
              }}
            />
            {feelingOption && (
              <FeedbackPanel kind="info" message={feelingOption.message} className="py-3">
                <AudioButton src={feelingOption.audioSrc} id={`feeling:${feelingOption.id}`} label="Dengar pesan" showUnavailable={false} />
              </FeedbackPanel>
            )}
            <div className="mt-auto flex flex-col items-center gap-1">
              <Button
                size="lg"
                variant="honey"
                onClick={showScore}
                disabled={missing.length > 0}
                className="min-h-14 min-w-80 text-[23px] phone:w-full phone:min-w-0 phone:text-[20px]"
                icon={<Trophy size={26} aria-hidden="true" />}
              >
                Lihat Skor & Selesai
              </Button>
              {missing.length > 0 && <p className="text-[16px] font-semibold text-muted">Sebelum melihat skor, {missing.join(", ")}.</p>}
            </div>
          </section>
        )}
        </div>
      </div>

      <RemedialDialog
        score={remedialScore}
        onRetryQuiz={() => {
          resetEvaluation();
          setRemedialScore(null);
          setQuestionIndex(0);
          setStep(2);
        }}
        onRetryMaterial={() => {
          resetEvaluation();
          navigate(ROUTES.map);
        }}
        onClose={() => setRemedialScore(null)}
      />
    </StationShell>
  );
}
