import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg border text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        filled: 'border-transparent bg-primary-action text-on-solid hover:bg-primary-hover',
        default:
          'border-transparent bg-default-button text-on-light hover:bg-default-button-hover [--icon-fill:currentColor] [&_svg]:text-black',
        outline: 'bg-transparent text-primary border-primary hover:bg-primary/10',
        light: 'border-transparent bg-transparent text-primary hover:bg-primary/10',
        subtle: 'border-transparent bg-transparent text-primary p-1 hover:bg-transparent',
        ghost: 'border-transparent bg-transparent text-primary hover:bg-primary/10',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-7 px-3',
        lg: 'h-11 px-8',
        xl: 'h-14 rounded-full px-10 text-base',
        icon: 'h-10 w-10',
      },
      color: {
        default: '',
        dark: '',
        red: '',
        green: '',
        pink: '',
        teal: '',
      },
    },
    compoundVariants: [
      { variant: 'filled', color: 'dark', className: 'bg-neutral-action hover:bg-neutral-action-hover' },
      {
        variant: 'outline',
        color: 'dark',
        className: 'border-muted-foreground text-foreground hover:bg-accent',
      },
      {
        variant: ['light', 'ghost'],
        color: 'dark',
        className: 'text-foreground hover:bg-accent',
      },
      { variant: 'filled', color: 'red', className: 'bg-destructive hover:bg-destructive-hover' },
      {
        variant: 'outline',
        color: 'red',
        className: 'border-destructive-text text-destructive-text hover:bg-destructive-muted',
      },
      { variant: ['light', 'ghost'], color: 'red', className: 'text-destructive-text hover:bg-destructive-muted' },
      { variant: 'filled', color: 'green', className: 'bg-success hover:bg-success-hover' },
      { variant: 'outline', color: 'green', className: 'border-success-text text-success-text hover:bg-success-muted' },
      { variant: ['light', 'ghost'], color: 'green', className: 'text-success-text hover:bg-success-muted' },
      { variant: 'filled', color: 'pink', className: 'bg-preview-action hover:bg-preview-action-hover' },
      {
        variant: 'outline',
        color: 'pink',
        className: 'border-preview-action-text text-preview-action-text hover:bg-preview-action-muted',
      },
      { variant: ['light', 'ghost'], color: 'pink', className: 'text-preview-action-text hover:bg-preview-action-muted' },
      { variant: 'light', color: ['red', 'green', 'pink', 'teal'], className: 'bg-background' },
    ],
    defaultVariants: {
      variant: 'filled',
      size: 'default',
      color: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  leftIcon?: React.ReactNode;
  radius?: string | number;
  color?: 'default' | 'dark' | 'red' | 'green' | 'pink' | 'teal';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, color, leftIcon, radius, style, ...props }, ref) => {
    const radiusStyle = radius ? { borderRadius: radius as string } : {};
    return (
      <button
        type="button"
        className={cn(buttonVariants({ variant, size, color, className }))}
        ref={ref}
        style={{ ...radiusStyle, ...style }}
        {...props}
      >
        {leftIcon && <span className="mr-2">{leftIcon}</span>}
        {props.children}
      </button>
    );
  },
);
Button.displayName = 'Button';

export { Button };
