import type { Bookmark, Collection } from '../types';

export const demoBookmarks: Bookmark[] = [
  {
    id: 'demo-1',
    user_id: 'demo-user-123',
    url: 'https://twitter.com/elonmusk/status/1234567890',
    title: 'Elon Musk on AI Safety',
    description: 'Important insights about artificial intelligence safety and alignment challenges.',
    tags: ['AI', 'Technology', 'Safety'],
    thumbnail_url: 'https://pbs.twimg.com/profile_images/1590968738358079488/IY9Gx6Ok_400x400.jpg',
    content: 'AI safety is crucial for humanity\'s future. We need to ensure that artificial intelligence remains aligned with human values.',
    is_thread: true,
    thread_id: 'thread-1',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: 'demo-2',
    user_id: 'demo-user-123',
    url: 'https://www.nature.com/articles/d41586-023-02099-4',
    title: 'Breakthrough in Quantum Computing',
    description: 'Scientists achieve major milestone in quantum error correction.',
    tags: ['Quantum', 'Science', 'Computing'],
    thumbnail_url: 'https://media.nature.com/lw1024/magazine-assets/d41586-023-02099-4/d41586-023-02099-4_25471234.jpg',
    content: 'Researchers have demonstrated a significant breakthrough in quantum error correction...',
    is_thread: false,
    thread_id: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    id: 'demo-3',
    user_id: 'demo-user-123',
    url: 'https://github.com/microsoft/TypeScript',
    title: 'TypeScript - JavaScript with syntax for types',
    description: 'TypeScript is a strongly typed programming language that builds on JavaScript.',
    tags: ['TypeScript', 'Programming', 'JavaScript'],
    thumbnail_url: 'https://raw.githubusercontent.com/microsoft/TypeScript/main/doc/logo.svg',
    content: 'TypeScript extends JavaScript by adding type definitions, making it easier to build large applications.',
    is_thread: false,
    thread_id: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), // 3 days ago
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
  {
    id: 'demo-4',
    user_id: 'demo-user-123',
    url: 'https://react.dev/learn',
    title: 'React Documentation - Learn React',
    description: 'The official React documentation with interactive examples and tutorials.',
    tags: ['React', 'Frontend', 'Web Development'],
    thumbnail_url: 'https://react.dev/images/home/conf2021/cover.svg',
    content: 'Learn React from the ground up with interactive examples and comprehensive guides.',
    is_thread: false,
    thread_id: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(), // 4 days ago
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
  },
  {
    id: 'demo-5',
    user_id: 'demo-user-123',
    url: 'https://tailwindcss.com/docs',
    title: 'Tailwind CSS Documentation',
    description: 'A utility-first CSS framework for rapidly building custom user interfaces.',
    tags: ['CSS', 'Design', 'Frontend'],
    thumbnail_url: 'https://tailwindcss.com/_next/static/media/social-card-large.a6e71726.jpg',
    content: 'Tailwind CSS is a utility-first CSS framework packed with classes that can be composed to build any design.',
    is_thread: false,
    thread_id: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(), // 5 days ago
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
  },
];

export const demoCollections: Collection[] = [
  {
    id: 'collection-1',
    user_id: 'demo-user-123',
    name: 'AI & Technology',
    description: 'Latest developments in artificial intelligence and emerging technologies',
    is_public: false,
    bookmark_ids: ['demo-1', 'demo-2'],
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: 'collection-2',
    user_id: 'demo-user-123',
    name: 'Web Development',
    description: 'Resources for modern web development with React, TypeScript, and CSS',
    is_public: true,
    bookmark_ids: ['demo-3', 'demo-4', 'demo-5'],
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
];