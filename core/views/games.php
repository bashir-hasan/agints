<?php $list = [
  ['five', 'Five', 'Guess the hidden word in 6 tries. A new word every day.', '🟩', true],
  ['crowns', 'Crowns', 'One crown per row, column and colour, never touching.', '👑', true],
  ['zip', 'Zip', 'Draw one line through every square, numbers in order.', '⚡', true],
  ['sunmoon', 'Sun & Moon', 'Balance suns and moons in every row and column.', '🌗', true],
  ['blocks', 'Block drop', 'Drag blocks, fill rows and columns, clear the board.', '🧱', false],
  ['colorsort', 'Colour sort', 'Pour colours between tubes until each is one colour.', '🧪', false],
  ['g2048', '2048', 'Slide and join tiles to reach 2048.', '🔢', false],
  ['snake', 'Snake', 'Eat the dots, grow longer, don\'t bite yourself.', '🐍', false],
  ['memory', 'Memory match', 'Find all the pairs in as few moves as you can.', '🃏', false],
  ['ttt', 'Tic-tac-toe', 'Three in a row against a clever computer.', '⭕', false],
]; ?>
<section class="page"><div class="wrap stack">
  <div class="narrow center">
    <span class="chipline"><span class="dot" aria-hidden="true"></span> Games</span>
    <h1>Quick games for a short break</h1>
    <p class="muted">Four daily puzzles (the same one for everyone, new every day) and six classics. No sign-up, no ads, works offline. Streaks and best scores stay on this device.</p>
  </div>
  <div class="gpick" role="group" aria-label="Choose a game">
    <?php foreach ($list as [$k, $name, $blurb, $icon, $isDaily]): ?>
    <button type="button" class="gtile" data-game="<?= e($k) ?>" aria-pressed="false">
      <span class="gi" aria-hidden="true"><?= $icon ?></span>
      <span><strong><?= e($name) ?></strong><?php if ($isDaily): ?> <em class="gdaily">Daily</em><?php endif; ?><br><span class="small muted"><?= e($blurb) ?></span></span>
    </button>
    <?php endforeach; ?>
  </div>
  <div class="gamecard" id="play">
    <div class="gamehead"><h2 data-gtitle>Five</h2><div class="gscore"><span><span data-gl1>Score</span> <b data-gscore>0</b></span><span><span data-gl2>Best</span> <b data-gbest>0</b></span></div></div>
    <p class="small muted" data-ghelp></p>
    <div class="gamebox" data-gbox tabindex="0" aria-label="Game board"></div>
    <div class="sbtns" style="justify-content:center"><button class="btn sm" type="button" data-gnew>New game</button></div>
    <div class="out" data-gmsg role="status" aria-live="polite" style="text-align:center"></div>
  </div>
  <p class="small muted center">Looking for the X-ray camera? It's in the <a href="/lab">Lab</a>.</p>
</div></section>
