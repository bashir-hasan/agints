<?php
/* Agints Lab: small experiments that run on the visitor's device. Hub at /lab, each experiment at /lab/<slug>.
   [name, blurb, icon, group, needs (camera|mic|none), how to use] */
function lab_items(): array
{
    return [
        'aggie' => ['Talk to Aggie', 'Say something and Aggie says it back in a funny voice: a man, a woman, a baby, animals or space creatures. Throw it around, tickle it, dance, and dress it for every season.', '🧡', 'play', 'mic', 'Press Talk to Aggie and speak. When you stop, Aggie says it back in the voice you picked. Grab any part of Aggie and throw it, tap the head, belly, hands or feet, or rub the belly to tickle. Pick an outfit for summer, rain, autumn, winter, a suit or Eid. Leave it alone and it sits, then naps.'],
        'xray' => ['X-ray camera', 'A film-style X-ray of you, with bones that follow your body. Plus heat and night vision.', '🩻', 'camera', 'camera', 'Stand back so your whole upper body is in view. Switch between X-ray, heat and night vision below. Press the camera button to save a photo.'],
        'air-draw' => ['Air drawing', 'Paint in the air with one finger, all your fingers, a fist or your whole hand.', '✍️', 'camera', 'camera', 'Hold up one or both hands. Raised fingers draw thin lines, a fist paints a thick line, and a flat hand with the fingers together paints a wide one. Touch your thumb and index finger together to lift the brush. Use Draw with to keep to one style. Good light helps when you move fast.'],
        'background' => ['Background swap', 'Blur or replace what\'s behind you, like a green screen.', '🌄', 'camera', 'camera', 'Sit or stand in front of the camera. Choose blur, a colour, a gradient or one of your own photos for the background.'],
        'time-warp' => ['Time warp', 'A scanning line freezes time row by row. Move to stretch yourself.', '🌀', 'camera', 'camera', 'Press Start, then move slowly while the line sweeps down (or across). Anything that moves gets stretched and bent.'],
        'voice' => ['Voice changer', 'Speak as a robot, a chipmunk, a giant or in a cave. Record and save.', '🎙️', 'sound', 'mic', 'Press Start microphone, pick a voice, and talk. Use headphones to avoid feedback. Press Record to save a clip.'],
        'physics' => ['Physics sandbox', 'A photo-real 3D table with real physics: drop footballs, rubber ducks, crates and dice, build ramps, and play with gravity.', '🧲', 'science', 'none', 'Tap or click the table to drop the chosen thing. Drag anything to pick it up and throw it. Roll dice rolls every die. Realistic photo renders the moment with true light bouncing; tap to go back. Space drops five things; the arrow keys tip gravity. On a phone, choose Tilt and tip it.'],
        'fractal' => ['Fractal explorer', 'Zoom forever into the Mandelbrot set and its colourful cousins.', '🌌', 'science', 'none', 'Click or tap to zoom in, right-click or use the − button to zoom out. Drag to move. Pinch to zoom on touch screens. Arrow keys move, + and − zoom.'],
        'bulb' => ['3D fractal', 'Fly around the Mandelbulb, a 3D fractal with endless detail, lit in real time.', '🪐', 'science', 'none', 'Drag to turn it, pinch or scroll to zoom. Pick a shape, colours and motion. Arrow keys turn it, + and − zoom.'],
        'sand' => ['Sand and water', 'Pour sand, water, fire and stone that react with each other.', '⏳', 'science', 'none', 'Pick a material and draw on the box. Water flows, sand piles up, fire burns wood and turns water to steam.'],
    ];
}
function lab_groups(): array { return ['play' => 'Play', 'camera' => 'Camera', 'sound' => 'Sound', 'science' => 'Science', 'art' => 'Art']; }
function lab_strings(): array
{
    return [
        'startCam' => 'Start camera', 'startMic' => 'Start microphone', 'stop' => 'Stop', 'flip' => 'Switch camera', 'photo' => 'Take a photo', 'save' => 'Save', 'clear' => 'Clear',
        'camBlocked' => 'Camera access was blocked. Allow the camera in your browser settings, then try again.', 'noCam' => 'No camera was found on this device.',
        'micBlocked' => 'Microphone access was blocked. Allow it in your browser settings, then try again.', 'noMedia' => 'This browser cannot use the camera or microphone. Try Chrome, Edge, Safari or Firefox.',
        'loadingModel' => 'Loading the tracking model…', 'modelFail' => 'The tracking model could not load on this device.', 'showHand' => 'Hold up one hand', 'paused' => 'Paused',
        'xray' => 'X-ray', 'heat' => 'Heat vision', 'night' => 'Night vision', 'bones' => 'Bones', 'film' => 'Film', 'lightbox' => 'Light box', 'notMedical' => 'For fun · Not a medical image',
        'brush' => 'Brush', 'colour' => 'Colour', 'rainbow' => 'Rainbow', 'glow' => 'Glow', 'size' => 'Size', 'undo' => 'Undo', 'drawWith' => 'Draw with', 'dAuto' => 'Any hand shape', 'dFinger' => 'One finger', 'dFingers' => 'All fingers', 'dFist' => 'Fist', 'dHand' => 'Whole hand',
        'blur' => 'Blur', 'solid' => 'Colour', 'gradient' => 'Gradient', 'myPhoto' => 'My photo', 'none' => 'None', 'pickPhoto' => 'Choose a photo',
        'down' => 'Down', 'across' => 'Across', 'start' => 'Start', 'again' => 'Again', 'speed' => 'Speed', 'slow' => 'Slow', 'fast' => 'Fast',
        'normal' => 'Normal', 'robot' => 'Robot', 'chipmunk' => 'Chipmunk', 'giant' => 'Giant', 'cave' => 'Cave', 'alien' => 'Alien', 'radio' => 'Radio', 'record' => 'Record', 'recording' => 'Recording…', 'headphones' => 'Use headphones to avoid a loud squeal.', 'yourClips' => 'Your clips',
        'ball' => 'Ball', 'bouncy' => 'Bouncy', 'heavy' => 'Heavy', 'wall' => 'Ramp', 'physics' => 'Physics sandbox', 'box' => 'Box', 'mixed' => 'Mixed', 'gravity' => 'Gravity', 'zeroG' => 'Zero gravity', 'tilt' => 'Tilt to steer', 'shake' => 'Shake', 'objects' => 'Objects', 'crate' => 'Crate', 'dice' => 'Dice', 'ramp' => 'Ramp', 'rollDice' => 'Roll dice', 'duck' => 'Duck', 'loadingReal' => 'Loading realistic textures and light…', 'preparing' => 'Preparing the realistic photo…', 'noPhoto' => 'This device can’t make the realistic photo.', 'rendering' => 'Rendering light', 'photoReady' => 'Photo ready: save it with Take a photo, or tap to go back.', 'realPhoto' => 'Realistic photo',
        'bulb' => '3D fractal', 'shape' => 'Shape', 'motion' => 'Motion', 'spin' => 'Spin', 'morph' => 'Morph', 'still' => 'Still', 'mandel' => 'Mandelbrot', 'julia' => 'Julia', 'ship' => 'Burning ship', 'zoomIn' => 'Zoom in', 'zoomOut' => 'Zoom out', 'reset' => 'Reset', 'palette' => 'Colours', 'detail' => 'Detail',
        'sandM' => 'Sand', 'water' => 'Water', 'stone' => 'Stone', 'wood' => 'Wood', 'fire' => 'Fire', 'eraser' => 'Eraser', 'oil' => 'Oil', 'ice' => 'Ice',
        'talk' => 'Talk to Aggie', 'stopTalk' => 'Stop listening', 'sayHi' => 'Say something. Aggie will say it back.', 'soundOn' => 'Sound on', 'soundOff' => 'Sound off', 'tricks' => 'Tricks', 'wave' => 'Wave', 'dance' => 'Dance', 'stopDance' => 'Stop dancing', 'sneeze' => 'Sneeze', 'jump' => 'Jump', 'giggle' => 'Tickle', 'dizzy' => 'Spin', 'sleep' => 'Sleep', 'aggieLabel' => 'Aggie, a round-headed orange character with a body. Drag, throw, tap or tickle it.', 'aWalk' => 'Walk', 'aSit' => 'Sit', 'aFall' => 'Fall over', 'aBall' => 'Throw a ball', 'outfit' => 'Outfit', 'o_hoodie' => 'Hoodie', 'o_summer' => 'Summer', 'o_rainy' => 'Rainy', 'o_autumn' => 'Autumn', 'o_winter' => 'Winter', 'o_suit' => 'Suit', 'o_eid' => 'Eid panjabi',
        'v_people' => 'People', 'v_funny' => 'Funny', 'v_animals' => 'Animals', 'v_space' => 'Space', 'v_male' => 'Man', 'v_female' => 'Woman', 'v_baby' => 'Baby', 'v_chipmunk' => 'Chipmunk', 'v_monster' => 'Monster', 'v_robot' => 'Robot', 'v_helium' => 'Balloon', 'v_cat' => 'Cat', 'v_puppy' => 'Puppy', 'v_bird' => 'Bird', 'v_bear' => 'Bear', 'v_alien' => 'Alien', 'v_martian' => 'Martian', 'v_astronaut' => 'Astronaut',
        'fullscreen' => 'Full screen', 'privacy' => 'Runs on this device', 'privCam' => 'Your camera picture never leaves this device.', 'privMic' => 'Your voice never leaves this device.', 'privNone' => 'Nothing to upload: it all happens in your browser.',
    ];
}
function page_lab(): void
{
    render('lab', ['title' => 'Lab: camera, sound and science experiments', 'desc' => 'Playful experiments that run on your device: an X-ray camera, air drawing, background swap, voice changer, physics, fractals and more. Nothing is uploaded.', 'scripts' => [['/assets/js/lab/hub.js', true]]]);
}
function page_lab_item(string $slug): void
{
    $items = lab_items(); if (!isset($items[$slug])) abort(404);
    [$name, $blurb] = $items[$slug];
    render('lab_item', ['title' => $name . ' · Agints Lab', 'desc' => $blurb . ' Runs on your device; nothing is uploaded.', 'slug' => $slug, 'item' => $items[$slug], 'scripts' => [['/assets/js/lab/main.js', true]]]);
}
