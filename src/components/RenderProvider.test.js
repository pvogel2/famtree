import { render, waitFor } from '@testing-library/react';
import RenderProvider from './RenderProvider';
import { Renderer } from '../lib/Renderer.js';

jest.mock('../lib/Renderer.js', () => ({
  Renderer: jest.fn().mockImplementation(() => ({
    three: { scene: { add: jest.fn() } },
    onWindowResize: jest.fn(),
  })),
}));

const originalRequestAnimationFrame = window.requestAnimationFrame;
const originalCancelAnimationFrame = window.cancelAnimationFrame;
let initialResizeCallback;

describe('RenderProvider', () => {
  beforeEach(() => {
    window.requestAnimationFrame = jest.fn((callback) => {
      initialResizeCallback = callback;
      return 1;
    });
    window.cancelAnimationFrame = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
    if (originalRequestAnimationFrame) {
      window.requestAnimationFrame = originalRequestAnimationFrame;
    } else {
      delete window.requestAnimationFrame;
    }
    if (originalCancelAnimationFrame) {
      window.cancelAnimationFrame = originalCancelAnimationFrame;
    } else {
      delete window.cancelAnimationFrame;
    }
  });

  it('passes its iframe-mounted element directly to the renderer', async () => {
    const { container } = render(<RenderProvider />);

    await waitFor(() => {
      expect(Renderer).toHaveBeenCalled();
    });

    expect(Renderer.mock.calls[0][0].parentElement).toBe(
      container.querySelector('#famtree0renderer')
    );
  });

  it('resizes the renderer after its initial layout', async () => {
    render(<RenderProvider />);
    await waitFor(() => {
      expect(window.requestAnimationFrame).toHaveBeenCalled();
    });

    initialResizeCallback();

    expect(Renderer.mock.results[0].value.onWindowResize).toHaveBeenCalled();
  });
});
