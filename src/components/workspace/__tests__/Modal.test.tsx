// @vitest-environment jsdom
// Task 019 (S5) — Modal accessibility: focus enters the dialog on open,
// Tab is trapped inside, Escape closes, and focus is restored on close.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Modal } from '@/components/ui/Modal';

afterEach(() => {
  cleanup();
});

function getDialog(): HTMLElement {
  const el = document.querySelector('[role="dialog"]');
  if (!el) throw new Error('dialog not found');
  return el as HTMLElement;
}

describe('Modal (kit) — focus & keyboard', () => {
  it('moves focus inside the dialog when opened', () => {
    render(
      <Modal open onClose={() => undefined} title="پنجره تست">
        <button type="button">دکمه داخل</button>
      </Modal>,
    );
    const dialog = getDialog();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('closes on Escape', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="پنجره تست">
        <p>محتوا</p>
      </Modal>,
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('traps Tab at the last focusable element (wraps to first)', () => {
    render(
      <Modal
        open
        onClose={() => undefined}
        title="پنجره تست"
        footer={<button type="button">تایید</button>}
      >
        <button type="button">دکمه داخل</button>
      </Modal>,
    );
    const focusables = getDialog().querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    last.focus();
    expect(document.activeElement).toBe(last);
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
  });

  it('restores focus to the previously focused element on close', () => {
    const opener = document.createElement('button');
    opener.type = 'button';
    opener.textContent = 'بازکننده';
    document.body.appendChild(opener);
    opener.focus();
    expect(document.activeElement).toBe(opener);

    const { rerender } = render(
      <Modal open onClose={() => undefined} title="پنجره تست">
        <button type="button">داخل</button>
      </Modal>,
    );
    expect(getDialog().contains(document.activeElement)).toBe(true);

    rerender(
      <Modal open={false} onClose={() => undefined} title="پنجره تست">
        <button type="button">داخل</button>
      </Modal>,
    );
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it('renders nothing when closed', () => {
    render(
      <Modal open={false} onClose={() => undefined} title="پنجره تست">
        <p>محتوا</p>
      </Modal>,
    );
    expect(screen.queryByText('محتوا')).toBeNull();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('closes only the topmost modal on Escape when nested', () => {
    const closeOuter = vi.fn();
    const closeInner = vi.fn();
    render(
      <>
        <Modal open onClose={closeOuter} title="مودال بیرونی">
          <button type="button">بیرونی</button>
        </Modal>
        <Modal open onClose={closeInner} title="مودال داخلی">
          <button type="button">داخلی</button>
        </Modal>
      </>,
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(closeInner).toHaveBeenCalledTimes(1);
    expect(closeOuter).toHaveBeenCalledTimes(0);
  });

  it('does not steal focus when parent passes a new onClose callback reference', () => {
    const { rerender } = render(
      <Modal open onClose={() => undefined} title="تغییر نام پروژه">
        <input aria-label="نام جدید پروژه" defaultValue="رومورا" />
      </Modal>,
    );
    const input = screen.getByLabelText('نام جدید پروژه');
    input.focus();
    expect(document.activeElement).toBe(input);

    rerender(
      <Modal open onClose={() => undefined} title="تغییر نام پروژه">
        <input aria-label="نام جدید پروژه" defaultValue="رومورا ۲" />
      </Modal>,
    );
    expect(document.activeElement).toBe(input);
  });
});
