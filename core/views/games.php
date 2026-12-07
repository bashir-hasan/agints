<?php
// [id, name, blurb, icon, category, realtime, how to play]
$cats = ['arcade' => 'Arcade', 'puzzle' => 'Puzzle', 'classic' => 'Classics', 'brain' => 'Word & brain'];
$list = [
  ['brick', 'Brick breaker', 'Bounce the ball, smash every brick, catch power-ups. 50 levels.', '🧱', 'arcade', 1, 'Move: mouse, finger or ← → (A D). Launch: click, tap or Space. Pause: P or Esc.'],
  ['shooter', 'Star defender', 'Blast waves of invaders and a boss every fifth wave. 30 waves.', '🚀', 'arcade', 1, 'Move: arrows or WASD, or move the mouse or drag a finger. Your ship fires by itself. Pause: P or Esc.'],
  ['runner', 'Dash runner', 'Jump, double-jump and slide past obstacles to the finish flag. 20 levels.', '🏃', 'arcade', 1, 'Jump: Space, ↑, W, click or tap (twice for a double jump). Slide: ↓ or S. Pause: P or Esc.'],
  ['sokoban', 'Box pusher', 'Push every box onto a target. Plan ahead: boxes can\'t be pulled. 60 levels.', '📦', 'puzzle', 0, 'Move: arrows or WASD, swipe, or click a square to walk there. Undo: Z or U. Restart level: R.'],
  ['unblock', 'Unblock', 'Slide the cars out of the way and drive the red car out. 40 levels.', '🚗', 'puzzle', 0, 'Drag a car with mouse or finger. Keyboard: Tab picks a car, arrows slide it. Undo: Z.'],
  ['pipes', 'Pipe flow', 'Turn the pipes until water reaches every one. 50 levels.', '🚰', 'puzzle', 0, 'Click or tap a pipe to turn it (right-click turns it back). Keyboard: arrows move, Space or Enter turns.'],
  ['match3', 'Gem swap', 'Swap gems to make rows of three and hit each level\'s goal. 40 levels.', '💎', 'puzzle', 0, 'Click two neighbouring gems, or drag one onto the next. Keyboard: arrows move, Space picks, arrows swap.'],
  ['stacker', 'Stacker', 'Falling blocks: fill lines to clear them. Faster every level.', '🟪', 'classic', 1, '← → move, ↑ or X turns, Z turns back, ↓ drops faster, Space drops, C holds. Touch: tap turns, drag moves, swipe down drops.'],
  ['snake', 'Snake quest', 'Eat the fruit, dodge the walls, reach the goal. 20 maze levels.', '🐍', 'classic', 1, 'Steer: arrows or WASD, swipe, or click on the side you want to turn to. Pause: P or Esc.'],
  ['mines', 'Minesweeper', 'Clear the field without hitting a mine. 15 levels plus classic sizes.', '💣', 'classic', 0, 'Click to open, right-click or long-press to flag. Keyboard: arrows move, Space opens, F flags.'],
  ['chase', 'Maze chase', 'Eat every dot and dodge the monsters. Power dots turn the tables.', '👾', 'classic', 1, 'Steer: arrows or WASD, or swipe. Pause: P or Esc.'],
  ['wordsearch', 'Word search', 'Find hidden words in 12 themes, bigger grids as you go. 36 levels.', '🔎', 'brain', 0, 'Drag across a word with mouse or finger. Keyboard: arrows move, Space marks the first and last letter.'],
  ['sudoku', 'Sudoku', 'Fill the grid with 1 to 9. Four difficulties, notes and hints.', '🔢', 'brain', 0, 'Click a square, then type or tap a number. Arrows move, N turns notes on, Backspace clears, H gives a hint.'],
  ['nonogram', 'Pixel logic', 'Use the number clues to paint the hidden picture. 30 pictures.', '🎨', 'brain', 0, 'Click or drag to paint, right-click to mark ✕. Keyboard: arrows move, Space paints, X marks.'],
  ['simon', 'Echo', 'Watch the pattern of lights and sounds, then repeat it. How far can you go?', '🎵', 'brain', 0, 'Click the pads, or press 1 2 3 4 (or ↑ → ↓ ←).'],
];
$d3 = ['brick', 'shooter', 'runner', 'sokoban', 'unblock', 'stacker', 'snake', 'chase'];
$strings = [
  'level' => 'Level', 'levelN' => 'Level {0}', 'bestN' => 'Best {0}', 'locked' => 'locked', 'chooseLevel' => 'Choose a level', 'score' => 'Score',
  'paused' => 'Paused', 'resume' => 'Resume', 'levels' => 'Levels', 'back' => 'Back', 'loadFail' => 'This game could not load. Try again.',
  'soundOn' => 'Sound on', 'soundOff' => 'Sound off', 'dirU' => 'Up', 'dirD' => 'Down', 'dirL' => 'Left', 'dirR' => 'Right',
  'play' => 'Play', 'next' => 'Next level', 'retry' => 'Try again', 'again' => 'Play again', 'cleared' => 'Level cleared!', 'gameOver' => 'Game over',
  'allDone' => 'You finished every level!', 'lives' => 'Lives', 'moves' => 'Moves', 'time' => 'Time', 'lines' => 'Lines', 'wave' => 'Wave', 'goal' => 'Goal',
  'tapStart' => 'Click, tap or press Space to start', 'boss' => 'Boss!', 'newBest' => 'New best!', 'undo' => 'Undo', 'restartLevel' => 'Restart level',
  'pushHint' => 'Push all boxes onto the circles.', 'solvedIn' => 'Solved in {0} moves', 'minMoves' => 'Best possible: {0} moves',
  'turn' => 'Turn', 'flags' => 'Flags', 'mines' => 'Mines', 'easy' => 'Easy', 'medium' => 'Medium', 'hard' => 'Hard', 'expert' => 'Expert',
  'beginner' => 'Beginner', 'intermediate' => 'Intermediate', 'levelMode' => 'Level mode', 'classic' => 'Classic', 'boom' => 'Boom! You hit a mine.',
  'cleanField' => 'Field cleared in {0}', 'notes' => 'Notes', 'hint' => 'Hint', 'erase' => 'Erase', 'mistakes' => 'Mistakes', 'solved' => 'Solved!',
  'found' => 'Found', 'words' => 'Words', 'theme' => 'Theme', 'round' => 'Round', 'watch' => 'Watch…', 'yourTurn' => 'Your turn', 'wrong' => 'Wrong pad!',
  'reached' => 'You reached round {0}', 'goalScore' => 'Score {0} in {1} moves', 'goalGems' => 'Collect {0} {1} in {2} moves', 'outOfMoves' => 'Out of moves',
  'finish' => 'Finish', 'crashed' => 'Ouch! Try again.', 'eatN' => 'Eat {0} fruit', 'caught' => 'Caught!', 'power' => 'Power!', 'hold' => 'Hold', 'nextP' => 'Next',
  'difficulty' => 'Difficulty', 'picture' => 'Picture', 'mark' => 'Mark', 'fill' => 'Fill', 'mode' => 'Mode', 'stars' => 'Stars', 'shots' => 'Wave {0}',
  'redOut' => 'Drive the red car out of the exit.', 'pads' => '{0} pads', 'sixLock' => '6 pads: reach round 8 to unlock.', 'water' => 'Water reaches every pipe.', 'swaps' => 'No more moves: shuffling.', 'gfxSimple' => 'Simple graphics: on', 'gfxFull' => 'Full 3D graphics: on', 'lowAuto' => 'This device looked slow, so simple graphics are on. Change it with the cube button.', 'loading3d' => 'Loading 3D…',
];
?>
<section class="page gpage" data-games><div class="wrap stack">
  <div class="ghero">
    <span class="chipline"><span class="dot" aria-hidden="true"></span> Games</span>
    <h1>Play something fun</h1>
    <p class="muted">15 games with hundreds of levels. Play with a keyboard, mouse or touch screen. No sign-up, no ads, works offline. Your levels and best scores are saved on this device.</p>
  </div>
  <div class="gcats" role="group" aria-label="Game type">
    <button type="button" class="gcat" data-gcat="all" aria-pressed="true">All</button>
    <?php foreach ($cats as $k => $n): ?><button type="button" class="gcat" data-gcat="<?= e($k) ?>" aria-pressed="false"><?= e($n) ?></button><?php endforeach; ?>
  </div>
  <div class="gtiles">
    <?php foreach ($list as [$id, $name, $blurb, $icon, $cat, $rt, $help]): ?>
    <button type="button" class="gt gt-<?= e($cat) ?>" data-gid="<?= e($id) ?>" data-cat="<?= e($cat) ?>" data-realtime="<?= $rt ?>" data-d3="<?= in_array($id, $d3, true) ? 1 : 0 ?>" data-name="<?= e($name) ?>" data-help="<?= e($help) ?>">
      <span class="gt-art" aria-hidden="true"><span><?= $icon ?></span></span>
      <span class="gt-body"><span class="gt-cat"><?= e($cats[$cat]) ?></span><strong><?= e($name) ?></strong><span class="gt-blurb"><?= e($blurb) ?></span></span>
      <span class="gt-prog" data-gprog hidden></span>
    </button>
    <?php endforeach; ?>
  </div>

  <section class="gplayer" data-gplayer hidden aria-label="Game" id="play">
    <div class="gp-bar">
      <button type="button" class="gp-ib" data-gback aria-label="Back to all games" title="All games"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>
      <h2 data-gptitle>Game</h2>
      <div class="gp-hud" aria-live="off">
        <span class="gp-stat"><small>Level</small><b data-hlevel>1</b></span>
        <span class="gp-stat"><small data-hscorel>Score</small><b data-hscore>0</b></span>
        <span class="gp-stat" hidden><small data-hextral></small><b data-hextra></b></span>
        <span class="gp-stat"><small>Best</small><b data-hbest>0</b></span>
      </div>
      <div class="gp-tools">
        <button type="button" class="gp-ib" data-gmenu aria-label="Levels" title="Levels"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></button>
        <button type="button" class="gp-ib" data-grestart aria-label="Restart" title="Restart"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>
        <button type="button" class="gp-ib" data-gpause aria-label="Pause" title="Pause (P)" aria-pressed="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button>
        <button type="button" class="gp-ib" data-glow aria-label="Simple graphics" title="Simple graphics" aria-pressed="false" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg></button>
        <button type="button" class="gp-ib" data-gmute aria-label="Sound" aria-pressed="false"><svg data-on width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg><svg data-off hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg></button>
        <button type="button" class="gp-ib" data-gfull aria-label="Full screen" title="Full screen"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      </div>
    </div>
    <div class="gstage-wrap">
      <div class="gstage" data-gstage tabindex="0" aria-label="Game board"></div>
      <div class="gover" data-gover hidden></div>
    </div>
    <p class="small muted gp-help" data-gphelp></p>
  </section>
  <div hidden><?php foreach ($strings as $k => $v): ?><span data-s="<?= e($k) ?>"><?= e($v) ?></span><?php endforeach; ?></div>
  <p class="small muted center">Looking for the X-ray camera? It's in the <a href="/lab">Lab</a>.</p>
</div></section>
