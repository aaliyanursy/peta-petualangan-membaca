import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Lightbulb,
  Mic,
  MicOff,
  PencilLine,
  RotateCcw,
  Send,
  Square,
} from "lucide-react";
import { FeedbackPanel } from "../../components/feedback/FeedbackPanel";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { siteConfig } from "../../config/siteConfig";
import { guideLine } from "../../data/assetManifest";
import { RETELL_EVENTS, RETELL_RUBRIC } from "../../data/station4";
import { useAnswerFeedback, useAudioServices } from "../../hooks/useAudio";
import {
  describeEvaluation,
  keywordRetellEvaluator,
  type RetellEvaluation,
  type RetellEvaluator,
} from "../../services/retellEvaluator";
import {
  detectSpeechSupport,
  getRecognitionCtor,
  SPEECH_ERROR_MESSAGES,
  startListening,
  type ListenSession,
  type SpeechErrorKind,
  type SpeechSupport,
} from "../../services/speechRecognition";

interface RetellBoardProps {
  done: boolean;
  text: string;
  onTextChange: (text: string) => void;
  onCorrect: () => void;
  onWrong: () => void;
  /** Lanjut ke langkah berikutnya (Kuis Evaluasi) setelah cerita sesuai. */
  onContinue: () => void;
  /** Dapat diganti penilai lain; bawaan: pencocokan kata kunci lokal. */
  evaluator?: RetellEvaluator;
}

const joinText = (base: string, addition: string) =>
  [base.trim(), addition.trim()].filter(Boolean).join(" ");

/**
 * Misi Menceritakan Kembali (CR-10): kelompok bercerita dengan suara (Mulai Bercerita) atau
 * menulis. Teks hasil pengenalan suara tampil dan bisa diperbaiki, lalu diperiksa saat
 * Kirim Cerita. Tidak ada audio yang direkam/disimpan; hanya teks cerita yang disimpan lokal.
 */
