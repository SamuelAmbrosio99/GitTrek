import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { TagInput } from '../../src/components/TagInput';

const suggestions = ['bug', 'enhancement', 'good first issue'];

function renderTagInput(value: string[] = [], onChange = vi.fn()) {
  const result = render(
    <TagInput
      id="labels"
      value={value}
      onChange={onChange}
      suggestions={suggestions}
      placeholder="e.g. good first issue"
    />,
  );
  return { ...result, onChange };
}

describe('TagInput', () => {
  it('shows selected suggestion as a tag chip', () => {
    const onChange = vi.fn();
    renderTagInput([], onChange);

    const input = screen.getByPlaceholderText('e.g. good first issue');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'bu' } });

    fireEvent.mouseDown(screen.getByRole('button', { name: 'bug' }));

    expect(onChange).toHaveBeenCalledWith(['bug']);
  });

  it('selects suggestion even when input blurs before click', () => {
    const onChange = vi.fn();
    renderTagInput([], onChange);

    const input = screen.getByPlaceholderText('e.g. good first issue');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'bu' } });

    const option = screen.getByRole('button', { name: 'bug' });
    fireEvent.blur(input);
    fireEvent.mouseDown(option);

    expect(onChange).toHaveBeenCalledWith(['bug']);
  });

  it('updates visible tags when used as a controlled input', () => {
    function Harness() {
      const [tags, setTags] = useState<string[]>([]);
      return (
        <TagInput
          id="labels"
          value={tags}
          onChange={setTags}
          suggestions={suggestions}
          placeholder="e.g. good first issue"
        />
      );
    }

    render(<Harness />);

    const input = screen.getByPlaceholderText('e.g. good first issue');
    fireEvent.change(input, { target: { value: 'bug' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(screen.getByText('bug')).toBeInTheDocument();
  });

  it('adds a custom tag with Enter inside a form', () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onChange = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <TagInput
          id="labels"
          value={[]}
          onChange={onChange}
          suggestions={suggestions}
          placeholder="e.g. good first issue"
        />
        <button type="submit">Search</button>
      </form>,
    );

    const input = screen.getByPlaceholderText('e.g. good first issue');
    fireEvent.change(input, { target: { value: 'enhancement' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onChange).toHaveBeenCalledWith(['enhancement']);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps dropdown open after selecting a suggestion', () => {
    function Harness() {
      const [tags, setTags] = useState<string[]>([]);
      return (
        <TagInput
          id="labels"
          value={tags}
          onChange={setTags}
          suggestions={suggestions}
          placeholder="e.g. good first issue"
        />
      );
    }

    render(<Harness />);

    const input = screen.getByPlaceholderText('e.g. good first issue');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'b' } });
    fireEvent.mouseDown(screen.getByRole('button', { name: 'bug' }));

    expect(screen.getByText('bug')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'enhancement' })).toBeInTheDocument();
  });

  it('closes dropdown on Escape', () => {
    renderTagInput();

    const input = screen.getByPlaceholderText('e.g. good first issue');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'b' } });

    expect(screen.getByRole('button', { name: 'bug' })).toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'Escape' });

    expect(screen.queryByRole('button', { name: 'bug' })).not.toBeInTheDocument();
  });

  it('renders existing tags from value', () => {
    renderTagInput(['bug', 'enhancement']);

    expect(screen.getByText('bug')).toBeInTheDocument();
    expect(screen.getByText('enhancement')).toBeInTheDocument();
  });

  it('removes a tag when its remove button is clicked', () => {
    const onChange = vi.fn();
    renderTagInput(['bug'], onChange);

    fireEvent.click(screen.getByRole('button', { name: '×' }));

    expect(onChange).toHaveBeenCalledWith([]);
  });
});
