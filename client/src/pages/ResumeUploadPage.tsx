import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { APP_NAME } from "@resumetrik/shared";
import {
  analyzeResume,
  uploadResume,
  type AnalyzeResumeResponse,
  type UploadResumeResponse,
} from "../api/resumeApi";
import { AnalysisDashboard } from "../components/resume-analysis/AnalysisDashboard";
import {
  LoadingState,
  type AnalysisStage,
} from "../components/resume-analysis/LoadingState";
import { useAuth } from "../context/AuthContext";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

function validatePdfFile(file: File) {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (!isPdf) {
    return "Please choose a PDF resume.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Resume PDF must be 5 MB or smaller.";
  }

  return "";
}

function formatFileSize(size: number) {
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function EmptyAnalysisState() {
  return (
    <section className="fade-in glow-card rounded-2xl border border-cyan-400/15 bg-panel/80 px-8 py-12 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
        Ready when you are
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-normal text-ink">
        Your analysis dashboard will appear here.
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">
        Upload a PDF resume with a job description to see semantic match, resume
        quality, JD alignment, and concise recommendations.
      </p>
    </section>
  );
}

export function ResumeUploadPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [stage, setStage] = useState<AnalysisStage>("idle");
  const [result, setResult] = useState<UploadResumeResponse | null>(null);
  const [analysisResult, setAnalysisResult] =
    useState<AnalyzeResumeResponse | null>(null);
  const [analysisError, setAnalysisError] = useState("");

  const fileDetails = useMemo(() => {
    if (!file) {
      return "";
    }

    return `${file.name} (${formatFileSize(file.size)})`;
  }, [file]);

  const hasAnalysis = Boolean(analysisResult);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  function resetAnalysisState() {
    setResult(null);
    setAnalysisResult(null);
    setAnalysisError("");
    setUploadProgress(0);
    setStage("idle");
  }

  function selectFile(nextFile: File | undefined) {
    resetAnalysisState();

    if (!nextFile) {
      return;
    }

    const validationError = validatePdfFile(nextFile);

    if (validationError) {
      setFile(null);
      setError(validationError);
      return;
    }

    setError("");
    setFile(nextFile);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0]);
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  function handleReplaceResume() {
    setFile(null);
    setJobDescription("");
    resetAnalysisState();
    fileInputRef.current?.click();
  }

  function handleNewAnalysis() {
    setFile(null);
    setJobDescription("");
    setError("");
    resetAnalysisState();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setAnalysisError("");
    setResult(null);
    setAnalysisResult(null);

    if (!file) {
      setError("Select a PDF resume before uploading.");
      return;
    }

    setIsProcessing(true);
    setUploadProgress(0);
    setStage("uploading");
    const stageTimers: number[] = [];

    try {
      const uploadResponse = await uploadResume({
        file,
        jobDescription,
        onProgress: setUploadProgress,
      });

      setUploadProgress(100);
      setResult(uploadResponse);
      setStage("parsing");

      stageTimers.push(window.setTimeout(() => setStage("quality"), 120));
      stageTimers.push(window.setTimeout(() => setStage("semantic"), 260));
      stageTimers.push(window.setTimeout(() => setStage("gemini"), 420));

      const response = await analyzeResume(uploadResponse.resumeId);

      setAnalysisResult(response);
      setStage("complete");
    } catch (caughtError) {
      setAnalysisError(
        caughtError instanceof Error
          ? caughtError.message
          : "Resume analysis failed.",
      );
    } finally {
      stageTimers.forEach((timerId) => window.clearTimeout(timerId));
      setIsProcessing(false);
    }
  }

  return (
    <main className="min-h-screen bg-surface text-ink">
      <header className="sticky top-0 z-10 border-b border-cyan-400/10 bg-midnight/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link className="text-xl font-bold text-cyan-200 drop-shadow-[0_0_18px_rgba(34,211,238,0.28)]" to="/dashboard">
            {APP_NAME}
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link
              className="rounded-md px-3 py-2 font-medium text-slate-300 transition hover:bg-cyan-400/10 hover:text-cyan-100"
              to="/dashboard"
            >
              Dashboard
            </Link>
            <button
              className="rounded-md border border-cyan-300/20 bg-panel-soft/60 px-3 py-2 font-semibold text-slate-200 transition hover:border-cyan-300/45 hover:bg-cyan-400/10 hover:text-cyan-100"
              onClick={handleLogout}
              type="button"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-normal text-ink">
              Resume Analysis
            </h1>
            <p className="mt-2 text-base text-slate-300">
              Upload a resume and compare it against a job description.
            </p>
          </div>
          {hasAnalysis && (
            <div className="flex gap-2">
              <button
                className="rounded-md border border-cyan-300/20 bg-panel-soft/70 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/45 hover:bg-cyan-400/10 hover:text-cyan-100"
                onClick={handleReplaceResume}
                type="button"
              >
                Replace Resume
              </button>
              <button
                className="rounded-md bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] transition hover:bg-cyan-300 hover:shadow-[0_0_34px_rgba(34,211,238,0.38)]"
                onClick={handleNewAnalysis}
                type="button"
              >
                New Analysis
              </button>
            </div>
          )}
        </div>

        <input
          accept="application/pdf,.pdf"
          className="sr-only"
          disabled={isProcessing}
          id="resume"
          onChange={handleFileChange}
          ref={fileInputRef}
          type="file"
        />

        {!hasAnalysis && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <section className="glow-card rounded-2xl border border-cyan-400/15 bg-panel/85 p-6">
                <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
                  Resume Upload
                </p>
                <label
                  className={`mt-5 flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition ${
                    isDragging
                      ? "border-cyan-300 bg-cyan-400/10 shadow-[0_0_40px_rgba(34,211,238,0.16)]"
                      : "border-cyan-300/20 bg-midnight/70 hover:border-cyan-300/45 hover:bg-panel-soft/70"
                  }`}
                  htmlFor="resume"
                  onDragLeave={handleDragLeave}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  <span className="text-lg font-semibold text-ink">
                    Drag and drop your PDF
                  </span>
                  <span className="mt-2 text-sm text-slate-400">
                    Maximum file size is 5 MB.
                  </span>
                  <button
                    className="mt-6 rounded-md bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.22)] transition hover:bg-cyan-300 hover:shadow-[0_0_34px_rgba(34,211,238,0.36)] disabled:cursor-not-allowed disabled:opacity-70"
                    disabled={isProcessing}
                    onClick={(event) => {
                      event.preventDefault();
                      fileInputRef.current?.click();
                    }}
                    type="button"
                  >
                    Browse file
                  </button>
                  {fileDetails && (
                    <span className="mt-5 max-w-full break-words rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1.5 text-sm font-medium text-cyan-100">
                      {fileDetails}
                    </span>
                  )}
                </label>
              </section>

              <section className="glow-card rounded-2xl border border-violet-400/15 bg-panel/85 p-6">
                <label
                  className="text-sm font-semibold uppercase tracking-wide text-violet-300"
                  htmlFor="jobDescription"
                >
                  Job Description
                </label>
                <textarea
                  className="mt-5 min-h-72 w-full resize-none rounded-xl border border-cyan-300/15 bg-midnight/75 px-4 py-3 text-sm leading-6 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:bg-panel-soft/70 focus:shadow-[0_0_28px_rgba(34,211,238,0.12)]"
                  disabled={isProcessing}
                  id="jobDescription"
                  onChange={(event) => setJobDescription(event.target.value)}
                  placeholder="Paste the role description here..."
                  value={jobDescription}
                />
              </section>
            </div>

            {isProcessing && (
              <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <div>
                  <div className="flex items-center justify-between text-sm font-medium text-slate-300">
                    <span>Uploading and preparing analysis</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-cyan-400 shadow-[0_0_18px_rgba(34,211,238,0.65)] transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
                <LoadingState currentStage={stage} />
              </div>
            )}

            {(error || analysisError) && (
              <p className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error || analysisError}
              </p>
            )}

            <div className="flex justify-center">
              <button
                className="rounded-xl bg-cyan-400 px-8 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_26px_rgba(34,211,238,0.24)] transition hover:-translate-y-0.5 hover:bg-cyan-300 hover:shadow-[0_0_42px_rgba(34,211,238,0.42)] disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isProcessing}
                type="submit"
              >
                {isProcessing ? "Analyzing resume..." : "Upload and Analyze Resume"}
              </button>
            </div>
          </form>
        )}

        {hasAnalysis && result && (
          <section className="fade-in glow-card mt-8 rounded-2xl border border-cyan-400/15 bg-panel/85 px-5 py-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-semibold text-ink">{file?.name ?? "Resume"}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {result.pageCount ? `${result.pageCount} pages parsed` : "PDF parsed"} ·
                  Analyzed just now
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  className="rounded-md border border-cyan-300/20 bg-panel-soft/70 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/45 hover:bg-cyan-400/10 hover:text-cyan-100"
                  onClick={handleReplaceResume}
                  type="button"
                >
                  Replace Resume
                </button>
                <button
                  className="rounded-md bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] transition hover:bg-cyan-300 hover:shadow-[0_0_34px_rgba(34,211,238,0.38)]"
                  onClick={handleNewAnalysis}
                  type="button"
                >
                  New Analysis
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="mt-8">
          {analysisResult ? (
            <AnalysisDashboard analysis={analysisResult.analysis} />
          ) : !isProcessing ? (
            <EmptyAnalysisState />
          ) : null}
        </section>
      </div>
    </main>
  );
}
