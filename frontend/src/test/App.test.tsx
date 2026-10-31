import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../context/AuthContext.js';
import { App } from '../App.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { SourceIndicator } from '../components/ui/SourceIndicator.js';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock fetch globally
global.fetch = vi.fn();

const renderWithProviders = (initialRoute = '/') => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('Evoltrixa Frontend Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
    (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: 'Unauthorized' }),
    });
  });

  it('renders landing page with headline, architecture highlights, and call to action', async () => {
    renderWithProviders('/');

    expect(screen.getByText(/Evolve from academic foundations to industry placement readiness/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sign In/i })).toBeInTheDocument();
    expect(screen.getByText(/14 Connected Modules/i)).toBeInTheDocument();
    expect(screen.getByText(/Placement Readiness Indicator/i)).toBeInTheDocument();
  });

  it('navigates to Login page and displays login form', async () => {
    renderWithProviders('/login');

    expect(screen.getByRole('heading', { name: /Sign in to your account/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('student@university.edu')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
    expect(screen.getByText(/admin@evoltrixa.edu/i)).toBeInTheDocument();
  });

  it('navigates to Register page and displays registration form', async () => {
    renderWithProviders('/register');

    expect(screen.getByRole('heading', { name: /Create your student profile/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g. Priya Sharma')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('name@university.edu')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('At least 6 characters')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Complete Account Registration/i })).toBeInTheDocument();
  });

  it('redirects unauthenticated users attempting to access /dashboard to /login', async () => {
    renderWithProviders('/dashboard');

    expect(await screen.findByRole('heading', { name: /Sign in to your account/i })).toBeInTheDocument();
  });

  describe('UI Design System Components', () => {
    it('renders Badge with correct variant styling and label', () => {
      const { container } = render(<Badge variant="success">Verified Match</Badge>);
      expect(screen.getByText('Verified Match')).toBeInTheDocument();
      expect(container.firstChild).toHaveClass('bg-emerald-50');
      expect(container.firstChild).toHaveClass('text-emerald-700');
    });

    it('renders Button with variants and handles clicks', () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick} variant="primary">Launch Assessment</Button>);
      const btn = screen.getByRole('button', { name: /Launch Assessment/i });
      expect(btn).toBeInTheDocument();
      btn.click();
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('renders ProgressBar with percentage display and custom styling', () => {
      render(<ProgressBar value={72} max={100} showPercent label="Placement Readiness" />);
      expect(screen.getByText('Placement Readiness')).toBeInTheDocument();
      expect(screen.getByText('72%')).toBeInTheDocument();
    });

    it('renders SourceIndicator correctly tagging deterministic engine provenance', () => {
      render(<SourceIndicator source="deterministic_engine" />);
      expect(screen.getByText('Deterministic Engine')).toBeInTheDocument();
    });

    it('renders SourceIndicator correctly tagging AI model provenance', () => {
      render(<SourceIndicator source="ai" />);
      expect(screen.getByText('AI Inference Engine')).toBeInTheDocument();
    });
  });
});
