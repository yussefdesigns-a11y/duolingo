import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  
  const baseStyles = "font-extrabold uppercase tracking-wide rounded-2xl transition-all duration-100 flex items-center justify-center btn-press focus:outline-none";
  
  const variants = {
    primary: "bg-blue-500 text-white border-b-4 border-blue-700 active:border-b-0 hover:bg-blue-400",
    secondary: "bg-slate-200 text-slate-500 border-b-4 border-slate-300 active:border-b-0 hover:bg-slate-100",
    danger: "bg-rose-500 text-white border-b-4 border-rose-700 active:border-b-0 hover:bg-rose-400",
    success: "bg-green-500 text-white border-b-4 border-green-700 active:border-b-0 hover:bg-green-400",
    outline: "bg-transparent text-slate-500 border-2 border-slate-200 hover:bg-slate-50 border-b-4 active:border-b-2",
    ghost: "bg-transparent text-blue-500 hover:bg-blue-50 border-0 shadow-none"
  };

  const sizes = {
    sm: "px-4 py-2 text-sm h-10",
    md: "px-6 py-3 text-base h-12",
    lg: "px-8 py-4 text-lg h-14"
  };

  const width = fullWidth ? "w-full" : "";

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${width} ${className} disabled:opacity-50 disabled:cursor-not-allowed disabled:active:transform-none disabled:active:border-b-4`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;