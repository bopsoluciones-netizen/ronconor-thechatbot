import React from 'react';

export const Card = ({ children, title, subtitle, className = "" }) => (
    <div className={`card glass ${className}`}>
        {title && <h3 className="mb-1">{title}</h3>}
        {subtitle && <p className="text-muted text-sm mb-4">{subtitle}</p>}
        {children}
    </div>
);

export const Button = ({ children, variant = "primary", className = "", ...props }) => {
    const baseClass = "btn";
    const variantClass = variant === "primary" ? "btn-primary" : "btn-outline";
    return (
        <button className={`${baseClass} ${variantClass} ${className}`} {...props}>
            {children}
        </button>
    );
};

export const SidebarItem = ({ active, icon, label, onClick }) => (
    <div
        onClick={onClick}
        className={`p-2 flex items-center gap-3 rounded cursor-pointer transition-all duration-200 ${active ? 'bg-primary/10 text-primary font-medium' : 'text-muted hover:bg-glass-bg hover:text-white'
            }`}
    >
        {icon}
        <span>{label}</span>
    </div>
);

export const Input = ({ label, ...props }) => (
    <div className="flex flex-col gap-1 w-full">
        {label && <label className="text-xs font-semibold text-muted uppercase">{label}</label>}
        <input
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors"
            {...props}
        />
    </div>
);
