/* Brain Spark Knowledge Management Platform - UI Components Index */
/* Implementation based on TreeQuest Agent recommendations */

// Base Components
export { Button, type ButtonProps } from './Button/Button';
export { Card, CardContent, CardHeader, CardTitle, type CardProps } from './Card/Card';
export { Badge, type BadgeProps } from './Badge/Badge';
export { Input, type InputProps } from './Input/Input';
export { Dropdown } from './Dropdown';
export { Modal } from './Modal';

// Layout Components - Placeholder exports for future implementation
export type ContainerProps = any;
export type GridProps = any;
export type StackProps = any;

// Interactive Components - Placeholder exports for future implementation
export type LoadingStatesProps = any;
export type FloatingElementsProps = any;

// Typography Components - Placeholder exports for future implementation
export type TextProps = any;
export type HeadingProps = any;

// Form Components - Placeholder exports for future implementation
export type FormFieldProps = any;
export { Switch, type SwitchProps } from './Switch/Switch';

// Feedback Components - Placeholder exports for future implementation
export type AlertProps = any;
export { Toast, type ToastProps } from './Toast/Toast';

// Navigation Components - Placeholder exports for future implementation
export type NavLinkProps = any;
export { Breadcrumb, type BreadcrumbProps } from './Breadcrumb/Breadcrumb';

// Component Types
export type ComponentSize = 'sm' | 'md' | 'lg';
export type ComponentVariant = 'primary' | 'secondary' | 'actionable' | 'ghost';
export type ComponentState = 'default' | 'hover' | 'active' | 'disabled' | 'loading';

// Theme Types
export type BrainSparkTheme = {
  colors: {
    primary: string;
    secondary: string;
    actionable: string;
    background: string;
    text: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
};