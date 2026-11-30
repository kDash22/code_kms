import { universities } from '../../../data/event';

export function UniversityNetwork() {
  return (
    <ul className="network-contributors" aria-label="Contributing universities">
      {universities.map(({ abbreviation, name }) => (
        <li className="network-contributor" key={abbreviation}>
          <span className="network-mark" aria-hidden="true">{abbreviation}</span>
          <h3>{name}</h3>
        </li>
      ))}
    </ul>
  );
}
