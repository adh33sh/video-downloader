/**
 * URL input with the download button inside the pill
 */
import { useEffect, useRef } from 'react';

export function UrlInput({
  url,
  onChange,
  onSubmit,
  isBusy,
  disabled,
  canSubmit,
  label,
  placeholder,
  autoFocus = true,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus();
  }, [autoFocus]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (canSubmit && url.trim()) onSubmit(url.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="url-form">
      <label htmlFor="video-url" className="sr-only">Video link</label>
      <input
        ref={inputRef}
        id="video-url"
        type="text"
        inputMode="url"
        value={url}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="url-input"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      {isBusy && <span className="spinner" role="status" aria-label="Working" />}
      <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
        {label}
      </button>
    </form>
  );
}

export default UrlInput;
