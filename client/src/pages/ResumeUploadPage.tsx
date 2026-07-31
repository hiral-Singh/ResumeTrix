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

export function ResumeUploadPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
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

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  function selectFile(nextFile: File | undefined) {
    setResult(null);
    setAnalysisResult(null);
    setAnalysisError("");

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);
    setAnalysisResult(null);
    setAnalysisError("");

    if (!file) {
      setError("Select a PDF resume before uploading.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const response = await uploadResume({
        file,
        jobDescription,
        onProgress: setUploadProgress,
      });

      setUploadProgress(100);
      setResult(response);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Resume upload failed.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function handleAnalyzeResume() {
    if (!result?.resumeId) {
      return;
    }

    setAnalysisError("");
    setAnalysisResult(null);
    setIsAnalyzing(true);

    try {
      const response = await analyzeResume(result.resumeId);
      setAnalysisResult(response);
    } catch (caughtError) {
      setAnalysisError(
        caughtError instanceof Error
          ? caughtError.message
          : "Resume analysis failed.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <main className="min-h-screen bg-surface text-ink">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link className="text-xl font-bold text-brand" to="/dashboard">
            {APP_NAME}
          </Link>
          <button
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold"
            onClick={handleLogout}
            type="button"
          >
            Logout
          </button>
        </div>
      </header>
      <section className="mx-auto max-w-3xl px-6 py-10">
        <Link className="text-sm font-semibold text-brand" to="/dashboard">
          Back to dashboard
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-normal">
          Upload resume
        </h1>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <label
            className={`flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed bg-white px-6 py-10 text-center transition ${
              isDragging ? "border-brand bg-blue-50" : "border-slate-300"
            }`}
            htmlFor="resume"
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <input
              accept="application/pdf,.pdf"
              className="sr-only"
              disabled={isUploading}
              id="resume"
              onChange={handleFileChange}
              ref={fileInputRef}
              type="file"
            />
            <span className="text-lg font-semibold">
              Drop your PDF resume here
            </span>
            <span className="mt-2 text-sm text-slate-600">
              Maximum file size is 5 MB.
            </span>
            <button
              className="mt-5 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isUploading}
              onClick={(event) => {
                event.preventDefault();
                fileInputRef.current?.click();
              }}
              type="button"
            >
              Browse PDF
            </button>
            {fileDetails && (
              <span className="mt-4 max-w-full break-words text-sm font-medium text-slate-800">
                {fileDetails}
              </span>
            )}
          </label>

          <div>
            <label className="text-sm font-medium" htmlFor="jobDescription">
              Job description
            </label>
            <textarea
              className="mt-2 min-h-36 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand"
              disabled={isUploading}
              id="jobDescription"
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Optional"
              value={jobDescription}
            />
          </div>

          {isUploading && (
            <div>
              <div className="flex items-center justify-between text-sm font-medium">
                <span>Uploading and parsing</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {result && (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <p className="font-semibold">{result.message}</p>
              <p className="mt-1">Resume ID: {result.resumeId}</p>
              {result.pageCount && <p>Pages parsed: {result.pageCount}</p>}
              <button
                className="mt-4 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isAnalyzing}
                onClick={handleAnalyzeResume}
                type="button"
              >
                {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
              </button>
            </div>
          )}

          {analysisError && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {analysisError}
            </p>
          )}

          {analysisResult && (
            <section className="rounded-md border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-4 py-3">
                <h2 className="text-base font-semibold">Analysis Response</h2>
              </div>
              <pre className="max-h-[42rem] overflow-auto whitespace-pre-wrap break-words p-4 text-xs leading-5 text-slate-800">
                {JSON.stringify(analysisResult.analysis, null, 2)}
              </pre>
            </section>
          )}

          <button
            className="w-full rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isUploading}
            type="submit"
          >
            {isUploading ? "Processing..." : "Upload resume"}
          </button>
        </form>
      </section>
    </main>
  );
}
