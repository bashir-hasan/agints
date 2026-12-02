<section class="page"><div class="wrap narrow center">
  <h1><?= (int)$code ?></h1>
  <p class="muted"><?= $code === 404 ? 'This page or link does not exist. Private links stop working when they are deleted.' : ($code === 429 ? 'Too many requests. Please wait a little and try again.' : ($code === 419 ? 'This form expired. Go back, reload the page and try again.' : 'Something went wrong on our side. Please try again.')) ?></p>
  <a class="btn" href="/">Go to Agints</a>
</div></section>
