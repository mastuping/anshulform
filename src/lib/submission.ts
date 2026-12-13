import type { ApplicationFormValues, SubmissionResult } from '@/types/application';

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined;

export function isSubmissionConfigured(): boolean {
  return Boolean(
    APPS_SCRIPT_URL &&
      APPS_SCRIPT_URL.trim().startsWith('https://script.google.com/')
  );
}

function formatProgrammeSpecificAnswers(values: ApplicationFormValues): string {
  switch (values.selectedProgramme) {
    case 'Private 1-to-1 online coaching':
      return values.privateCoachingStyle
        ? `Preferred style: ${values.privateCoachingStyle}`
        : '—';
    case 'Handstand training':
      return values.handstandHoldStatus
        ? `Current handstand hold: ${values.handstandHoldStatus}`
        : '—';
    case 'Fat loss transformation':
      return values.fatLossGoal ? `Main goal: ${values.fatLossGoal}` : '—';
    case 'Advanced yoga training':
      return values.advancedPracticeLevel
        ? `Current practice level: ${values.advancedPracticeLevel}`
        : '—';
    default:
      return 'N/A';
  }
}

function formatTrainingGoals(values: ApplicationFormValues): string {
  const goals = values.trainingGoals.filter((goal) => goal !== 'Other');
  if (values.trainingGoals.includes('Other') && values.trainingGoalsOther.trim()) {
    goals.push(`Other: ${values.trainingGoalsOther.trim()}`);
  }
  return goals.join(', ');
}

function formatHealthInfo(values: ApplicationFormValues): string {
  if (values.hasHealthCondition === 'Yes' && values.healthConditionDetails.trim()) {
    return `Yes — ${values.healthConditionDetails.trim()}`;
  }
  return values.hasHealthCondition || 'Not specified';
}

function formatDiscoverySource(values: ApplicationFormValues): string {
  if (values.discoverySource === 'Other' && values.discoveryOther.trim()) {
    return `Other: ${values.discoveryOther.trim()}`;
  }
  return values.discoverySource || 'Not specified';
}

function formatWhatsApp(values: ApplicationFormValues): string {
  const cleanLocal = values.whatsappLocalNumber.replace(/\D/g, '');
  return `${values.countryCode} ${cleanLocal}`;
}

export async function submitApplication(
  values: ApplicationFormValues,
  submissionId: string
): Promise<SubmissionResult> {
  if (!isSubmissionConfigured() || !APPS_SCRIPT_URL) {
    return {
      success: false,
      error:
        'Application delivery is not connected yet. Deploy google-apps-script/Code.gs as a Google Apps Script Web App and set VITE_APPS_SCRIPT_URL in your .env file.',
    };
  }

  const submittedAt = new Date().toISOString();

  const payload = {
    submissionId,
    submittedAt,
    fullName: values.fullName.trim(),
    ageGroup: values.ageGroup,
    whatsappNumber: formatWhatsApp(values),
    email: values.email.trim().toLowerCase(),
    location: values.location.trim(),
    yogaExperience: `${values.yogaExperience} (Practised before: ${values.practisedBefore})`,
    exerciseFrequency: values.exerciseFrequency,
    trainingGoals: formatTrainingGoals(values),
    mainPriority: values.mainPriority,
    selectedProgramme: values.selectedProgramme,
    programmeSpecificAnswers: formatProgrammeSpecificAnswers(values),
    healthInformation: formatHealthInfo(values),
    weeklyAvailability: values.weeklyDays,
    preferredTime: values.preferredTime,
    startDate: values.startDate,
    discoverySource: formatDiscoverySource(values),
    instagramUsername: values.instagramUsername.trim(),
    additionalMessage: values.additionalMessage.trim(),
  };

  try {
    // Use text/plain to avoid a CORS preflight OPTIONS request, which Google Apps Script Web Apps do not support.
    const response = await fetch(APPS_SCRIPT_URL.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    const rawText = await response.text();
    let parsed: SubmissionResult | null = null;
    try {
      parsed = JSON.parse(rawText) as SubmissionResult;
    } catch {
      parsed = null;
    }

    if (!response.ok || !parsed?.success || !parsed?.sheetSaved) {
      return {
        success: false,
        error:
          parsed?.error ||
          `Unable to save your application (status ${response.status}). Your answers are preserved—please retry.`,
      };
    }

    return parsed;
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? `Connection failed: ${err.message}. Your answers are safe—please try again.`
          : 'Network error while sending your application. Your answers are preserved—please retry.',
    };
  }
}
