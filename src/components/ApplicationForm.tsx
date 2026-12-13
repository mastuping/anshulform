import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, RefreshCw } from 'lucide-react';
import type {
  AgeGroup,
  ApplicationFormValues,
  DiscoverySourceOption,
  ExerciseFrequencyOption,
  HealthConditionOption,
  MainPriorityOption,
  PractisedBeforeOption,
  PreferredTimeOption,
  ProgrammeOption,
  StartTimelineOption,
  SubmissionResult,
  WeeklyDaysOption,
  YogaExperienceLevel,
} from '@/types/application';
import {
  AGE_GROUP_OPTIONS,
  applicationSchema,
  COUNTRY_CODES,
  DISCOVERY_SOURCE_OPTIONS,
  EXERCISE_FREQUENCY_OPTIONS,
  HEALTH_CONDITION_OPTIONS,
  MAIN_PRIORITY_OPTIONS,
  PRACTISED_BEFORE_OPTIONS,
  PREFERRED_TIME_OPTIONS,
  PROGRAMME_OPTIONS,
  START_TIMELINE_OPTIONS,
  STEP_FIELDS,
  TRAINING_GOAL_OPTIONS,
  WEEKLY_DAYS_OPTIONS,
  YOGA_EXPERIENCE_OPTIONS,
} from '@/lib/validation';
import { submitApplication } from '@/lib/submission';
import {
  clearApplicationDraft,
  loadDraftValues,
  useApplicationForm,
} from '@/hooks/useApplicationForm';
import { FormProgress } from '@/components/FormProgress';
import {
  QuestionBlock,
  SelectionCard,
  textInputClass,
} from '@/components/FormQuestion';
import { FormNavigation } from '@/components/FormNavigation';
import { SuccessScreen } from '@/components/SuccessScreen';

const STEP_TITLES: Record<number, string> = {
  1: 'Basic Information',
  2: 'Your Yoga Experience',
  3: 'Your Training Goals',
  4: 'Choose Your Programme',
  5: 'Health & Training Preferences',
  6: 'Final Details',
};

