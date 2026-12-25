import { useState, type FocusEvent, type KeyboardEvent } from 'react';
import { locationCache, locationSearchUrl, parseLocations } from '../api';
import { useFetch } from '../hooks/useFetch';
import type { Location } from '../types';
import { StatusMessage } from './StatusMessage';
import styles from './LocationSearch.module.css';

const MIN_LENGTH = 2; // the API finds nothing for a single letter

interface Props {
  location: Location;
  onSelect: (location: Location) => void;
}

export function LocationSearch({ location, onSelect }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const searchText = (draft ?? '').trim().toLowerCase();
  const isOpen = searchText.length >= MIN_LENGTH;
  const { state, retry } = useFetch(
    isOpen ? locationSearchUrl(searchText) : null,
    parseLocations,
    locationCache,
  );
  const results = state.status === 'success' ? state.data : [];

  function select(selected: Location) {
    onSelect(selected);
    setDraft(null);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') setDraft(null);
    const active = results[activeIndex];
    if (!active) return;

    if (event.key === 'Enter') {
      select(active);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((activeIndex + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((activeIndex - 1 + results.length) % results.length);
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const movedOutside = !event.currentTarget.contains(event.relatedTarget);
    if (movedOutside) setDraft(null);
  }

  return (
    <div className={styles.search} onBlur={handleBlur}>
      <label htmlFor="location">Location</label>
      <input
        id="location"
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls="location-results"
        aria-activedescendant={results.length > 0 ? `location-${activeIndex}` : undefined}
        autoComplete="off"
        placeholder="Search for a city"
        value={draft ?? location.name}
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          setDraft(event.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />
      {isOpen && (
        <div className={styles.panel}>
          {state.status === 'loading' && <StatusMessage kind="loading" message="Searching…" />}
          {state.status === 'error' && (
            <StatusMessage kind="error" message={state.message} onRetry={retry} />
          )}
          {state.status === 'success' && results.length === 0 && (
            <StatusMessage kind="empty" message="No matching places." />
          )}
          {results.length > 0 && (
            <ul id="location-results" role="listbox" aria-label="Matching places">
              {results.map((result, index) => (
                <li
                  key={index}
                  id={`location-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => select(result)}
                >
                  {result.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
