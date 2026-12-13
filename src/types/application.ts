export type AgeGroup =
  | 'Under 18'
  | '18–24'
  | '25–34'
  | '35–44'
  | '45–54'
  | '55+';

export type YogaExperienceLevel =
  | 'Complete beginner'
  | 'Beginner'
  | 'Intermediate'
  | 'Advanced'
  | 'Experienced practitioner';

export type PractisedBeforeOption =
  | 'Yes, regularly'
  | 'Occasionally'
  | 'I am just starting';

export type ExerciseFrequencyOption =
  | 'Rarely'
  | '1–2 times per week'
  | '3–4 times per week'
  | 'Almost every day';

export type MainPriorityOption =
  | 'Handstand mastery'
  | 'Fat loss'
  | 'Advanced yoga'
  | 'Flexibility'
  | 'Strength'
  | 'General fitness';

export type ProgrammeOption =
  | 'Private 1-to-1 online coaching'
  | 'Advanced yoga training'
  | 'Handstand training'
  | 'Fat loss transformation'
  | 'Online group sessions'
  | 'Not sure, I need guidance';

export type HealthConditionOption =
  | 'No'
  | 'Yes'
  | 'Prefer to discuss privately';

export type WeeklyDaysOption =
  | '2 days'
  | '3 days'
  | '4 days'
  | '5 days'
  | '6+ days';

export type PreferredTimeOption =
  | 'Early morning'
  | 'Morning'
  | 'Afternoon'
  | 'Evening'
  | 'Flexible';

export type StartTimelineOption =
  | 'Immediately'
  | 'Within one week'
  | 'Within two weeks'
  | 'Later';

export type DiscoverySourceOption =
  | 'Instagram'
  | 'Friend recommendation'
  | 'YouTube'
  | 'Google'
  | 'Other';

export interface ApplicationFormValues {
  // Step 1: Basic Information
  fullName: string;
  ageGroup: AgeGroup | '';
  countryCode: string;
  whatsappLocalNumber: string;
  email: string;
  location: string;

  // Step 2: Yoga Experience
  yogaExperience: YogaExperienceLevel | '';
  practisedBefore: PractisedBeforeOption | '';
  exerciseFrequency: ExerciseFrequencyOption | '';

  // Step 3: Training Goals
  trainingGoals: string[];
  trainingGoalsOther: string;
  mainPriority: MainPriorityOption | '';

  // Step 4: Choose Your Programme + Conditional Follow-Ups
  selectedProgramme: ProgrammeOption | '';
  privateCoachingStyle: string;
  handstandHoldStatus: string;
  fatLossGoal: string;
  advancedPracticeLevel: string;

  // Step 5: Health and Training Preferences
  hasHealthCondition: HealthConditionOption | '';
  healthConditionDetails: string;
  weeklyDays: WeeklyDaysOption | '';
  preferredTime: PreferredTimeOption | '';
  startDate: StartTimelineOption | '';

  // Step 6: Final Details & Consent
  discoverySource: DiscoverySourceOption | '';
  discoveryOther: string;
  additionalMessage: string;
  instagramUsername: string;
  privacyConsent: boolean;
}

export interface SubmissionResult {
  success: boolean;
  sheetSaved?: boolean;
  emailSent?: boolean;
  duplicate?: boolean;
  submissionId?: string;
  submittedAt?: string;
  warning?: string;
  error?: string;
}
