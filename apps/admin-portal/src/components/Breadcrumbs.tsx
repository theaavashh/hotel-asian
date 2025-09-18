'use client';

import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import Link from 'next/link';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  return (
    <nav className={`flex items-center space-x-2 text-sm text-gray-600 ${className}`} aria-label="Breadcrumb">
      <Link 
        href="/dashboard" 
        className="flex items-center space-x-1 hover:text-gray-900 transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>Dashboard</span>
      </Link>
      
      {items.map((item, index) => (
        <>
          <ChevronRight key={`chevron-${index}`} className="w-4 h-4 text-gray-400" />
          {item.href ? (
            <Link 
              key={`link-${index}`}
              href={item.href}
              className="flex items-center space-x-1 hover:text-gray-900 transition-colors"
            >
              {item.icon && <item.icon className="w-4 h-4" />}
              <span>{item.label}</span>
            </Link>
          ) : (
            <span key={`span-${index}`} className="flex items-center space-x-1 text-gray-900 font-medium">
              {item.icon && <item.icon className="w-4 h-4" />}
              <span>{item.label}</span>
            </span>
          )}
        </>
      ))}
    </nav>
  );
}






