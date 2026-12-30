import { useState } from 'react';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function calculateWinner(squares) {
  for (const [a, b, c] of WIN_LINES) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return null;
}

function Square({ value, onClick, isWinning }) {
  return (
    <button
      type="button"
      className={`square${value ? ` mark-${value.toLowerCase()}` : ''}${isWinning ? ' winning' : ''}`}
      onClick={onClick}
      aria-label={value ? `Square ${value}` : 'Empty square'}
    >
      {value}
    </button>
  );
}

export default function App() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [scoredMove, setScoredMove] = useState(null);

  const currentSquares = history[currentMove];
  const xIsNext = currentMove % 2 === 0;
  const result = calculateWinner(currentSquares);
  const isDraw = !result && currentSquares.every(Boolean);

  function handlePlay(index) {
    if (result || currentSquares[index]) return;
    const nextSquares = currentSquares.slice();
    nextSquares[index] = xIsNext ? 'X' : 'O';
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    const nextMove = nextHistory.length - 1;
    setHistory(nextHistory);
    setCurrentMove(nextMove);

    const outcome = calculateWinner(nextSquares);
    if (outcome && scoredMove !== nextMove) {
      setScores((prev) => ({ ...prev, [outcome.winner]: prev[outcome.winner] + 1 }));
      setScoredMove(nextMove);
    } else if (!outcome && nextSquares.every(Boolean) && scoredMove !== nextMove) {
      setScores((prev) => ({ ...prev, draws: prev.draws + 1 }));
      setScoredMove(nextMove);
    }
  }

  function handleRestart() {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
    setScoredMove(null);
  }

  function jumpTo(move) {
    setCurrentMove(move);
  }

  let status;
  if (result) {
    status = `Winner: ${result.winner}`;
  } else if (isDraw) {
    status = "It's a draw!";
  } else {
    status = `Next player: ${xIsNext ? 'X' : 'O'}`;
  }

  return (
    <main className="game-shell">
      <section className="board-panel">
        <header>
          <h1>Tic-Tac-Toe</h1>
          <p className={`status${result ? ' win' : ''}`}>{status}</p>
        </header>

        <div className="scoreboard">
          <div className="score-card x">
            <span>Player X</span>
            <strong>{scores.X}</strong>
          </div>
          <div className="score-card d">
            <span>Draws</span>
            <strong>{scores.draws}</strong>
          </div>
          <div className="score-card o">
            <span>Player O</span>
            <strong>{scores.O}</strong>
          </div>
        </div>

        <div className="board" role="grid" aria-label="Tic-Tac-Toe board">
          {currentSquares.map((value, i) => (
            <Square
              key={i}
              value={value}
              onClick={() => handlePlay(i)}
              isWinning={result ? result.line.includes(i) : false}
            />
          ))}
        </div>

        <button type="button" className="restart-btn" onClick={handleRestart}>
          Restart Game
        </button>
      </section>

      <aside className="history-panel">
        <h2>Move History</h2>
        <ol>
          {history.map((_, move) => (
            <li key={move}>
              <button
                type="button"
                className={`history-btn${move === currentMove ? ' active' : ''}`}
                onClick={() => jumpTo(move)}
              >
                {move === 0 ? 'Go to game start' : `Go to move #${move}`}
              </button>
            </li>
          ))}
        </ol>
      </aside>
    </main>
  );
}
