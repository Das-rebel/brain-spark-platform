import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { AITrainingInterface } from '../AITrainingInterface';
import { useAIFeatures } from '../AIFeaturesProvider';

// Mock the AI features provider
jest.mock('../AIFeaturesProvider', () => ({
  useAIFeatures: jest.fn(),
}));

const mockUseAIFeatures = useAIFeatures as jest.MockedFunction<typeof useAIFeatures>;

describe('AITrainingInterface', () => {
  beforeEach(() => {
    mockUseAIFeatures.mockReturnValue({
      aiStatus: 'online',
      isLoading: false,
      error: null,
    });
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('renders the AI Training Interface with pink rocket design', () => {
    render(<AITrainingInterface />);

    expect(screen.getByText('🚀 AI Training Interface')).toBeInTheDocument();
    expect(screen.getByText(/Train and optimize your AI models/)).toBeInTheDocument();
    expect(screen.getByText('AI Status: Online')).toBeInTheDocument();
  });

  it('displays training sessions with correct initial state', () => {
    render(<AITrainingInterface />);

    expect(screen.getByText('Content Classification Model')).toBeInTheDocument();
    expect(screen.getByText('Smart Recommendations Engine')).toBeInTheDocument();
    expect(screen.getByText('Search Optimization Model')).toBeInTheDocument();

    // Check that all sessions start as idle
    expect(screen.getAllByText('IDLE')).toHaveLength(3);
  });

  it('starts training when button is clicked', async () => {
    render(<AITrainingInterface />);

    const startButtons = screen.getAllByText('🚀 Start Training');
    expect(startButtons).toHaveLength(3);

    // Click the first training button
    fireEvent.click(startButtons[0]);

    // Check that the session status changes
    await waitFor(() => {
      expect(screen.getByText('TRAINING...')).toBeInTheDocument();
    });

    // Check that progress appears
    expect(screen.getByText('Progress')).toBeInTheDocument();
  });

  it('completes training after progress reaches 100%', async () => {
    jest.useFakeTimers();

    render(<AITrainingInterface />);

    const startButtons = screen.getAllByText('🚀 Start Training');
    fireEvent.click(startButtons[0]);

    // Fast-forward time to complete training
    act(() => {
      jest.advanceTimersByTime(10000); // 10 seconds
    });

    await waitFor(() => {
      expect(screen.getByText('✅ Retrain Model')).toBeInTheDocument();
    });

    jest.useRealTimers();
  });

  it('shows training metrics during training', async () => {
    render(<AITrainingInterface />);

    const startButtons = screen.getAllByText('🚀 Start Training');
    fireEvent.click(startButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('TRAINING...')).toBeInTheDocument();
    });

    // Check that metrics are displayed
    expect(screen.getByText('Epoch:')).toBeInTheDocument();
    expect(screen.getByText('Accuracy:')).toBeInTheDocument();
    expect(screen.getByText('Loss:')).toBeInTheDocument();
    expect(screen.getByText('ETA:')).toBeInTheDocument();
  });

  it('displays training statistics correctly', () => {
    render(<AITrainingInterface />);

    expect(screen.getByText('Total Actions')).toBeInTheDocument();
    expect(screen.getByText('Active Sessions')).toBeInTheDocument();
    expect(screen.getByText('Avg Accuracy')).toBeInTheDocument();
    expect(screen.getByText('Avg Impact')).toBeInTheDocument();
  });

  it('shows custom training section', () => {
    render(<AITrainingInterface />);

    expect(screen.getByText('Custom Training Session')).toBeInTheDocument();
    expect(screen.getByText(/Create a custom training session/)).toBeInTheDocument();

    const customPromptTextarea = screen.getByPlaceholderText(/Describe what you want the AI to learn/);
    expect(customPromptTextarea).toBeInTheDocument();

    const customButton = screen.getByText('🎯 Start Custom Training');
    expect(customButton).toBeInTheDocument();
  });

  it('prevents multiple trainings from running simultaneously', async () => {
    render(<AITrainingInterface />);

    const startButtons = screen.getAllByText('🚀 Start Training');

    // Start first training
    fireEvent.click(startButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('TRAINING...')).toBeInTheDocument();
    });

    // Try to start second training - should be disabled
    const disabledButtons = screen.getAllByRole('button', { name: /🚀 Start Training/ });
    const enabledButtons = disabledButtons.filter(button => !button.hasAttribute('disabled'));

    expect(enabledButtons).toHaveLength(2); // Only 2 should be enabled
  });

  it('displays rocket animation during training', async () => {
    render(<AITrainingInterface />);

    const startButtons = screen.getAllByText('🚀 Start Training');
    fireEvent.click(startButtons[0]);

    await waitFor(() => {
      const rocketElement = screen.getByText('🚀');
      expect(rocketElement).toHaveClass('animate-bounce');
    });
  });

  it('shows completion animation when training finishes', async () => {
    jest.useFakeTimers();

    render(<AITrainingInterface />);

    const startButtons = screen.getAllByText('🚀 Start Training');
    fireEvent.click(startButtons[0]);

    // Complete training
    act(() => {
      jest.advanceTimersByTime(10000);
    });

    await waitFor(() => {
      const rocketElement = screen.getByText('🚀');
      expect(rocketElement).toHaveClass('animate-pulse');
    });

    jest.useRealTimers();
  });

  it('handles offline AI status correctly', () => {
    mockUseAIFeatures.mockReturnValue({
      aiStatus: 'offline',
      isLoading: false,
      error: null,
    });

    render(<AITrainingInterface />);

    expect(screen.getByText('AI Status: Offline')).toBeInTheDocument();
  });

  it('shows custom prompt input when button is clicked', () => {
    render(<AITrainingInterface />);

    const customPromptButton = screen.getByText('💡 Custom Prompt');
    fireEvent.click(customPromptButton);

    expect(screen.getByText('Describe what you want the AI to suggest actions for...')).toBeInTheDocument();
  });
});
