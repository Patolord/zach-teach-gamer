/**
 * Public survey URLs (Google Forms, Typeform, etc.), set with env vars at build
 * time. Until a survey exists its button leads to the contact page.
 */

export const WORKSHOP_HOST_SURVEY_URL =
  process.env.NEXT_PUBLIC_SURVEY_WORKSHOP_HOST || "/contact";

export const PARTNER_INTAKE_SURVEY_URL =
  process.env.NEXT_PUBLIC_SURVEY_PARTNER || "/contact";

export const SPONSOR_INTAKE_SURVEY_URL =
  process.env.NEXT_PUBLIC_SURVEY_SPONSOR || "/contact";
