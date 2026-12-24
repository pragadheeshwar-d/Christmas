import { useRef, useState } from 'react';
import { AlertCircle, Loader2, Send, Users } from 'lucide-react';
import { Header } from './components/Header';
import { ImageUpload } from './components/ImageUpload';
import { SuccessScreen } from './components/SuccessScreen';
import type {
  SubmissionFormData,
  SubmissionSuccessData,
  ValidationErrors,
} from './types/submission';
import { normalizeRollNo } from './utils/allowlist';
import { fileToBase64, submitToAppsScript } from './utils/api';
import {
  generateIdempotencyKey,
  normalizeTeamId,
  normalizeWhitespace,
  validateImageFile,
  validateSubmissionForm,
} from './utils/validation';

const INITIAL_FORM: SubmissionFormData = {
  participantName: '',
  rollNo: '',
  teamName: '',
  teamId: '',
  prompt: '',
  imageFile: null,
};

export function App() {
  const [form, setForm] = useState<SubmissionFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<SubmissionSuccessData | null>(null);

  // Preserve the same idempotency key across retries of the same submission attempt.
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const submittingLockRef = useRef(false);

  const handleFieldChange = <K extends keyof SubmissionFormData>(
    field: K,
    value: SubmissionFormData[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleImageChange = (file: File | null) => {
    setForm((prev) => ({ ...prev, imageFile: file }));
    const fileErr = file ? validateImageFile(file) : undefined;
    setErrors((prev) => ({ ...prev, imageFile: fileErr }));
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingLockRef.current || isSubmitting) return;

    const validationErrors = validateSubmissionForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!form.imageFile) return;

    submittingLockRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const imageBase64 = await fileToBase64(form.imageFile);
      const response = await submitToAppsScript({
        idempotencyKey: idempotencyKeyRef.current,
        participantName: normalizeWhitespace(form.participantName),
        rollNo: normalizeRollNo(form.rollNo),
        teamName: normalizeWhitespace(form.teamName),
        teamId: normalizeTeamId(form.teamId),
        prompt: form.prompt, // Preserve exact formatting, newlines, and Unicode
        originalFilename: form.imageFile.name,
        mimeType: form.imageFile.type || 'image/png',
        fileSize: form.imageFile.size,
        imageBase64,
      });

      if (response.data) {
        setSuccessData(response.data);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Network error while submitting. Please check your connection and retry.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
      submittingLockRef.current = false;
    }
  };

  const handleSubmitAnother = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitError(null);
    setSuccessData(null);
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Header />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Hero Card (Google Forms Header Style) */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="h-2.5 bg-gradient-to-r from-[#165B33] via-[#4285F4] to-[#C62828]" aria-hidden="true" />
          <div className="p-6 sm:p-8 space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              AI Image Generation Challenge
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              “Turn your imagination into reality. Submit your AI-generated artwork and
              the prompt behind it.”
            </p>
            <div className="pt-2">
              <div className="inline-flex items-start sm:items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs sm:text-sm font-medium">
                <Users className="w-4 h-4 text-[#C62828] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <span>
                  <strong>Important:</strong> All three team members must submit their
                  entries individually.
                </span>
              </div>
            </div>
          </div>
        </section>

        {successData ? (
          <SuccessScreen data={successData} onSubmitAnother={handleSubmitAnother} />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Participant Name & Roll Number */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label
                  htmlFor="participantName"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Participant Name <span className="text-[#C62828]">*</span>
                </label>
                <input
                  id="participantName"
                  name="participantName"
                  type="text"
                  required
                  autoComplete="name"
                  disabled={isSubmitting}
                  value={form.participantName}
                  onChange={(e) => handleFieldChange('participantName', e.target.value)}
                  onBlur={() =>
                    setForm((prev) => ({
                      ...prev,
                      participantName: normalizeWhitespace(prev.participantName),
                    }))
                  }
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.participantName)}
                  aria-describedby={errors.participantName ? 'participantName-error' : undefined}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#4285F4]/30 focus:border-[#4285F4] disabled:bg-slate-50 ${
                    errors.participantName ? 'border-[#C62828]' : 'border-slate-300'
                  }`}
                />
                {errors.participantName && (
                  <p
                    id="participantName-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-[#C62828]"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {errors.participantName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="rollNo"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Roll Number <span className="text-[#C62828]">*</span>
                </label>
                <input
                  id="rollNo"
                  name="rollNo"
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={form.rollNo}
                  onChange={(e) => handleFieldChange('rollNo', e.target.value)}
                  onBlur={() =>
                    setForm((prev) => ({
                      ...prev,
                      rollNo: normalizeRollNo(prev.rollNo),
                    }))
                  }
                  placeholder="e.g. 717825P209"
                  aria-invalid={Boolean(errors.rollNo)}
                  aria-describedby={errors.rollNo ? 'rollNo-error' : 'rollNo-hint'}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#4285F4]/30 focus:border-[#4285F4] disabled:bg-slate-50 ${
                    errors.rollNo ? 'border-[#C62828]' : 'border-slate-300'
                  }`}
                />
                {errors.rollNo ? (
                  <p
                    id="rollNo-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-[#C62828]"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {errors.rollNo}
                  </p>
                ) : (
                  <p id="rollNo-hint" className="text-xs text-slate-500">
                    Verified against the Round 2 shortlisted participants list.
                  </p>
                )}
              </div>
            </div>

            {/* Team Name & Team ID */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label
                  htmlFor="teamName"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Team Name <span className="text-[#C62828]">*</span>
                </label>
                <input
                  id="teamName"
                  name="teamName"
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={form.teamName}
                  onChange={(e) => handleFieldChange('teamName', e.target.value)}
                  onBlur={() =>
                    setForm((prev) => ({
                      ...prev,
                      teamName: normalizeWhitespace(prev.teamName),
                    }))
                  }
                  placeholder="e.g. Prompt Pioneers"
                  aria-invalid={Boolean(errors.teamName)}
                  aria-describedby={errors.teamName ? 'teamName-error' : undefined}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#4285F4]/30 focus:border-[#4285F4] disabled:bg-slate-50 ${
                    errors.teamName ? 'border-[#C62828]' : 'border-slate-300'
                  }`}
                />
                {errors.teamName && (
                  <p
                    id="teamName-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-[#C62828]"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {errors.teamName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="teamId"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Team ID <span className="text-[#C62828]">*</span>
                </label>
                <input
                  id="teamId"
                  name="teamId"
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={form.teamId}
                  onChange={(e) => handleFieldChange('teamId', e.target.value)}
                  onBlur={() =>
                    setForm((prev) => ({
                      ...prev,
                      teamId: normalizeTeamId(prev.teamId),
                    }))
                  }
                  placeholder="e.g. CTQ-123456"
                  aria-invalid={Boolean(errors.teamId)}
                  aria-describedby={errors.teamId ? 'teamId-error' : 'teamId-hint'}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#4285F4]/30 focus:border-[#4285F4] disabled:bg-slate-50 ${
                    errors.teamId ? 'border-[#C62828]' : 'border-slate-300'
                  }`}
                />
                {errors.teamId ? (
                  <p
                    id="teamId-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-[#C62828]"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {errors.teamId}
                  </p>
                ) : (
                  <p id="teamId-hint" className="text-xs text-slate-500">
                    Use your registered TechXmas Team ID.
                  </p>
                )}
              </div>
            </div>

            {/* AI Generation Prompt */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="prompt"
                  className="block text-sm font-semibold text-slate-900"
                >
                  AI Generation Prompt <span className="text-[#C62828]">*</span>
                </label>
                <span className="text-xs font-mono text-slate-500" aria-live="polite">
                  {form.prompt.length} chars
                </span>
              </div>
              <textarea
                id="prompt"
                name="prompt"
                rows={6}
                required
                disabled={isSubmitting}
                value={form.prompt}
                onChange={(e) => handleFieldChange('prompt', e.target.value)}
                placeholder="Paste the exact prompt you used to generate your artwork..."
                aria-invalid={Boolean(errors.prompt)}
                aria-describedby={errors.prompt ? 'prompt-error' : 'prompt-hint'}
                className={`w-full rounded-xl border px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed resize-y transition-colors focus:outline-none focus:ring-2 focus:ring-[#4285F4]/30 focus:border-[#4285F4] disabled:bg-slate-50 ${
                  errors.prompt ? 'border-[#C62828]' : 'border-slate-300'
                }`}
              />
              {errors.prompt ? (
                <p
                  id="prompt-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-medium text-[#C62828]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {errors.prompt}
                </p>
              ) : (
                <p id="prompt-hint" className="text-xs text-slate-500">
                  Your original formatting, line breaks, and special characters are preserved.
                </p>
              )}
            </div>

            {/* Generated Image Upload */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-3">
              <label
                htmlFor="artwork-upload"
                className="block text-sm font-semibold text-slate-900"
              >
                Generated Image <span className="text-[#C62828]">*</span>
              </label>
              <ImageUpload
                file={form.imageFile}
                error={errors.imageFile}
                disabled={isSubmitting}
                onChange={handleImageChange}
              />
            </div>

            {/* Network / Server Error Banner */}
            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-[#C62828]/30 bg-red-50 p-4 flex items-start gap-3 text-sm text-[#C62828]"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-semibold">Submission failed</p>
                  <p className="text-xs sm:text-sm text-red-800">{submitError}</p>
                  <p className="text-xs text-red-700">
                    Your entered details and selected image are preserved. You can retry
                    safely.
                  </p>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex items-center justify-between gap-4 pt-1">
              <p className="text-xs text-slate-500">
                <span className="text-[#C62828]">*</span> Required fields
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-[#4285F4] hover:bg-[#3367D6] active:bg-[#2A56C6] shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] focus-visible:ring-offset-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Submitting Artwork...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    Submit Artwork
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        <p>
          TechXmas – 2026 · Round 2 AI Image Generation Challenge · GDG on Campus –
          Karpagam College of Engineering
        </p>
      </footer>
    </div>
  );
}

export default App;
