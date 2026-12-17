import { useParams } from 'react-router';

/** PLATZHALTER – Lektion im Vollbild. Route: /lektion/:topicId/:lesson und /test/:topicId */
export function LessonPage() {
  const { topicId, lesson } = useParams();
  return <div className="p-6">Lektion {topicId} {lesson}</div>;
}
