/**
 * Public survey URLs (Google Forms, Typeform, etc.), set with env vars at build
 * time. Undefined until a survey exists; its button then leads to /contact.
 */

export const WORKSHOP_HOST_SURVEY_URL =
  process.env.NEXT_PUBLIC_SURVEY_WORKSHOP_HOST;

export const PARTNER_INTAKE_SURVEY_URL = process.env.NEXT_PUBLIC_SURVEY_PARTNER;

export const SPONSOR_INTAKE_SURVEY_URL = process.env.NEXT_PUBLIC_SURVEY_SPONSOR;
