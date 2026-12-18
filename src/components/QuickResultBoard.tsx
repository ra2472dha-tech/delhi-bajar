'use client';

import Link from 'next/link';
import { BoardRow } from '@/lib/types';

interface QuickResultBoardProps {
  boardTitle: string;
  yesterdayHeading: string;
  todayHeading: string;
  liveRows: BoardRow[];
  nextRows: BoardRow[];
  allRows: BoardRow[];
}

function renderGameRow(row: BoardRow, keyPrefix: string) {
  const { game, yesterdayValue, todayValue } = row;
  const isWaiting = todayValue === 'XX';

  return (
    <tr
      key={`${keyPrefix}-${game.code}`}
      id={game.code}
      className={`game-result${game.highlight ? ' highlight' : ''}`}
    >
      <td className="game-details">
        <div className="game-name">{game.name}</div>
        <div className="game-meta">
          <span className="game-time">at {game.resultTime}</span>
          <span className="game-link">
            <Link href={`/${game.slug}/satta-result-chart/${game.code.toLowerCase()}`}>
              Record Chart
            </Link>
          </span>
        </div>
      </td>
      <td className="yesterday-number">
        <span>{yesterdayValue}</span>
      </td>
      <td className="today-number">
        <span className={isWaiting ? 'waiting-xx' : ''}>{todayValue}</span>
      </td>
    </tr>
  );
}

export function QuickResultBoard({
  boardTitle,
  yesterdayHeading,
  todayHeading,
  liveRows,
  nextRows,
  allRows,
}: QuickResultBoardProps) {
  const otherRows = allRows.filter((r) => r.section === 'OTHER');

  const openContactModal = () => {
    window.dispatchEvent(new CustomEvent('open-contact-modal'));
  };

  return (
    <div className="main-content">
      <table className="quick-result-board">
        <thead>
          <tr className="board-title">
            <th colSpan={3}>
              <h2>{boardTitle}</h2>
            </th>
          </tr>
          <tr className="board-head">
            <th className="games-name">Regional Offline Draw Results</th>
            <th className="yesterday-date">{yesterdayHeading}</th>
            <th className="today-date">{todayHeading}</th>
          </tr>
        </thead>

        {liveRows.length > 0 && (
          <tbody>
            <tr className="board-section">
              <td colSpan={3}>LIVE</td>
            </tr>
            {liveRows.map((row) => renderGameRow(row, 'live'))}
          </tbody>
        )}

        {nextRows.length > 0 && (
          <tbody>
            <tr className="board-section">
              <td colSpan={3}>NEXT</td>
            </tr>
            {nextRows.map((row) => renderGameRow(row, 'next'))}
          </tbody>
        )}

        <tbody>
          <tr className="board-section">
            <td colSpan={3}>ALL POPULAR MARKETS (DELHI BAJAR &amp; REGIONAL CHARTS)</td>
          </tr>
          {(otherRows.length > 0 ? otherRows : allRows).map((row) =>
            renderGameRow(row, 'all')
          )}
          <tr className="game-result highlight show-game-cta" id="SHOW_GAME_CTA">
            <td colSpan={3}>
              <div className="cta-title">SHOW YOUR GAME HERE</div>
              <button
                type="button"
                className="cta-link-btn"
                onClick={openContactModal}
              >
                Contact us to show your game here
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