export function RetellBoard({
  done,
  text,
  onTextChange,
  onCorrect,
  onWrong,
  onContinue,
  evaluator = keywordRetellEvaluator,
}: RetellBoardProps) {
  const { manager, music, settings } = useAudioServices();
  const answerFeedback = useAnswerFeedback();
  const mode = siteConfig.speech.mode;
  const [support, setSupport] = useState<SpeechSupport | "checking">(
    mode === "off" ? "unsupported" : "checking",
  );
  const [consented, setConsented] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [speechError, setSpeechError] = useState<SpeechErrorKind | null>(null);
  const [result, setResult] = useState<RetellEvaluation | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  /** Setelah cerita sesuai, papan diringkas; "Ubah Cerita" membuka kembali penyusunnya. */
  const [editing, setEditing] = useState(false);
  const showComposer = !done || editing;
  const session = useRef<ListenSession | null>(null);
  const textRef = useRef(text);

  useEffect(() => {
    textRef.current = text;
  }, [text]);

  useEffect(() => {
    if (mode === "off") return;
    let active = true;
    detectSpeechSupport(siteConfig.speech.lang).then((value) => {
      if (active) setSupport(value);
    });
    return () => {
      active = false;
    };
  }, [mode]);

  // Hentikan mikrofon bila pindah halaman/tab.
  useEffect(() => () => session.current?.abort(), []);

  const micAvailable =
    support === "local" || (support === "cloud" && mode === "ask");

  const beginListening = () => {
    const ctor = getRecognitionCtor();
    if (!ctor) {
      setSupport("unsupported");
      return;
    }
    manager.stop();
    music.stop();
    setSpeechError(null);
    setResult(null);
    setInterim("");
    const base = textRef.current;
    setListening(true);
    try {
      session.current = startListening(
        ctor,
        { lang: siteConfig.speech.lang, processLocally: support === "local" },
        {
          onTranscript: (finalText, interimText) => {
            onTextChange(joinText(base, finalText).slice(0, 400));
            setInterim(interimText);
          },
          onError: (kind) => setSpeechError(kind),
          onEnd: () => {
            session.current = null;
            setListening(false);
            setInterim("");
            if (settings.getState().music) music.start();
          },
        },
      );
    } catch {
      setListening(false);
      setSpeechError("other");
    }
  };

  const onStartClick = () => {
    if (consented) {
      beginListening();
      return;
    }
    setAskOpen(true);
    manager.play(
      guideLine("izinMikrofon").audioSrc,
      "guide:izinMikrofon",
      "effect",
    );
  };

  const send = () => {
    session.current?.stop();
    const evaluation = evaluator.evaluate(text, RETELL_RUBRIC);
    setResult(evaluation);
    if (evaluation.passed) {
      answerFeedback(true);
      setTimeout(
        () =>
          manager.playSequence([
            { src: guideLine("ceritaBenar").audioSrc, id: "guide:ceritaBenar" },
            { src: guideLine("evaluasi").audioSrc, id: "guide:evaluasi" },
          ]),
        settings.getState().effects ? 520 : 0,
      );
      setEditing(false);
      onCorrect();
    } else {
      answerFeedback(false, "ceritaSalah");
      onWrong();
    }
  };

  const clearStory = () => {
    session.current?.abort();
    onTextChange("");
    setResult(null);
    setSpeechError(null);
  };

  return (
    <section
      aria-labelledby="judul-cerita-ulang"
      className="flex flex-col gap-2 rounded-[26px] border-4 border-grape/40 bg-surface px-4 py-3 shadow-card"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2
          id="judul-cerita-ulang"
          className="flex items-center gap-2 text-h3 font-black text-grape-dark"
        >
          <span className="rounded-full bg-grape-dark px-3 py-0.5 text-[16px] text-white">
            Misi 1
          </span>{" "}
          Menceritakan Kembali
        </h2>
        {showComposer && (
          <Button
            variant="secondary"
            className="ml-auto min-h-11 px-3 text-[15px]"
            onClick={() => setShowHelp((v) => !v)}
            aria-expanded={showHelp}
            icon={<Lightbulb size={18} aria-hidden="true" />}
          >
            {showHelp ? "Tutup Bantuan" : "Lihat Bantuan"}
          </Button>
        )}
      </div>

      {!showComposer ? (
        <div className="flex flex-col gap-3">
          <FeedbackPanel
            kind="correct"
            message={guideLine("ceritaBenar").text}
            className="py-3"
          >
            {result?.passed && (
              <p className="text-[16px] font-bold">
                {describeEvaluation(result)}
              </p>
            )}
          </FeedbackPanel>
          {text.trim() && (
            <blockquote className="rounded-card bg-lilac px-4 py-2.5 text-[18px] leading-snug">
              <span className="block text-[14px] font-extrabold uppercase tracking-wide text-grape-dark">
                Cerita kalian
              </span>
              “{text.trim()}”
            </blockquote>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setEditing(true);
                setResult(null);
              }}
              icon={<PencilLine size={20} aria-hidden="true" />}
            >
              Ubah Cerita
            </Button>
            <Button
              size="lg"
              variant="mission"
              onClick={onContinue}
              className="ml-auto"
              icon={<ArrowRight size={22} aria-hidden="true" />}
            >
              Lanjut ke Kuis Evaluasi
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-[17px]">
          Ceritakan kembali isi cerita <strong>“Rumah Sehat Dina”</strong>{" "}
          dengan bahasa kalian sendiri. Tekan <strong>Mulai Bercerita</strong>{" "}
          lalu bicara, atau tulis ceritanya di kotak.
        </p>
      )}

      {showComposer && (
        <>
          {showHelp && (
            <ol
              aria-label="Bantuan alur cerita"
              className="grid list-none gap-1.5 rounded-card bg-lilac p-3 text-[16px] font-bold sm:grid-cols-2"
            >
              {RETELL_EVENTS.map((event, index) => (
                <li key={event.id} className="flex items-center gap-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface text-[15px] font-black">
                    {index + 1}
                  </span>
                  {event.text}
                </li>
              ))}
            </ol>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {support === "checking" ? (
              <p className="text-[16px] text-muted">Memeriksa mikrofon…</p>
            ) : micAvailable ? (
              listening ? (
                <Button
                  variant="danger"
                  onClick={() => session.current?.stop()}
                  icon={<Square size={20} aria-hidden="true" />}
                >
                  Berhenti Merekam
                </Button>
              ) : (
                <Button
                  variant="grape"
                  onClick={onStartClick}
                  icon={<Mic size={20} aria-hidden="true" />}
                >
                  {text.trim() ? "Rekam Lagi" : "Mulai Bercerita"}
                </Button>
              )
            ) : (
              <p className="flex items-center gap-2 rounded-full bg-cream px-3 py-1.5 text-[16px] font-bold">
                <MicOff size={18} aria-hidden="true" />
                {mode === "off"
                  ? "Tulis ceritanya di kotak, ya."
                  : "Perekam suara belum bisa dipakai di peramban ini. Tulis ceritanya di kotak, ya."}
              </p>
            )}
            {listening && (
              <span
                role="status"
                className="flex items-center gap-2 text-[16px] font-extrabold text-berry-dark"
              >
                <span
                  className="size-3 animate-pulse rounded-full bg-berry"
                  aria-hidden="true"
                />{" "}
                Sedang mendengarkan…
              </span>
            )}
          </div>

          <label
            htmlFor="tulis-cerita"
            className="flex items-center gap-2 text-[16px] font-extrabold"
          >
            <PencilLine size={18} aria-hidden="true" /> Cerita kelompok (boleh
            diperbaiki):
          </label>
          <textarea
            id="tulis-cerita"
            rows={2}
            maxLength={400}
            value={text}
            readOnly={listening}
            onChange={(event) => {
              onTextChange(event.target.value);
              setResult(null);
            }}
            placeholder="Contoh: Pagi-pagi Dina bangun, lalu …"
            className="w-full resize-none rounded-input border-[3px] border-grape/30 bg-surface px-4 py-2 text-[19px] leading-snug focus:border-grape focus:outline-none"
          />
          {interim && (
            <p
              className="-mt-1 text-[16px] italic text-muted"
              aria-live="polite"
            >
              {interim}
            </p>
          )}
          {speechError && (
            <FeedbackPanel
              kind="info"
              message={SPEECH_ERROR_MESSAGES[speechError]}
              className="py-2"
            />
          )}

          {result && (
            <FeedbackPanel
              kind={result.passed ? "correct" : "incorrect"}
              message={
                guideLine(result.passed ? "ceritaBenar" : "ceritaSalah").text
              }
              className="py-2.5"
            >
              <p className="text-[16px] font-bold">
                {describeEvaluation(result)}
              </p>
            </FeedbackPanel>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              onClick={clearStory}
              disabled={!text && !listening}
              icon={<RotateCcw size={20} aria-hidden="true" />}
            >
              Hapus Cerita
            </Button>
            <p className="min-w-0 flex-1 text-[13px] leading-snug text-muted phone:order-last phone:basis-full">
              Pemeriksaan sederhana: aplikasi mencari bagian-bagian cerita dari
              kata yang kalian ucapkan atau tulis. Guru tetap menyimak cerita
              kalian.
            </p>
            <Button
              size="lg"
              onClick={send}
              disabled={!text.trim() || listening}
              icon={<Send size={22} aria-hidden="true" />}
            >
              Kirim Cerita
            </Button>
          </div>
        </>
      )}

      <Modal
        open={askOpen}
        title="Bercerita dengan Suara"
        accent="lavender"
        onClose={() => setAskOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setAskOpen(false)}
              data-autofocus
              icon={<PencilLine size={20} aria-hidden="true" />}
            >
              Tulis Saja
            </Button>
            <Button
              variant="grape"
              onClick={() => {
                setAskOpen(false);
                setConsented(true);
                beginListening();
              }}
              icon={<Mic size={20} aria-hidden="true" />}
            >
              {support === "cloud"
                ? "Guru Mengizinkan, Mulai"
                : "Mulai Rekam Cerita"}
            </Button>
          </>
        }
      >
        <p className="text-body">{guideLine("izinMikrofon").text}</p>
        {support === "cloud" && (
          <p className="mt-3 rounded-card bg-cream px-4 py-3 text-[15px]">
            <strong>Catatan untuk guru:</strong> di peramban ini, suara anak
            diubah menjadi tulisan oleh layanan pengenal suara milik peramban,
            yang dapat memproses suara di server penyedia peramban. Aplikasi ini
            tidak merekam atau menyimpan suara; hanya tulisan cerita yang
            disimpan di laptop ini. Pilih <strong>Tulis Saja</strong> bila tidak
            setuju.
          </p>
        )}
        {support === "local" && (
          <p className="mt-3 text-[15px] text-muted">
            Suara diproses di laptop ini saja dan tidak disimpan.
          </p>
        )}
      </Modal>
    </section>
  );
}
