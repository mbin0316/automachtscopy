import { z, type ZodError } from 'zod';

export const PROJECT_TYPES = [
  'Web application',
  'Business system',
  'Mobile product',
  'API or integration',
  'AI and automation',
  'Modernisation and support',
  'Not sure yet',
] as const;

export const CONTACT_FIELD_NAMES = [
  'name',
  'business',
  'email',
  'project-type',
  'message',
  'website',
] as const;

export type ContactFieldName = typeof CONTACT_FIELD_NAMES[number];
export type ContactFieldErrors = Partial<Record<ContactFieldName | 'form', string>>;

const singleLine = /^[^\r\n]*$/;

export const contactRequestSchema = z.strictObject({
  name: z.string({ error: 'Enter your name.' })
    .trim()
    .min(2, 'Enter a name between 2 and 100 characters.')
    .max(100, 'Enter a name between 2 and 100 characters.')
    .regex(singleLine, 'Enter a name between 2 and 100 characters.'),
  business: z.string({ error: 'Enter a valid company name.' })
    .trim()
    .max(120, 'Company name must be 120 characters or fewer.')
    .regex(singleLine, 'Company name must be on one line.')
    .optional()
    .default(''),
  email: z.string({ error: 'Enter a valid email address.' })
    .trim()
    .max(254, 'Enter a valid email address.')
    .regex(singleLine, 'Enter a valid email address.')
    .email('Enter a valid email address.')
    .transform((email) => email.toLowerCase()),
  'project-type': z.enum(PROJECT_TYPES, { error: 'Select a valid project type.' }),
  message: z.string({ error: 'Tell us a little about your project.' })
    .trim()
    .min(10, 'Your message must be between 10 and 5,000 characters.')
    .max(5_000, 'Your message must be between 10 and 5,000 characters.'),
  website: z.string({ error: 'Invalid form submission.' })
    .trim()
    .max(200, 'Invalid form submission.')
    .optional()
    .default(''),
});

export const contactPayloadSchema = contactRequestSchema.transform((data) => ({
  name: data.name,
  business: data.business,
  email: data.email,
  projectType: data['project-type'],
  message: data.message,
  website: data.website,
}));

export type ContactRequest = z.output<typeof contactRequestSchema>;
export type ContactPayload = z.output<typeof contactPayloadSchema>;

const contactFieldNameSet = new Set<string>(CONTACT_FIELD_NAMES);

export function getContactFieldErrors(error: ZodError): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  for (const issue of error.issues) {
    const path = issue.path[0];
    const field = typeof path === 'string' && contactFieldNameSet.has(path)
      ? path as ContactFieldName
      : 'form';
    errors[field] ??= issue.message;
  }

  return errors;
}
