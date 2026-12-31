import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from './App';

let image;
let motion;
let context;
let frameCallback;

beforeEach(() => {
  image = null;
  frameCallback = null;
  motion = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  context = { clearRect: vi.fn(), drawImage: vi.fn() };
  vi.stubGlobal('Image', class {
    constructor() {
      image = this;
    }
  });
  vi.stubGlobal('matchMedia', vi.fn(() => motion));
  vi.stubGlobal('requestAnimationFrame', vi.fn((callback) => {
    frameCallback = callback;
    return 7;
  }));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('waits for the image, animates, resizes, and cleans up on unmount', () => {
  const removeListener = vi.spyOn(window, 'removeEventListener');
  const { unmount } = render(<App />);
  const canvas = screen.getByRole('img', { name: /characters walking/i });
  expect(frameCallback).toBeNull();
  act(() => image.onload());
  expect(frameCallback).toBeTypeOf('function');
  act(() => frameCallback(100));
  expect(context.drawImage).toHaveBeenCalledTimes(35);

  vi.stubGlobal('innerWidth', 640);
  vi.stubGlobal('innerHeight', 480);
  act(() => window.dispatchEvent(new Event('resize')));
  expect(canvas.width).toBe(640);
  expect(canvas.height).toBe(480);

  unmount();
  expect(window.cancelAnimationFrame).toHaveBeenCalledWith(7);
  expect(removeListener).toHaveBeenCalledWith('resize', expect.any(Function));
  expect(motion.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
  expect(image.onload).toBeNull();
  expect(image.onerror).toBeNull();
});

it('honors reduced motion and responds to preference changes', () => {
  motion.matches = true;
  render(<App />);
  act(() => image.onload());
  expect(context.drawImage).toHaveBeenCalledTimes(35);
  expect(window.requestAnimationFrame).not.toHaveBeenCalled();

  motion.matches = false;
  act(() => motion.addEventListener.mock.calls[0][1]());
  expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1);
  motion.matches = true;
  act(() => motion.addEventListener.mock.calls[0][1]());
  expect(window.cancelAnimationFrame).toHaveBeenCalledWith(7);
  expect(context.drawImage).toHaveBeenCalledTimes(70);
  act(() => window.dispatchEvent(new Event('resize')));
  expect(context.drawImage).toHaveBeenCalledTimes(105);
});

it('reports when the sprite image fails to load', () => {
  render(<App />);
  act(() => image.onerror());
  expect(screen.getByRole('alert').textContent).toContain('sprite image could not be loaded');
  expect(window.requestAnimationFrame).not.toHaveBeenCalled();
});

it('reports when a canvas context is unavailable', () => {
  HTMLCanvasElement.prototype.getContext.mockReturnValue(null);
  render(<App />);
  expect(screen.getByRole('alert').textContent).toContain('could not display the animation');
});
