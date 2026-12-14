import { useState } from 'react';
import './ErrorTrigger.css';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error from ErrorTrigger');
  }

  return (
    <button className="error-trigger" type="button" onClick={() => setShouldThrow(true)}>
      Trigger error
    </button>
  );
}
