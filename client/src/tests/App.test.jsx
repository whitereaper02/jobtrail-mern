import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

const MOCK_STATS = {
  success: true,
  data: {
    total: 1,
    activePipeline: 1,
    interviewCount: 1,
    offerCount: 0,
    overdueFollowUps: 0,
    interviewRate: 100,
    byStatus: {
      Saved: 0,
      Applied: 0,
      Screening: 0,
      Interview: 1,
      Offer: 0,
      Rejected: 0,
    },
    byWorkMode: { Remote: 1, Hybrid: 0, Onsite: 0 },
  },
};

const MOCK_APPS = {
  success: true,
  data: [
    {
      _id: '507f1f77bcf86cd799439011',
      company: 'Stripe',
      role: 'Full-Stack Engineer',
      location: 'Remote',
      workMode: 'Remote',
      status: 'Interview',
      priority: 'High',
      source: 'Referral',
      timeline: [
        {
          _id: 't1',
          type: 'StatusChange',
          summary: "Application created in 'Interview' stage.",
          eventDate: '2026-12-10T00:00:00.000Z',
        },
      ],
    },
  ],
  pagination: { total: 1, page: 1, limit: 50, totalPages: 1 },
};

describe('JobTrail App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    global.fetch = vi.fn((url) => {
      if (String(url).includes('/applications/stats')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(MOCK_STATS),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(MOCK_APPS),
      });
    });
  });

  it('renders pipeline summary and fetched application cards', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText('Stripe').length).toBeGreaterThan(0);
    });

    expect(screen.getByText('Full-Stack Engineer')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('validates required fields and salary range in the Add Application modal', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText('Stripe').length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('button', { name: /add application/i }));

    fireEvent.change(screen.getByLabelText(/min compensation/i), { target: { value: '120' } });
    fireEvent.change(screen.getByLabelText(/max compensation/i), { target: { value: '90' } });

    fireEvent.click(screen.getByRole('button', { name: /create application/i }));

    expect(await screen.findByText('Company name is required.')).toBeInTheDocument();
    expect(screen.getByText('Job role is required.')).toBeInTheDocument();
    expect(screen.getByText('Maximum salary must be >= minimum salary.')).toBeInTheDocument();
  });

  it('opens the application detail drawer when clicking a role title and closes on Escape', async () => {
    render(<App />);

    const roleButton = await screen.findByRole('button', { name: 'Full-Stack Engineer' });
    fireEvent.click(roleButton);

    expect(await screen.findByText('Activity Timeline')).toBeInTheDocument();
    expect(screen.getByText("Application created in 'Interview' stage.")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByText('Activity Timeline')).not.toBeInTheDocument();
    });
  });

  it('closes the Add Application modal on Escape and exposes toggle aria-pressed states', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText('Stripe').length).toBeGreaterThan(0);
    });

    const boardButtons = screen.getAllByRole('button', { name: 'Board' });
    expect(boardButtons.length).toBeGreaterThanOrEqual(2);
    boardButtons.forEach((button) => {
      expect(button).toHaveAttribute('aria-pressed', 'false');
    });

    fireEvent.click(screen.getByRole('button', { name: /add application/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
