/* ==========================================================================
   CampusCircle — Game Zone Engine (6 Playable Mobile-First Games)
   1. Flappy Campus (Flappy Bird-style)
   2. Chess (vs Smart Bot or 2-Player Local)
   3. Tic-Tac-Toe (vs Smart Bot or 2-Player Local)
   4. Sudoku (9x9 Puzzle with Validator & Hints)
   5. 2048 (Swipe & Keyboard Tile Merger)
   6. Snake (Canvas Arcade + Mobile D-Pad)
   ========================================================================== */
(function (global) {
  let activeCleanup = null;

  const GAMES_META = [
    {
      id: 'flappy',
      name: 'Flappy Campus',
      category: 'Arcade',
      desc: 'Tap to fly past campus pillars',
      color: '#2563EB',
      icon: 'bird'
    },
    {
      id: 'chess',
      name: 'Campus Chess',
      category: 'Strategy · 1P / 2P',
      desc: 'Challenge a Bot or classmate',
      color: '#173B59',
      icon: 'crown'
    },
    {
      id: 'tictactoe',
      name: 'Tic-Tac-Toe',
      category: 'Quick · 1P / 2P',
      desc: 'Fast 3x3 head-to-head match',
      color: '#20A477',
      icon: 'grid'
    },
    {
      id: 'sudoku',
      name: 'Sudoku 9×9',
      category: 'Puzzle',
      desc: 'Classic number logic challenge',
      color: '#7C3AED',
      icon: 'hash'
    },
    {
      id: '2048',
      name: '2048 Merge',
      category: 'Puzzle',
      desc: 'Swipe & combine matching tiles',
      color: '#D97706',
      icon: 'layers'
    },
    {
      id: 'snake',
      name: 'Arcade Snake',
      category: 'Arcade',
      desc: 'Eat orbs & grow without crashing',
      color: '#0F766E',
      icon: 'zap'
    }
  ];

  function unmount() {
    if (typeof activeCleanup === 'function') {
      try { activeCleanup(); } catch (e) {}
      activeCleanup = null;
    }
  }

  function mount(gameId, container, callbacks) {
    unmount();
    const cb = callbacks || {};
    if (gameId === 'flappy') activeCleanup = mountFlappy(container, cb);
    else if (gameId === 'chess') activeCleanup = mountChess(container, cb);
    else if (gameId === 'tictactoe') activeCleanup = mountTicTacToe(container, cb);
    else if (gameId === 'sudoku') activeCleanup = mountSudoku(container, cb);
    else if (gameId === '2048') activeCleanup = mount2048(container, cb);
    else if (gameId === 'snake') activeCleanup = mountSnake(container, cb);
  }

  /* ------------------------------------------------------------------------
     1. FLAPPY CAMPUS
     ------------------------------------------------------------------------ */
  function mountFlappy(container, cb) {
    container.innerHTML = `
      <div class="game-stage-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div>
            <div style="font-size:12px;color:var(--text-muted);font-weight:700;">CURRENT SCORE</div>
            <div id="flappyScore" style="font-size:24px;font-weight:800;color:var(--navy);">0</div>
          </div>
          <button type="button" id="flappyRestartBtn" class="btn btn-outline btn-sm">Restart</button>
        </div>
        <canvas id="flappyCanvas" class="game-canvas" width="320" height="390"></canvas>
        <div style="text-align:center;margin-top:10px;font-size:12px;color:var(--text-muted);font-weight:600;">
          Tap anywhere on the canvas or press <strong>Space</strong> to flap!
        </div>
      </div>
    `;

    const canvas = container.querySelector('#flappyCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = container.querySelector('#flappyScore');

    let rafId = null;
    let state = 'ready'; // ready | playing | over
    let bird = { x: 76, y: 170, vy: 0, r: 13 };
    let pipes = [];
    let frame = 0;
    let score = 0;
    let reported = false;

    function resetGame() {
      bird = { x: 76, y: 170, vy: 0, r: 13 };
      pipes = [];
      frame = 0;
      score = 0;
      state = 'ready';
      reported = false;
      scoreEl.textContent = '0';
    }

    function flap() {
      if (state === 'over') {
        resetGame();
        state = 'playing';
        bird.vy = -5.4;
        return;
      }
      if (state === 'ready') state = 'playing';
      bird.vy = -5.4;
    }

    function loop() {
      // Background
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#173B59');
      grad.addColorStop(1, '#245780');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle campus skyline silhouette
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(20, 310, 45, 60);
      ctx.fillRect(80, 290, 60, 80);
      ctx.fillRect(165, 305, 50, 65);
      ctx.fillRect(235, 285, 65, 85);

      if (state === 'playing') {
        frame++;
        bird.vy += 0.27;
        bird.y += bird.vy;

        if (frame % 92 === 1) {
          const gap = 112;
          const topH = 52 + Math.random() * (canvas.height - gap - 130);
          pipes.push({ x: canvas.width + 10, topH, gap, passed: false });
        }

        for (let i = pipes.length - 1; i >= 0; i--) {
          const p = pipes[i];
          p.x -= 2.35;

          if (!p.passed && p.x + 44 < bird.x) {
            p.passed = true;
            score++;
            scoreEl.textContent = String(score);
          }

          // Collision
          const hitX = bird.x + bird.r - 2 > p.x && bird.x - bird.r + 2 < p.x + 44;
          const hitY = bird.y - bird.r + 2 < p.topH || bird.y + bird.r - 2 > p.topH + p.gap;
          if (hitX && hitY) {
            state = 'over';
          }

          if (p.x < -60) pipes.splice(i, 1);
        }

        if (bird.y + bird.r >= canvas.height - 20 || bird.y - bird.r <= 0) {
          state = 'over';
        }

        if (state === 'over' && !reported) {
          reported = true;
          if (cb.onGameFinish) {
            cb.onGameFinish('flappy', score, score >= 5, `Passed ${score} obstacles`);
          }
        }
      }

      // Draw pipes
      pipes.forEach(p => {
        ctx.fillStyle = '#20A477';
        ctx.fillRect(p.x, 0, 44, p.topH);
        ctx.fillRect(p.x, p.topH + p.gap, 44, canvas.height - (p.topH + p.gap) - 20);
        ctx.fillStyle = '#17825E';
        ctx.fillRect(p.x - 3, p.topH - 14, 50, 14);
        ctx.fillRect(p.x - 3, p.topH + p.gap, 50, 14);
      });

      // Ground
      ctx.fillStyle = '#0F2940';
      ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
      ctx.fillStyle = '#34D399';
      ctx.fillRect(0, canvas.height - 22, canvas.width, 3);

      // Bird (Campus Owl/Circle)
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.rotate(Math.min(Math.max(bird.vy * 0.08, -0.45), 0.7));
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(0, 0, bird.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(5, -3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#132233';
      ctx.beginPath();
      ctx.arc(6.5, -3, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(11, -1);
      ctx.lineTo(19, 2);
      ctx.lineTo(11, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (state === 'ready') {
        ctx.fillStyle = 'rgba(15, 41, 64, 0.58)';
        ctx.fillRect(36, 145, 248, 72);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('Tap Canvas or Space to Fly', 160, 178);
        ctx.font = '12px sans-serif';
        ctx.fillStyle = '#A7F3D0';
        ctx.fillText('Pass green pillars to score!', 160, 200);
      } else if (state === 'over') {
        ctx.fillStyle = 'rgba(15, 41, 64, 0.78)';
        ctx.fillRect(36, 130, 248, 108);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('Flight Ended!', 160, 165);
        ctx.font = 'bold 15px sans-serif';
        ctx.fillStyle = '#34D399';
        ctx.fillText(`Score: ${score}`, 160, 192);
        ctx.font = '12px sans-serif';
        ctx.fillStyle = '#E2E8F0';
        ctx.fillText('Tap anywhere to fly again', 160, 218);
      }

      rafId = requestAnimationFrame(loop);
    }

    const onPointerDown = (e) => {
      e.preventDefault();
      flap();
    };
    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        flap();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    container.querySelector('#flappyRestartBtn').addEventListener('click', resetGame);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }

  /* ------------------------------------------------------------------------
     2. CAMPUS CHESS (Full Legal Move Chess: vs Bot or 2-Player)
     ------------------------------------------------------------------------ */
  function mountChess(container, cb) {
    const PIECE_UNICODE = {
      wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
      bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟'
    };
    const PIECE_VAL = { P: 10, N: 30, B: 32, R: 50, Q: 90, K: 900 };

    let mode = 'bot'; // 'bot' | '2p'
    let board, turn, selected, legalTargets, capturedW, capturedB, gameOver, statusText, botTimer;

    function initBoard() {
      if (botTimer) clearTimeout(botTimer);
      board = [
        ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'],
        ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
        ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR']
      ];
      turn = 'w';
      selected = null;
      legalTargets = [];
      capturedW = [];
      capturedB = [];
      gameOver = false;
      statusText = "White's Turn";
      render();
    }

    function inBounds(r, c) {
      return r >= 0 && r < 8 && c >= 0 && c < 8;
    }

    function pseudoMoves(b, r, c) {
      const p = b[r][c];
      if (!p) return [];
      const color = p[0];
      const type = p[1];
      const enemy = color === 'w' ? 'b' : 'w';
      const moves = [];

      const pushSlide = (dr, dc) => {
        let nr = r + dr, nc = c + dc;
        while (inBounds(nr, nc)) {
          if (!b[nr][nc]) {
            moves.push([nr, nc]);
          } else {
            if (b[nr][nc][0] === enemy) moves.push([nr, nc]);
            break;
          }
          nr += dr; nc += dc;
        }
      };

      if (type === 'P') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        if (inBounds(r + dir, c) && !b[r + dir][c]) {
          moves.push([r + dir, c]);
          if (r === startRow && !b[r + 2 * dir][c]) {
            moves.push([r + 2 * dir, c]);
          }
        }
        [-1, 1].forEach(dc => {
          if (inBounds(r + dir, c + dc) && b[r + dir][c + dc] && b[r + dir][c + dc][0] === enemy) {
            moves.push([r + dir, c + dc]);
          }
        });
      } else if (type === 'N') {
        [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => {
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && (!b[nr][nc] || b[nr][nc][0] === enemy)) moves.push([nr, nc]);
        });
      } else if (type === 'B') {
        [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([dr, dc]) => pushSlide(dr, dc));
      } else if (type === 'R') {
        [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr, dc]) => pushSlide(dr, dc));
      } else if (type === 'Q') {
        [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr, dc]) => pushSlide(dr, dc));
      } else if (type === 'K') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr, nc = c + dc;
            if (inBounds(nr, nc) && (!b[nr][nc] || b[nr][nc][0] === enemy)) moves.push([nr, nc]);
          }
        }
      }
      return moves;
    }

    function isKingInCheck(b, color) {
      let kr = -1, kc = -1;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (b[r][c] === color + 'K') { kr = r; kc = c; }
        }
      }
      if (kr === -1) return true;
      const enemy = color === 'w' ? 'b' : 'w';
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (b[r][c] && b[r][c][0] === enemy) {
            const pm = pseudoMoves(b, r, c);
            if (pm.some(([mr, mc]) => mr === kr && mc === kc)) return true;
          }
        }
      }
      return false;
    }

    function cloneBoard(b) {
      return b.map(row => row.slice());
    }

    function getLegalMoves(b, r, c) {
      const p = b[r][c];
      if (!p) return [];
      const color = p[0];
      return pseudoMoves(b, r, c).filter(([nr, nc]) => {
        const nb = cloneBoard(b);
        nb[nr][nc] = nb[r][c];
        nb[r][c] = null;
        return !isKingInCheck(nb, color);
      });
    }

    function allLegalMovesForColor(b, color) {
      const list = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (b[r][c] && b[r][c][0] === color) {
            getLegalMoves(b, r, c).forEach(([nr, nc]) => {
              list.push({ fr: r, fc: c, tr: nr, tc: nc });
            });
          }
        }
      }
      return list;
    }

    function makeMove(fr, fc, tr, tc) {
      const piece = board[fr][fc];
      const target = board[tr][tc];
      if (target) {
        if (target[0] === 'w') capturedW.push(target);
        else capturedB.push(target);
      }
      board[tr][tc] = piece;
      board[fr][fc] = null;

      // Pawn promotion to Queen
      if (piece === 'wP' && tr === 0) board[tr][tc] = 'wQ';
      if (piece === 'bP' && tr === 7) board[tr][tc] = 'bQ';

      turn = turn === 'w' ? 'b' : 'w';
      selected = null;
      legalTargets = [];

      const nextMoves = allLegalMovesForColor(board, turn);
      const inCheck = isKingInCheck(board, turn);

      if (nextMoves.length === 0) {
        gameOver = true;
        if (inCheck) {
          const winner = turn === 'w' ? 'Black' : 'White';
          statusText = `Checkmate! ${winner} Wins`;
          const userWon = mode === 'bot' ? winner === 'White' : true;
          const pts = winner === 'White' ? 95 : 40;
          if (cb.onGameFinish) cb.onGameFinish('chess', pts, userWon, statusText);
        } else {
          statusText = 'Stalemate — Draw!';
          if (cb.onGameFinish) cb.onGameFinish('chess', 55, false, statusText);
        }
      } else {
        const turnName = turn === 'w' ? 'White' : (mode === 'bot' ? 'Campus Bot (Black)' : 'Black');
        statusText = inCheck ? `${turnName} is in Check!` : `${turnName}'s Turn`;
      }

      render();

      if (!gameOver && mode === 'bot' && turn === 'b') {
        botTimer = setTimeout(runBotMove, 360);
      }
    }

    function runBotMove() {
      const moves = allLegalMovesForColor(board, 'b');
      if (!moves.length) return;
      let bestScore = -9999;
      let bestMove = moves[0];

      moves.forEach(m => {
        let sc = Math.random() * 4;
        const cap = board[m.tr][m.tc];
        if (cap) sc += (PIECE_VAL[cap[1]] || 10) * 2;
        if (m.tr >= 2 && m.tr <= 5 && m.tc >= 2 && m.tc <= 5) sc += 5; // center control
        const nb = cloneBoard(board);
        nb[m.tr][m.tc] = nb[m.fr][m.fc];
        nb[m.fr][m.fc] = null;
        if (isKingInCheck(nb, 'w')) sc += 14;
        if (sc > bestScore) {
          bestScore = sc;
          bestMove = m;
        }
      });
      makeMove(bestMove.fr, bestMove.fc, bestMove.tr, bestMove.tc);
    }

    function render() {
      const capWStr = capturedW.map(p => PIECE_UNICODE[p]).join(' ');
      const capBStr = capturedB.map(p => PIECE_UNICODE[p]).join(' ');

      let gridHtml = '';
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const isLight = (r + c) % 2 === 0;
          const isSel = selected && selected[0] === r && selected[1] === c;
          const isLegal = legalTargets.some(([lr, lc]) => lr === r && lc === c);
          const piece = board[r][c];
          const colorStyle = piece ? (piece[0] === 'w' ? 'color:#132233;text-shadow:0 1px 0 rgba(255,255,255,0.85);' : 'color:#0F172A;') : '';
          gridHtml += `
            <button type="button"
              class="chess-sq ${isLight ? 'light' : 'dark'} ${isSel ? 'selected' : ''} ${isLegal ? 'legal' : ''}"
              data-r="${r}" data-c="${c}" style="${colorStyle}">
              ${piece ? PIECE_UNICODE[piece] : ''}
            </button>
          `;
        }
      }

      container.innerHTML = `
        <div class="game-stage-card">
          <div class="seg-tabs" style="margin-bottom:10px;">
            <button type="button" class="seg-tab ${mode === 'bot' ? 'active' : ''}" data-mode="bot">vs Campus Bot</button>
            <button type="button" class="seg-tab ${mode === '2p' ? 'active' : ''}" data-mode="2p">2-Player Local</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="badge ${gameOver ? 'badge-resolved' : 'badge-navy'}">${statusText}</span>
            <div style="display:flex;gap:6px;">
              <button type="button" id="chessFinishDemoBtn" class="btn btn-ghost btn-sm" title="Score current position">Claim Match</button>
              <button type="button" id="chessResetBtn" class="btn btn-outline btn-sm">New Game</button>
            </div>
          </div>
          <div style="font-size:13px;min-height:20px;color:var(--text-muted);margin-bottom:4px;">Captured by Black: ${capWStr || '—'}</div>
          <div class="chess-grid">${gridHtml}</div>
          <div style="font-size:13px;min-height:20px;color:var(--text-muted);margin-top:6px;">Captured by White: ${capBStr || '—'}</div>
        </div>
      `;

      container.querySelectorAll('[data-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.mode;
          initBoard();
        });
      });

      container.querySelector('#chessResetBtn').addEventListener('click', initBoard);
      container.querySelector('#chessFinishDemoBtn').addEventListener('click', () => {
        if (gameOver) return;
        const wScore = capturedB.reduce((s, p) => s + (PIECE_VAL[p[1]] || 10), 20);
        const bScore = capturedW.reduce((s, p) => s + (PIECE_VAL[p[1]] || 10), 20);
        const finalPts = Math.min(95, Math.max(25, Math.round(45 + (wScore - bScore) * 0.4)));
        gameOver = true;
        statusText = `Match Scored (${finalPts} pts)`;
        if (cb.onGameFinish) cb.onGameFinish('chess', finalPts, wScore >= bScore, `Advantage score: ${finalPts} pts`);
        render();
      });

      container.querySelectorAll('.chess-sq').forEach(sq => {
        sq.addEventListener('click', () => {
          if (gameOver) return;
          if (mode === 'bot' && turn === 'b') return;
          const r = Number(sq.dataset.r);
          const c = Number(sq.dataset.c);
          const clickedLegal = legalTargets.some(([lr, lc]) => lr === r && lc === c);
          if (selected && clickedLegal) {
            makeMove(selected[0], selected[1], r, c);
            return;
          }
          if (board[r][c] && board[r][c][0] === turn) {
            selected = [r, c];
            legalTargets = getLegalMoves(board, r, c);
            render();
          } else {
            selected = null;
            legalTargets = [];
            render();
          }
        });
      });
    }

    initBoard();
    return () => {
      if (botTimer) clearTimeout(botTimer);
    };
  }

  /* ------------------------------------------------------------------------
     3. TIC-TAC-TOE (vs Smart Bot or 2-Player)
     ------------------------------------------------------------------------ */
  function mountTicTacToe(container, cb) {
    let mode = 'bot'; // 'bot' | '2p'
    let cells = Array(9).fill('');
    let turn = 'X';
    let winLine = [];
    let winner = null;
    let streak = 0;

    const LINES = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];

    function checkResult(b) {
      for (const line of LINES) {
        const [a, b1, c] = line;
        if (b[a] && b[a] === b[b1] && b[a] === b[c]) return { winner: b[a], line };
      }
      if (b.every(Boolean)) return { winner: 'DRAW', line: [] };
      return null;
    }

    function resetRound() {
      cells = Array(9).fill('');
      turn = 'X';
      winLine = [];
      winner = null;
      render();
    }

    function botPick() {
      // Win if possible, block X, take center, else random
      for (const sym of ['O', 'X']) {
        for (let i = 0; i < 9; i++) {
          if (!cells[i]) {
            const copy = cells.slice();
            copy[i] = sym;
            const res = checkResult(copy);
            if (res && res.winner === sym) return i;
          }
        }
      }
      if (!cells[4]) return 4;
      const avail = cells.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      return avail[Math.floor(Math.random() * avail.length)];
    }

    function handleMove(idx) {
      if (winner || cells[idx]) return;
      cells[idx] = turn;
      const res = checkResult(cells);
      if (res) {
        winner = res.winner;
        winLine = res.line;
        if (winner === 'X') streak++;
        else if (winner === 'O') streak = 0;
        const pts = winner === 'X' ? Math.min(100, 60 + streak * 10) : (winner === 'DRAW' ? 35 : 15);
        if (cb.onGameFinish) {
          cb.onGameFinish('tictactoe', pts, winner === 'X', winner === 'DRAW' ? 'Draw match' : `${winner} won!`);
        }
        render();
        return;
      }
      turn = turn === 'X' ? 'O' : 'X';
      render();

      if (mode === 'bot' && turn === 'O' && !winner) {
        setTimeout(() => {
          const pick = botPick();
          if (pick !== undefined) handleMove(pick);
        }, 260);
      }
    }

    function render() {
      const status = winner
        ? (winner === 'DRAW' ? "It's a Draw!" : `Player ${winner} Wins!`)
        : (mode === 'bot' && turn === 'O' ? 'Bot is thinking...' : `Turn: ${turn}`);

      container.innerHTML = `
        <div class="game-stage-card">
          <div class="seg-tabs">
            <button type="button" class="seg-tab ${mode === 'bot' ? 'active' : ''}" data-m="bot">vs Smart Bot</button>
            <button type="button" class="seg-tab ${mode === '2p' ? 'active' : ''}" data-m="2p">2-Player Match</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="badge ${winner ? 'badge-resolved' : 'badge-navy'}">${status}</span>
            <span style="font-size:12px;font-weight:700;color:var(--green-dark);">X Streak: ${streak}</span>
          </div>
          <div class="ttt-board">
            ${cells.map((c, i) => `
              <button type="button" class="ttt-cell ${c.toLowerCase()} ${winLine.includes(i) ? 'win' : ''}" data-idx="${i}">
                ${c}
              </button>
            `).join('')}
          </div>
          <button type="button" id="tttReset" class="btn btn-outline btn-block" style="margin-top:10px;">Play New Round</button>
        </div>
      `;

      container.querySelectorAll('[data-m]').forEach(btn => {
        btn.addEventListener('click', () => { mode = btn.dataset.m; resetRound(); });
      });
      container.querySelectorAll('.ttt-cell').forEach(btn => {
        btn.addEventListener('click', () => {
          if (mode === 'bot' && turn === 'O') return;
          handleMove(Number(btn.dataset.idx));
        });
      });
      container.querySelector('#tttReset').addEventListener('click', resetRound);
    }

    render();
    return () => {};
  }

  /* ------------------------------------------------------------------------
     4. SUDOKU 9x9
     ------------------------------------------------------------------------ */
  function mountSudoku(container, cb) {
    const PUZZLES = [
      {
        given: '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
        sol:   '534678912672195348198342567859761423426853791713924856961537284287419635345286179'
      },
      {
        given: '009748000700000000020109000007000240064010590098000300000803020000000006000275900',
        sol:   '519748632783652419426139875357986241264317598198524367975863124832491756641275983'
      }
    ];

    let puzzleIdx = 0;
    let grid = [];
    let fixed = [];
    let solution = [];
    let selected = -1;
    let errors = new Set();
    let hintsUsed = 0;
    let seconds = 0;
    let timerId = null;
    let completed = false;

    function loadPuzzle(idx) {
      puzzleIdx = idx % PUZZLES.length;
      const p = PUZZLES[puzzleIdx];
      grid = p.given.split('').map(Number);
      fixed = grid.map(v => v !== 0);
      solution = p.sol.split('').map(Number);
      selected = -1;
      errors = new Set();
      hintsUsed = 0;
      seconds = 0;
      completed = false;
      if (timerId) clearInterval(timerId);
      timerId = setInterval(() => {
        if (!completed) {
          seconds++;
          const tEl = container.querySelector('#sudokuTimer');
          if (tEl) tEl.textContent = formatTime(seconds);
        }
      }, 1000);
      render();
    }

    function formatTime(s) {
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function setNum(n) {
      if (completed || selected < 0 || fixed[selected]) return;
      grid[selected] = n;
      errors.delete(selected);
      if (n !== 0 && n !== solution[selected]) {
        errors.add(selected);
      }
      if (grid.every((v, i) => v === solution[i])) {
        completed = true;
        const pts = Math.max(40, 100 - hintsUsed * 12 - Math.floor(seconds / 30));
        if (cb.onGameFinish) cb.onGameFinish('sudoku', pts, true, `Solved in ${formatTime(seconds)}`);
      }
      render();
    }

    function render() {
      let cellsHtml = '';
      for (let i = 0; i < 81; i++) {
        const r = Math.floor(i / 9);
        const c = i % 9;
        const cls = [
          'sudoku-cell',
          fixed[i] ? 'fixed' : '',
          selected === i ? 'selected' : '',
          errors.has(i) ? 'error' : '',
          (c === 2 || c === 5) ? 'box-right' : '',
          (r === 2 || r === 5) ? 'box-bottom' : ''
        ].filter(Boolean).join(' ');
        cellsHtml += `<button type="button" class="${cls}" data-i="${i}">${grid[i] || ''}</button>`;
      }

      container.innerHTML = `
        <div class="game-stage-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="badge ${completed ? 'badge-resolved' : 'badge-navy'}">${completed ? 'Solved!' : 'Puzzle #' + (puzzleIdx + 1)}</span>
            <span id="sudokuTimer" style="font-size:13px;font-weight:800;color:var(--navy);">${formatTime(seconds)}</span>
            <div style="display:flex;gap:6px;">
              <button type="button" id="sudokuHintBtn" class="btn btn-ghost btn-sm">Hint</button>
              <button type="button" id="sudokuSwitchBtn" class="btn btn-outline btn-sm">New</button>
            </div>
          </div>
          <div class="sudoku-grid">${cellsHtml}</div>
          <div class="numpad">
            ${[1,2,3,4,5,6,7,8,9].map(n => `<button type="button" class="btn btn-outline btn-sm" data-num="${n}">${n}</button>`).join('')}
            <button type="button" class="btn btn-danger-soft btn-sm" data-num="0">Erase</button>
          </div>
        </div>
      `;

      container.querySelectorAll('.sudoku-cell').forEach(btn => {
        btn.addEventListener('click', () => {
          selected = Number(btn.dataset.i);
          render();
        });
      });

      container.querySelectorAll('[data-num]').forEach(btn => {
        btn.addEventListener('click', () => setNum(Number(btn.dataset.num)));
      });

      container.querySelector('#sudokuHintBtn').addEventListener('click', () => {
        if (completed) return;
        const empties = grid.map((v, i) => v !== solution[i] ? i : -1).filter(i => i >= 0);
        if (!empties.length) return;
        const pick = selected >= 0 && !fixed[selected] && grid[selected] !== solution[selected]
          ? selected
          : empties[Math.floor(Math.random() * empties.length)];
        selected = pick;
        hintsUsed++;
        setNum(solution[pick]);
      });

      container.querySelector('#sudokuSwitchBtn').addEventListener('click', () => loadPuzzle(puzzleIdx + 1));
    }

    const onKey = (e) => {
      if (e.key >= '1' && e.key <= '9') setNum(Number(e.key));
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') setNum(0);
    };
    window.addEventListener('keydown', onKey);
    loadPuzzle(0);

    return () => {
      clearInterval(timerId);
      window.removeEventListener('keydown', onKey);
    };
  }

  /* ------------------------------------------------------------------------
     5. 2048 MERGE
     ------------------------------------------------------------------------ */
  function mount2048(container, cb) {
    let board = [];
    let score = 0;
    let over = false;
    let touchStartX = 0, touchStartY = 0;

    const TILE_STYLES = {
      2: 'background:#EEE4DA;color:#776E65;',
      4: 'background:#EDE0C8;color:#776E65;',
      8: 'background:#F2B179;color:#FFF;',
      16: 'background:#F59563;color:#FFF;',
      32: 'background:#F67C5F;color:#FFF;',
      64: 'background:#F65E3B;color:#FFF;',
      128: 'background:#20A477;color:#FFF;font-size:17px;',
      256: 'background:#17825E;color:#FFF;font-size:17px;',
      512: 'background:#173B59;color:#FFF;font-size:17px;',
      1024: 'background:#1E40AF;color:#FFF;font-size:14px;',
      2048: 'background:#D97706;color:#FFF;font-size:14px;'
    };

    function spawnTile() {
      const empty = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (board[r][c] === 0) empty.push([r, c]);
      if (!empty.length) return;
      const [r, c] = empty[Math.floor(Math.random() * empty.length)];
      board[r][c] = Math.random() < 0.9 ? 2 : 4;
    }

    function init2048() {
      board = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
      score = 0;
      over = false;
      spawnTile();
      spawnTile();
      render();
    }

    function slideRowLeft(row) {
      let arr = row.filter(v => v !== 0);
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          score += arr[i];
          arr.splice(i + 1, 1);
        }
      }
      while (arr.length < 4) arr.push(0);
      return arr;
    }

    function rotateCW(mat) {
      const n = 4;
      const res = Array.from({ length: n }, () => [0, 0, 0, 0]);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) res[c][n - 1 - r] = mat[r][c];
      return res;
    }

    function canMove() {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (board[r][c] === 0) return true;
          if (r < 3 && board[r][c] === board[r + 1][c]) return true;
          if (c < 3 && board[r][c] === board[r][c + 1]) return true;
        }
      }
      return false;
    }

    function move(dir) {
      if (over) return;
      const prev = JSON.stringify(board);
      let b = board.map(r => r.slice());
      // dir: 0=left, 1=down, 2=right, 3=up
      const rots = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
      for (let i = 0; i < rots; i++) b = rotateCW(b);
      b = b.map(slideRowLeft);
      for (let i = 0; i < (4 - rots) % 4; i++) b = rotateCW(b);

      if (JSON.stringify(b) !== prev) {
        board = b;
        spawnTile();
        if (!canMove()) {
          over = true;
          const maxTile = Math.max(...board.flat());
          if (cb.onGameFinish) cb.onGameFinish('2048', score, maxTile >= 256, `Max tile ${maxTile} · Score ${score}`);
        }
        render();
      }
    }

    function render() {
      const cellsHtml = board.flat().map(v => `
        <div class="g2048-cell" style="${v ? (TILE_STYLES[v] || 'background:#132233;color:#fff;') : ''}">${v || ''}</div>
      `).join('');

      container.innerHTML = `
        <div class="game-stage-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div>
              <div style="font-size:11px;color:var(--text-muted);font-weight:700;">SCORE</div>
              <div style="font-size:22px;font-weight:800;color:var(--navy);">${score}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" id="g2048SaveBtn" class="btn btn-secondary btn-sm">Submit Score</button>
              <button type="button" id="g2048ResetBtn" class="btn btn-outline btn-sm">Restart</button>
            </div>
          </div>
          ${over ? `<div class="badge badge-pending" style="margin-bottom:8px;">No more moves! Final Score: ${score}</div>` : ''}
          <div class="g2048-grid" id="g2048Grid">${cellsHtml}</div>
          <div class="dpad">
            <div></div>
            <button type="button" class="dpad-btn" data-dir="up">▲</button>
            <div></div>
            <button type="button" class="dpad-btn" data-dir="left">◀</button>
            <button type="button" class="dpad-btn" data-dir="down">▼</button>
            <button type="button" class="dpad-btn" data-dir="right">▶</button>
          </div>
        </div>
      `;

      const gridEl = container.querySelector('#g2048Grid');
      gridEl.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      gridEl.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
      });

      container.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => move(b.dataset.dir)));
      container.querySelector('#g2048ResetBtn').addEventListener('click', init2048);
      container.querySelector('#g2048SaveBtn').addEventListener('click', () => {
        const maxTile = Math.max(...board.flat());
        if (cb.onGameFinish) cb.onGameFinish('2048', score, maxTile >= 256, `Saved run · Max tile ${maxTile}`);
      });
    }

    const onKey = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        move(e.key.replace('Arrow', '').toLowerCase());
      }
    };
    window.addEventListener('keydown', onKey);
    init2048();

    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }

  /* ------------------------------------------------------------------------
     6. ARCADE SNAKE
     ------------------------------------------------------------------------ */
  function mountSnake(container, cb) {
    container.innerHTML = `
      <div class="game-stage-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div>
            <div style="font-size:11px;color:var(--text-muted);font-weight:700;">SCORE</div>
            <div id="snakeScore" style="font-size:22px;font-weight:800;color:var(--navy);">0</div>
          </div>
          <button type="button" id="snakeRestartBtn" class="btn btn-outline btn-sm">Restart</button>
        </div>
        <canvas id="snakeCanvas" class="game-canvas" width="320" height="320"></canvas>
        <div class="dpad">
          <div></div>
          <button type="button" class="dpad-btn" data-sdir="up">▲</button>
          <div></div>
          <button type="button" class="dpad-btn" data-sdir="left">◀</button>
          <button type="button" class="dpad-btn" data-sdir="down">▼</button>
          <button type="button" class="dpad-btn" data-sdir="right">▶</button>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#snakeCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = container.querySelector('#snakeScore');
    const CELL = 16;
    const COLS = 20;

    let snake, dir, nextDir, food, score, over, timerId;

    function placeFood() {
      let pos;
      do {
        pos = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * COLS) };
      } while (snake.some(s => s.x === pos.x && s.y === pos.y));
      return pos;
    }

    function resetSnake() {
      snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      food = placeFood();
      score = 0;
      over = false;
      scoreEl.textContent = '0';
      draw();
    }

    function setDir(d) {
      if (d === 'up' && dir.y === 0) nextDir = { x: 0, y: -1 };
      if (d === 'down' && dir.y === 0) nextDir = { x: 0, y: 1 };
      if (d === 'left' && dir.x === 0) nextDir = { x: -1, y: 0 };
      if (d === 'right' && dir.x === 0) nextDir = { x: 1, y: 0 };
    }

    function tick() {
      if (over) return;
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= COLS || snake.some(s => s.x === head.x && s.y === head.y)) {
        over = true;
        draw();
        if (cb.onGameFinish) cb.onGameFinish('snake', score, score >= 50, `Snake length ${snake.length} · Score ${score}`);
        return;
      }

      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreEl.textContent = String(score);
        food = placeFood();
      } else {
        snake.pop();
      }
      draw();
    }

    function draw() {
      ctx.fillStyle = '#0F2940';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      for (let i = 0; i <= COLS; i++) {
        ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, 320); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(320, i * CELL); ctx.stroke();
      }

      // Food orb
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, 6, 0, Math.PI * 2);
      ctx.fill();

      // Snake
      snake.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? '#34D399' : '#20A477';
        ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
      });

      if (over) {
        ctx.fillStyle = 'rgba(15, 41, 64, 0.78)';
        ctx.fillRect(40, 115, 240, 90);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('Game Over!', 160, 152);
        ctx.font = 'bold 14px sans-serif';
        ctx.fillStyle = '#34D399';
        ctx.fillText(`Final Score: ${score}`, 160, 180);
      }
    }

    const onKey = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        setDir(e.key.replace('Arrow', '').toLowerCase());
      }
    };
    window.addEventListener('keydown', onKey);
    container.querySelectorAll('[data-sdir]').forEach(b => b.addEventListener('click', () => setDir(b.dataset.sdir)));
    container.querySelector('#snakeRestartBtn').addEventListener('click', resetSnake);

    resetSnake();
    timerId = setInterval(tick, 130);

    return () => {
      clearInterval(timerId);
      window.removeEventListener('keydown', onKey);
    };
  }

  global.CampusGames = {
    GAMES_META,
    mount,
    unmount
  };
})(window);
