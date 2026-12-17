import { useParams } from 'react-router';
/** PLATZHALTER – Leseansicht. Route: /lesen/:topicId/:kind (grammatik | kultur | lesetext) */
export function ReadingPage() {
  const { topicId, kind } = useParams();
  return <div className="p-6">Lesen {topicId} {kind}</div>;
}