export const ApplicationForm: React.FC = () => {
  const initialDraft = useMemo(() => loadDraftValues(), []);
  const shouldReduceMotion = useReducedMotion();

  const {
    step,
    totalSteps,
    direction,
    submissionId,
    goNext,
    goPrev,
    saveDraft,
    resetSubmissionId,
  } = useApplicationForm(initialDraft.step);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedResult, setConfirmedResult] = useState<SubmissionResult | null>(null);

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: initialDraft.values,
    mode: 'onTouched',
  });

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const watchedValues = watch();
  const ageGroup = watch('ageGroup');
  const yogaExperience = watch('yogaExperience');
  const practisedBefore = watch('practisedBefore');
  const exerciseFrequency = watch('exerciseFrequency');
  const trainingGoals = watch('trainingGoals');
  const mainPriority = watch('mainPriority');
  const selectedProgramme = watch('selectedProgramme');
  const privateCoachingStyle = watch('privateCoachingStyle');
  const handstandHoldStatus = watch('handstandHoldStatus');
  const fatLossGoal = watch('fatLossGoal');
  const advancedPracticeLevel = watch('advancedPracticeLevel');
  const hasHealthCondition = watch('hasHealthCondition');
  const weeklyDays = watch('weeklyDays');
  const preferredTime = watch('preferredTime');
  const startDate = watch('startDate');
  const discoverySource = watch('discoverySource');
  const privacyConsent = watch('privacyConsent');

  useEffect(() => {
    if (!confirmedResult) {
      saveDraft(watchedValues, step);
    }
  }, [watchedValues, step, confirmedResult, saveDraft]);

  const toggleGoal = (goal: string) => {
    const next = trainingGoals.includes(goal)
      ? trainingGoals.filter((item) => item !== goal)
      : [...trainingGoals, goal];
    setValue('trainingGoals', next, { shouldValidate: true, shouldDirty: true });
    if (goal === 'Other' && trainingGoals.includes('Other')) {
      setValue('trainingGoalsOther', '');
    }
  };

  const handleContinue = useCallback(async () => {
    setSubmitError(null);
    const fields = STEP_FIELDS[step] ?? [];
    const isValid = await form.trigger(fields, { shouldFocus: true });
    if (isValid) {
      goNext();
    }
  }, [form, goNext, step]);

  const handlePrevious = useCallback(() => {
    setSubmitError(null);
    goPrev();
  }, [goPrev]);

  // Keyboard navigation: Enter on single-line input/select advances, Alt+Left goes back
  useEffect(() => {
    if (confirmedResult) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'ArrowLeft' && step > 1) {
        e.preventDefault();
        handlePrevious();
        return;
      }

      if (e.key === 'Enter' && !e.shiftKey && step < totalSteps) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'select') {
          e.preventDefault();
          void handleContinue();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmedResult, handleContinue, handlePrevious, step, totalSteps]);

  const performSubmission = async (values: ApplicationFormValues) => {
    setSubmitError(null);
    setIsSubmitting(true);

    const result = await submitApplication(values, submissionId);

    setIsSubmitting(false);

    if (!result.success || !result.sheetSaved) {
      // Preserve all answers so the student can retry cleanly
      setSubmitError(
        result.error || 'Could not save your application. Please try again.'
      );
      return;
    }

    clearApplicationDraft();
    resetSubmissionId();
    setConfirmedResult(result);
  };

  const onSubmit = form.handleSubmit(performSubmission);

  if (confirmedResult) {
    return (
      <section id="application-form" className="pb-20 pt-4">
        <SuccessScreen
          applicantName={watchedValues.fullName.trim().split(' ')[0]}
          submissionId={confirmedResult.submissionId}
          emailWarning={
            confirmedResult.emailSent === false ? confirmedResult.warning : undefined
          }
        />
      </section>
    );
  }

  return (
    <section
      id="application-form"
      aria-label="Client Coaching Application Form"
      className="pb-20 pt-4"
    >
      <div className="border border-bordergrey bg-white/80 p-6 sm:p-10">
        <FormProgress
          currentStep={step}
          totalSteps={totalSteps}
          stepTitle={STEP_TITLES[step]}
        />

        {submitError && (
          <div
            role="alert"
            className="mb-7 flex flex-col gap-3 border border-red-300 bg-red-50 p-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium">Submission not completed</p>
                <p className="mt-0.5 text-xs text-red-800">{submitError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void onSubmit()}
              disabled={isSubmitting}
              className="inline-flex shrink-0 items-center gap-1.5 border border-red-400 bg-white px-3.5 py-2 text-xs font-medium text-red-900 hover:bg-red-100"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={
                shouldReduceMotion
                  ? undefined
                  : { opacity: 0, x: direction > 0 ? 22 : -22 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                shouldReduceMotion
                  ? undefined
                  : { opacity: 0, x: direction > 0 ? -22 : 22 }
              }
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8"
            >
              {step === 1 && (
                <>
                  <QuestionBlock
                    id="fullName"
                    question="What is your full name?"
                    required
                    error={errors.fullName?.message}
                  >
                    <input
                      id="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Your full name"
                      className={textInputClass}
                      {...register('fullName')}
                    />
                  </QuestionBlock>

                  <QuestionBlock
                    question="What is your age?"
                    required
                    error={errors.ageGroup?.message}
                  >
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {AGE_GROUP_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={ageGroup === option}
                          onClick={() =>
                            setValue('ageGroup', option as AgeGroup, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                        />
                      ))}
                    </div>
                  </QuestionBlock>

                  <QuestionBlock
                    id="whatsappLocalNumber"
                    question="What is your WhatsApp number?"
                    hint="Include your country code so I can message you directly."
                    required
                    error={
                      errors.countryCode?.message || errors.whatsappLocalNumber?.message
                    }
                  >
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <select
                        aria-label="Country code"
                        className={`${textInputClass} sm:w-52`}
                        {...register('countryCode')}
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <input
                        id="whatsappLocalNumber"
                        type="tel"
                        autoComplete="tel-national"
                        placeholder="90270 89571"
                        className={textInputClass}
                        {...register('whatsappLocalNumber')}
                      />
                    </div>
                  </QuestionBlock>

                  <QuestionBlock
                    id="email"
                    question="What is your email address?"
                    required
                    error={errors.email?.message}
                  >
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      className={textInputClass}
                      {...register('email')}
                    />
                  </QuestionBlock>

                  <QuestionBlock
                    id="location"
                    question="Where are you located?"
                    hint="City and country helps me align session timings across time zones."
                    required
                    error={errors.location?.message}
                  >
                    <input
                      id="location"
                      type="text"
                      autoComplete="country-name"
                      placeholder="e.g., Dehradun, India or London, UK"
                      className={textInputClass}
                      {...register('location')}
                    />
                  </QuestionBlock>
                </>
              )}

              {step === 2 && (
                <>
                  <QuestionBlock
                    question="How would you describe your current yoga experience?"
                    required
                    error={errors.yogaExperience?.message}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {YOGA_EXPERIENCE_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={yogaExperience === option}
                          onClick={() =>
                            setValue('yogaExperience', option as YogaExperienceLevel, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                        />
                      ))}
                    </div>
                  </QuestionBlock>

                  <QuestionBlock
                    question="Have you practised yoga before?"
                    required
                    error={errors.practisedBefore?.message}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {PRACTISED_BEFORE_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={practisedBefore === option}
                          onClick={() =>
                            setValue('practisedBefore', option as PractisedBeforeOption, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                        />
                      ))}
                    </div>
                  </QuestionBlock>

                  <QuestionBlock
                    question="How often do you currently exercise?"
                    required
                    error={errors.exerciseFrequency?.message}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {EXERCISE_FREQUENCY_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={exerciseFrequency === option}
                          onClick={() =>
                            setValue(
                              'exerciseFrequency',
                              option as ExerciseFrequencyOption,
                              { shouldValidate: true, shouldDirty: true }
                            )
                          }
                        />
                      ))}
                    </div>
                  </QuestionBlock>
                </>
              )}

              {step === 3 && (
                <>
                  <QuestionBlock
                    question="What would you like to achieve through yoga?"
                    hint="Select all that apply."
                    required
                    error={errors.trainingGoals?.message}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {TRAINING_GOAL_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          type="checkbox"
                          label={option}
                          selected={trainingGoals.includes(option)}
                          onClick={() => toggleGoal(option)}
                        />
                      ))}
                    </div>
                  </QuestionBlock>

                  {trainingGoals.includes('Other') && (
                    <QuestionBlock
                      id="trainingGoalsOther"
                      question="Please specify your other goal"
                      required
                      error={errors.trainingGoalsOther?.message}
                    >
                      <input
                        id="trainingGoalsOther"
                        type="text"
                        placeholder="Describe your goal briefly..."
                        className={textInputClass}
                        {...register('trainingGoalsOther')}
                      />
                    </QuestionBlock>
                  )}

                  <QuestionBlock
                    question="What is your main priority right now?"
                    hint="Choose one primary focus."
                    required
                    error={errors.mainPriority?.message}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {MAIN_PRIORITY_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={mainPriority === option}
                          onClick={() =>
                            setValue('mainPriority', option as MainPriorityOption, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                        />
                      ))}
                    </div>
                  </QuestionBlock>
                </>
              )}

              {step === 4 && (
                <>
                  <QuestionBlock
                    question="Which training programme are you interested in?"
                    required
                    error={errors.selectedProgramme?.message}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {PROGRAMME_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={selectedProgramme === option}
                          onClick={() =>
                            setValue('selectedProgramme', option as ProgrammeOption, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                        />
                      ))}
                    </div>
                  </QuestionBlock>

                  {/* Conditional Programme-Specific Questions */}
                  {selectedProgramme === 'Private 1-to-1 online coaching' && (
                    <QuestionBlock
                      question="Which coaching style suits you best?"
                      required
                      error={errors.privateCoachingStyle?.message}
                    >
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {[
                          'Personalized individual attention',
                          'Structured long-term programme',
                        ].map((option) => (
                          <SelectionCard
                            key={option}
                            label={option}
                            selected={privateCoachingStyle === option}
                            onClick={() =>
                              setValue('privateCoachingStyle', option, {
                                shouldValidate: true,
                                shouldDirty: true,
                              })
                            }
                          />
                        ))}
                      </div>
                    </QuestionBlock>
                  )}

                  {selectedProgramme === 'Handstand training' && (
                    <QuestionBlock
                      question="Can you currently hold a handstand?"
                      required
                      error={errors.handstandHoldStatus?.message}
                    >
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {['Yes', 'Against the wall', 'Not yet'].map((option) => (
                          <SelectionCard
                            key={option}
                            label={option}
                            selected={handstandHoldStatus === option}
                            onClick={() =>
                              setValue('handstandHoldStatus', option, {
                                shouldValidate: true,
                                shouldDirty: true,
                              })
                            }
                          />
                        ))}
                      </div>
                    </QuestionBlock>
                  )}

                  {selectedProgramme === 'Fat loss transformation' && (
                    <QuestionBlock
                      question="What is your main goal?"
                      required
                      error={errors.fatLossGoal?.message}
                    >
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {[
                          'Improve fitness',
                          'Improve body composition',
                          'Build healthy habits',
                        ].map((option) => (
                          <SelectionCard
                            key={option}
                            label={option}
                            selected={fatLossGoal === option}
                            onClick={() =>
                              setValue('fatLossGoal', option, {
                                shouldValidate: true,
                                shouldDirty: true,
                              })
                            }
                          />
                        ))}
                      </div>
                    </QuestionBlock>
                  )}

                  {selectedProgramme === 'Advanced yoga training' && (
                    <QuestionBlock
                      question="What best describes your current practice level?"
                      required
                      error={errors.advancedPracticeLevel?.message}
                    >
                      <div className="grid gap-2.5">
                        {[
                          'Building toward intermediate transitions & inversions',
                          'Consistent intermediate practice seeking advanced postures',
                          'Advanced practitioner refining control and mastery',
                        ].map((option) => (
                          <SelectionCard
                            key={option}
                            label={option}
                            selected={advancedPracticeLevel === option}
                            onClick={() =>
                              setValue('advancedPracticeLevel', option, {
                                shouldValidate: true,
                                shouldDirty: true,
                              })
                            }
                          />
                        ))}
                      </div>
                    </QuestionBlock>
                  )}
                </>
              )}

              {step === 5 && (
                <>
                  <QuestionBlock
                    question="Do you currently have any injuries, physical limitations or medical conditions that may affect your yoga practice?"
                    required
                    error={errors.hasHealthCondition?.message}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {HEALTH_CONDITION_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={hasHealthCondition === option}
                          onClick={() => {
                            setValue(
                              'hasHealthCondition',
                              option as HealthConditionOption,
                              { shouldValidate: true, shouldDirty: true }
                            );
                            if (option !== 'Yes') {
                              setValue('healthConditionDetails', '');
                            }
                          }}
                        />
                      ))}
                    </div>
                  </QuestionBlock>

                  {hasHealthCondition === 'Yes' && (
                    <QuestionBlock
                      id="healthConditionDetails"
                      question="Please briefly describe."
                      optional
                      error={errors.healthConditionDetails?.message}
                    >
                      <input
                        id="healthConditionDetails"
                        type="text"
                        placeholder="e.g., Lower back sensitivity, wrist strain..."
                        className={textInputClass}
                        {...register('healthConditionDetails')}
                      />
                    </QuestionBlock>
                  )}

                  <QuestionBlock
                    question="How many days per week can you dedicate to training?"
                    required
                    error={errors.weeklyDays?.message}
                  >
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                      {WEEKLY_DAYS_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={weeklyDays === option}
                          onClick={() =>
                            setValue('weeklyDays', option as WeeklyDaysOption, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                        />
                      ))}
                    </div>
                  </QuestionBlock>

                  <QuestionBlock
                    question="When would you prefer to train?"
                    required
                    error={errors.preferredTime?.message}
                  >
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {PREFERRED_TIME_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={preferredTime === option}
                          onClick={() =>
                            setValue('preferredTime', option as PreferredTimeOption, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                        />
                      ))}
                    </div>
                  </QuestionBlock>

                  <QuestionBlock
                    question="How soon would you like to begin?"
                    required
                    error={errors.startDate?.message}
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      {START_TIMELINE_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={startDate === option}
                          onClick={() =>
                            setValue('startDate', option as StartTimelineOption, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                        />
                      ))}
                    </div>
                  </QuestionBlock>
                </>
              )}

              {step === 6 && (
                <>
                  <QuestionBlock
                    question="How did you discover me?"
                    required
                    error={errors.discoverySource?.message}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {DISCOVERY_SOURCE_OPTIONS.map((option) => (
                        <SelectionCard
                          key={option}
                          label={option}
                          selected={discoverySource === option}
                          onClick={() => {
                            setValue(
                              'discoverySource',
                              option as DiscoverySourceOption,
                              { shouldValidate: true, shouldDirty: true }
                            );
                            if (option !== 'Other') {
                              setValue('discoveryOther', '');
                            }
                          }}
                        />
                      ))}
                    </div>
                  </QuestionBlock>

                  {discoverySource === 'Other' && (
                    <QuestionBlock
                      id="discoveryOther"
                      question="Where did you discover me?"
                      optional
                      error={errors.discoveryOther?.message}
                    >
                      <input
                        id="discoveryOther"
                        type="text"
                        placeholder="Please specify..."
                        className={textInputClass}
                        {...register('discoveryOther')}
                      />
                    </QuestionBlock>
                  )}

                  <QuestionBlock
                    id="additionalMessage"
                    question="Do you have anything else you would like me to know about your goals?"
                    optional
                    error={errors.additionalMessage?.message}
                  >
                    <textarea
                      id="additionalMessage"
                      rows={3}
                      placeholder="Any context, specific poses, or questions..."
                      className={textInputClass}
                      {...register('additionalMessage')}
                    />
                  </QuestionBlock>

                  <QuestionBlock
                    id="instagramUsername"
                    question="What is your Instagram username?"
                    optional
                    error={errors.instagramUsername?.message}
                  >
                    <input
                      id="instagramUsername"
                      type="text"
                      placeholder="@yourusername"
                      className={textInputClass}
                      {...register('instagramUsername')}
                    />
                  </QuestionBlock>

                  <div className="border border-bordergrey bg-ivory p-4 sm:p-5">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={privacyConsent}
                        onChange={(e) =>
                          setValue('privacyConsent', e.target.checked, {
                            shouldValidate: true,
                          })
                        }
                        className="mt-1 h-4 w-4 accent-sage-dark"
                      />
                      <span className="text-sm leading-relaxed text-charcoal/90">
                        I agree to share these details with Anshul Kharola for the purpose
                        of discussing yoga coaching and training.
                      </span>
                    </label>
                    {errors.privacyConsent?.message && (
                      <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                        {errors.privacyConsent.message}
                      </p>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <FormNavigation
            currentStep={step}
            totalSteps={totalSteps}
            onPrev={handlePrevious}
            onNext={handleContinue}
            isSubmitting={isSubmitting}
          />
        </form>
      </div>
    </section>
  );
};
