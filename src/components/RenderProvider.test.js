import { render, waitFor } from '@testing-library/react';
import RenderProvider from './RenderProvider';
import { Renderer } from '../lib/Renderer.js';

jest.mock('../lib/Renderer.js', () => ({
  Renderer: jest.fn().mockImplementation(() => ({
    three: { scene: { add: jest.fn() } },
  })),
}));

describe('RenderProvider', () => {
  it('passes its iframe-mounted element directly to the renderer', async () => {
    const { container } = render(<RenderProvider />);

    await waitFor(() => {
      expect(Renderer).toHaveBeenCalled();
    });

    expect(Renderer.mock.calls[0][0].parentElement).toBe(
      container.querySelector('#famtree0renderer')
    );
  });
});
