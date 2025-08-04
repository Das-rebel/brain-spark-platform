# Second Brain Web Application

A modern, intelligent bookmark and knowledge management system built with React, TypeScript, and Tailwind CSS, featuring a Japanese stationery-inspired design aesthetic.

## ✨ Features

- **Modern Tech Stack**: React 19 + TypeScript + Vite for optimal development experience
- **Japanese Stationery Design**: Custom Tailwind CSS theme with sage, cream, blush, and ink color palette
- **Type-Safe Development**: Comprehensive TypeScript configuration with strict type checking
- **Code Quality**: ESLint + Prettier + Husky pre-commit hooks for consistent code formatting
- **Absolute Imports**: Configured path aliases for cleaner import statements
- **Development Tools**: Optimized Vite configuration with HMR and build optimization
- **Team Collaboration**: VSCode workspace settings and recommended extensions

## 🚀 Quick Start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   # Edit .env.local with your actual values
   ```

3. **Start development server**

   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000`

## 📦 Project Structure

```
src/
├── components/           # React components
│   ├── ui/              # Reusable UI components
│   ├── layout/          # Layout components
│   ├── forms/           # Form components
│   └── features/        # Feature-specific components
├── hooks/               # Custom React hooks
│   ├── auth/           # Authentication hooks
│   ├── api/            # API hooks
│   └── utils/          # Utility hooks
├── services/           # External service integrations
│   ├── api/            # API services
│   ├── auth/           # Authentication services
│   └── storage/        # Storage services
├── utils/              # Utility functions
│   ├── constants/      # Application constants
│   ├── helpers/        # Helper functions
│   └── config.ts       # Configuration management
├── types/              # TypeScript type definitions
├── context/            # React context providers
├── pages/              # Page components
├── assets/             # Static assets
└── styles/             # Additional styles
```

## 🛠 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run type-check` - Run TypeScript compiler

## 🎨 Design System

The application uses a Japanese stationery-inspired design system with:

### Color Palette

- **Cream**: Primary background (#fdfcf8 to #695937)
- **Sage**: Primary accent (#f6f8f6 to #334133)
- **Blush**: Secondary accent (#fdf5f5 to #732929)
- **Ink**: Text and borders (#f6f6f6 to #3d3d3d)
- **Terracotta**: Warning/emphasis (#fdf6f3 to #723525)

### Typography

- **Sans**: Inter (primary UI font)
- **Serif**: Playfair Display (headings)
- **Mono**: JetBrains Mono (code)

### Spacing & Sizing

- Consistent 8px grid system
- Custom spacing utilities (18, 88, 112, 128)
- Extended border radius options

## 🔧 Configuration

### Environment Variables

See `.env.example` for all available configuration options including:

- Supabase configuration
- Feature flags
- API settings
- External service keys

### Path Aliases

Configured absolute imports for cleaner code:

```typescript
import { Button } from '@components/ui';
import { useAuth } from '@hooks/auth';
import { API_ENDPOINTS } from '@utils/constants';
```

### Code Quality

- **ESLint**: Comprehensive rules for React + TypeScript
- **Prettier**: Consistent code formatting
- **Husky**: Pre-commit hooks for code quality
- **TypeScript**: Strict type checking with path mapping

## 🤝 Development Workflow

1. **Feature Development**: Create feature branches from main
2. **Code Quality**: Pre-commit hooks ensure formatting and linting
3. **Type Safety**: TypeScript strict mode catches errors early
4. **Component Architecture**: Modular component structure for reusability
5. **Testing**: Ready for testing framework integration

## 📋 Next Steps for Team Members

### Agent 2 (Authentication & Supabase)

- Implement authentication hooks in `src/hooks/auth/`
- Set up Supabase client in `src/services/api/`
- Create auth context in `src/context/`
- Configure environment variables for Supabase

### Agent 3 (UI Components & Design)

- Create base UI components in `src/components/ui/`
- Implement layout components in `src/components/layout/`
- Add responsive design utilities
- Create component documentation

### Agent 4 (Advanced Features)

- Implement bookmark management features
- Add search and filtering capabilities
- Create thread detection algorithms
- Build data visualization components

## 📝 Notes

- All exports in index files are commented out until components are created
- Tailwind CSS configured for Tailwind v4 with PostCSS plugin
- VSCode workspace settings optimized for team development
- Git hooks configured for automatic code quality checks

## 🚨 Important

- Copy `.env.example` to `.env.local` and configure your environment variables
- Install recommended VSCode extensions for optimal development experience
- Follow the established folder structure and naming conventions
- Use absolute imports with configured path aliases
