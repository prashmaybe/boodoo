import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Component } from '../models/Component.js';
import { registryJsonSchema, SupportedStack } from '../schemas/registry.schema.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/boodoo-registry';

interface StarterSpec {
  name: string;
  description: string;
  stacks: SupportedStack[];
  entryFile: string;
  keywords: string[];
}

const STARTERS: StarterSpec[] = [
  {
    name: 'boodoo-starter-html-saas',
    description: 'Zero-dependency HTML/CSS SaaS starter template built with the Boodoo Framework.',
    stacks: ['html'],
    entryFile: 'index.html',
    keywords: ['starter', 'html', 'saas', 'template'],
  },
  {
    name: 'boodoo-starter-angular',
    description:
      'Angular starter template integrated with the Boodoo Framework design tokens and components.',
    stacks: ['html'],
    entryFile: 'package.json',
    keywords: ['starter', 'angular', 'template'],
  },
  {
    name: 'boodoo-starter-astro',
    description:
      'Astro starter template styled with the Boodoo Framework for fast content-driven sites.',
    stacks: ['html'],
    entryFile: 'package.json',
    keywords: ['starter', 'astro', 'template'],
  },
  {
    name: 'boodoo-starter-capacitor',
    description:
      'Capacitor cross-platform mobile starter template powered by the Boodoo Framework.',
    stacks: ['html', 'react'],
    entryFile: 'package.json',
    keywords: ['starter', 'capacitor', 'mobile', 'template'],
  },
  {
    name: 'boodoo-starter-chrome-extension',
    description: 'Chrome browser extension starter template styled with the Boodoo Framework.',
    stacks: ['html'],
    entryFile: 'manifest.json',
    keywords: ['starter', 'chrome-extension', 'browser', 'template'],
  },
  {
    name: 'boodoo-starter-electron',
    description: 'Electron desktop application starter template built with the Boodoo Framework.',
    stacks: ['html'],
    entryFile: 'package.json',
    keywords: ['starter', 'electron', 'desktop', 'template'],
  },
  {
    name: 'boodoo-starter-expo',
    description: 'Expo React Native starter template using Boodoo Framework mobile design tokens.',
    stacks: ['react-native'],
    entryFile: 'package.json',
    keywords: ['starter', 'expo', 'react-native', 'mobile'],
  },
  {
    name: 'boodoo-starter-html',
    description: 'Minimal HTML and CSS starter template for the Boodoo Framework.',
    stacks: ['html'],
    entryFile: 'index.html',
    keywords: ['starter', 'html', 'css', 'template'],
  },
  {
    name: 'boodoo-starter-meteor',
    description: 'Meteor full-stack web starter template styled with the Boodoo Framework.',
    stacks: ['html', 'react'],
    entryFile: 'package.json',
    keywords: ['starter', 'meteor', 'fullstack', 'template'],
  },
  {
    name: 'boodoo-starter-nextjs',
    description: 'Next.js starter template integrated with the Boodoo Framework design system.',
    stacks: ['react'],
    entryFile: 'package.json',
    keywords: ['starter', 'nextjs', 'react', 'template'],
  },
  {
    name: 'boodoo-starter-react',
    description: 'React (Vite) starter template integrated with the Boodoo Framework.',
    stacks: ['react'],
    entryFile: 'package.json',
    keywords: ['starter', 'react', 'vite', 'template'],
  },
  {
    name: 'boodoo-starter-react-native',
    description:
      'React Native starter template built with Boodoo Framework mobile tokens and components.',
    stacks: ['react-native'],
    entryFile: 'package.json',
    keywords: ['starter', 'react-native', 'mobile', 'template'],
  },
  {
    name: 'boodoo-starter-react-saas',
    description: 'React SaaS multi-page starter template built with the Boodoo Framework.',
    stacks: ['react'],
    entryFile: 'package.json',
    keywords: ['starter', 'react', 'saas', 'template'],
  },
  {
    name: 'boodoo-starter-sveltekit',
    description: 'SvelteKit starter template styled with the Boodoo Framework design system.',
    stacks: ['svelte'],
    entryFile: 'package.json',
    keywords: ['starter', 'sveltekit', 'svelte', 'template'],
  },
  {
    name: 'boodoo-starter-tauri',
    description: 'Tauri lightweight desktop starter template powered by the Boodoo Framework.',
    stacks: ['html'],
    entryFile: 'package.json',
    keywords: ['starter', 'tauri', 'desktop', 'template'],
  },
  {
    name: 'boodoo-starter-vue',
    description: 'Vue starter template integrated with the Boodoo Framework design system.',
    stacks: ['vue'],
    entryFile: 'package.json',
    keywords: ['starter', 'vue', 'vite', 'template'],
  },
  {
    name: 'boodoo-starter-vue-saas',
    description: 'Vue SaaS multi-page starter template built with the Boodoo Framework.',
    stacks: ['vue'],
    entryFile: 'package.json',
    keywords: ['starter', 'vue', 'saas', 'template'],
  },
  {
    name: 'boodoo-starter-wordpress',
    description: 'WordPress starter theme template styled with the Boodoo Framework.',
    stacks: ['wordpress', 'php'],
    entryFile: 'style.css',
    keywords: ['starter', 'wordpress', 'php', 'theme'],
  },
];

async function run(): Promise<void> {
  await mongoose.connect(MONGODB_URI);

  let owner = await User.findOne({ username: 'prashmaybe' });
  if (!owner) {
    const passwordHash = await bcrypt.hash('boodoo-official-seed-account', 10);
    owner = await User.create({
      username: 'prashmaybe',
      email: 'official@boodooframework.com',
      passwordHash,
    });
    console.log('[seed] Created official publisher user: prashmaybe');
  }

  for (const spec of STARTERS) {
    const payload = registryJsonSchema.parse({
      name: spec.name,
      version: '1.0.0',
      description: spec.description,
      layer: 'multi-page-template',
      stacks: spec.stacks,
      repository: `https://github.com/prashmaybe/${spec.name}`,
      boodooVersion: '>=1.0.0',
      license: 'MIT',
      keywords: spec.keywords,
      dependencies: {},
      files: [{ path: spec.entryFile, stack: spec.stacks[0] }],
      author: {
        name: 'Boodoo Framework',
        github: 'prashmaybe',
        url: 'https://github.com/prashmaybe',
      },
    });

    await Component.findOneAndUpdate(
      { name: payload.name, version: payload.version },
      { ...payload, owner: owner._id, isLatest: true },
      { upsert: true, new: true }
    );
    console.log(`[seed] Registered ${payload.name}`);
  }

  await mongoose.disconnect();
  console.log(`[seed] Done. Registered ${STARTERS.length} starter repositories.`);
}

run().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
