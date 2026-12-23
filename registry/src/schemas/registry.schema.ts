import { z } from 'zod';

export const ATOMIC_LAYERS = [
  'atom',
  'molecule',
  'organism',
  'page-template',
  'multi-page-template',
  'email-template',
  'other',
] as const;

export const SUPPORTED_STACKS = [
  'html',
  'react',
  'vue',
  'svelte',
  'solid',
  'react-native',
  'wordpress',
  'php',
] as const;

export const registryFileSchema = z.object({
  path: z.string().min(1, 'File path is required'),
  target: z.string().optional(),
  stack: z.enum(SUPPORTED_STACKS),
});

export const registryJsonSchema = z.object({
  $schema: z.string().url().optional(),
  name: z
    .string()
    .min(2)
    .max(64)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Name must be lowercase kebab-case (e.g. "auth-login-card")'
    ),
  version: z
    .string()
    .regex(/^\d+\.\d+\.\d+(?:-[\w.]+)?$/, 'Version must be valid semver (e.g. 1.0.0)'),
  description: z.string().min(10).max(240),
  layer: z.enum(ATOMIC_LAYERS),
  stacks: z.array(z.enum(SUPPORTED_STACKS)).min(1, 'At least one stack is required'),
  repository: z
    .string()
    .url()
    .regex(
      /^https:\/\/.+/,
      'Repository must be a public HTTPS URL (GitHub, GitLab, Bitbucket, Codeberg, etc.)'
    ),
  rawBaseUrl: z.string().url().optional(),
  boodooVersion: z.string().default('>=1.4.7'),
  license: z.string().default('MIT'),
  keywords: z.array(z.string().min(1).max(32)).max(10).default([]),
  dependencies: z.record(z.string(), z.string()).default({}),
  files: z.array(registryFileSchema).min(1, 'At least one component file is required'),
  previewUrl: z.string().url().optional(),
  author: z.object({
    name: z.string().min(1),
    github: z.string().min(1),
    url: z.string().url().optional(),
  }),
});

export type RegistryJson = z.infer<typeof registryJsonSchema>;
export type AtomicLayer = (typeof ATOMIC_LAYERS)[number];
export type SupportedStack = (typeof SUPPORTED_STACKS)[number];
