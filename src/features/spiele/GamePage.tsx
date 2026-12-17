import { useParams } from 'react-router';
/** PLATZHALTER – ein Spiel im Vollbild. Route: /spiel/:gameId */
export function GamePage() {
  const { gameId } = useParams();
  return <div className="p-6">Spiel {gameId}</div>;
}
