import { useState } from 'react';
import type { Units } from '../../types';
import './SearchBar.css';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}

export function SearchBar(props: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (city) {
      props.onSearch(city, units);
      setCity('');
    }
  }

  return (
    <div className="search-bar">
      <form className="search-bar__form" onSubmit={handleSubmit}>
        <input
          className="search-bar__input"
          onChange={(e) => setCity(e.target.value)}
          value={city}
          aria-label="City"
        />
        <button className="search-bar__submit" type="submit" aria-label="Search">
          Search
        </button>
        <select
          className="search-bar__select"
          value={units}
          onChange={(e) => setUnits(e.target.value as Units)}
          aria-label="Units"
        >
          <option className="search-bar__select-option" value={'metric'}>
            Metric
          </option>
          <option className="search-bar__select-option" value={'imperial'}>
            Imperial
          </option>
        </select>
      </form>
    </div>
  );
}
