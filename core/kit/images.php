<?php
// Image tools. Every picture is opened and changed with the browser's canvas; nothing is uploaded.
$o = fn(string $k, string $label, string $type = 'number', $def = 0, array $opts = [], array $x = []) => ['k' => $k, 'label' => $label, 'type' => $type, 'def' => $def, 'opts' => $opts] + $x;
$file = $o('file', 'Image', 'file', null, ['accept' => 'image/*,.svg,.ico,.bmp']);
$fmt = $o('fmt', 'Save as', 'select', 'keep', ['keep' => 'Same as the original', 'jpg' => 'JPG', 'png' => 'PNG', 'webp' => 'WebP']);
$q = $o('q', 'Quality (1–100)', 'number', 90);
$bg = $o('bg', 'Background colour', 'color', '#ffffff');
$img = fn(string $fn, array $opts, array $more = []) => ['fn' => $fn, 'noinput' => true, 'opts' => array_merge([$file], $opts)] + $more;
return [
    // Converters
    'png-to-jpg' => ['PNG to JPG', 'Turn PNG pictures into smaller JPG files, with a background colour for transparent parts.', 'img', $img('convert', [$q, $bg], ['fixed' => ['to' => 'jpg']])],
    'jpg-to-png' => ['JPG to PNG', 'Turn JPG photos into PNG files without further quality loss.', 'img', $img('convert', [], ['fixed' => ['to' => 'png']])],
    'webp-to-jpg' => ['WebP to JPG', 'Turn WebP images from websites into JPG files that open anywhere.', 'img', $img('convert', [$q, $bg], ['fixed' => ['to' => 'jpg']])],
    'webp-to-png' => ['WebP to PNG', 'Turn WebP images into PNG, keeping transparency.', 'img', $img('convert', [], ['fixed' => ['to' => 'png']])],
    'jpg-to-webp' => ['JPG to WebP', 'Turn JPG photos into WebP, usually much smaller for websites.', 'img', $img('convert', [$q], ['fixed' => ['to' => 'webp']])],
    'png-to-webp' => ['PNG to WebP', 'Turn PNG images into WebP, keeping transparency.', 'img', $img('convert', [$q], ['fixed' => ['to' => 'webp']])],
    'svg-to-png' => ['SVG to PNG', 'Turn an SVG drawing or logo into a PNG at any size.', 'img', $img('convert', [$o('w', 'Width (pixels)', 'number', 1024)], ['fixed' => ['to' => 'png']])],
    'gif-to-png' => ['GIF to PNG', 'Save the first frame of a GIF as a PNG picture.', 'img', $img('convert', [], ['fixed' => ['to' => 'png']])],
    'bmp-to-jpg' => ['BMP to JPG', 'Turn old BMP pictures into small JPG files.', 'img', $img('convert', [$q], ['fixed' => ['to' => 'jpg']])],
    'favicon-generator' => ['Favicon generator', 'Make a favicon.ico with 16, 32 and 48 pixel sizes, plus PNG icons, from any picture.', 'img', $img('favicon', [$o('fit', 'Fit', 'select', 'cover', ['cover' => 'Fill the square (crop)', 'contain' => 'Fit inside (keep all of it)']), $o('round', 'Rounded corners', 'check', false)])],

    // Edit
    'crop-image' => ['Crop image', 'Cut a picture to a shape like 1:1, 4:5 or 16:9, or to exact pixels.', 'img', $img('crop', [$o('ratio', 'Shape', 'select', '1:1', ['1:1' => 'Square 1:1', '4:5' => 'Portrait 4:5', '3:4' => 'Portrait 3:4', '2:3' => 'Portrait 2:3', '9:16' => 'Story 9:16', '16:9' => 'Wide 16:9', '4:3' => 'Landscape 4:3', '3:2' => 'Landscape 3:2', 'px' => 'Exact pixels']), $o('w', 'Width (exact pixels)', 'number', 800), $o('h', 'Height (exact pixels)', 'number', 800), $o('pos', 'Keep', 'select', 'c', ['c' => 'Centre', 't' => 'Top', 'b' => 'Bottom', 'l' => 'Left', 'r' => 'Right']), $fmt, $q])],
    'rotate-image' => ['Rotate image', 'Turn a picture 90°, 180° or any angle.', 'img', $img('rotate', [$o('deg', 'Angle (degrees)', 'select', '90', ['90' => '90° right', '180' => '180°', '270' => '90° left', 'custom' => 'Other angle']), $o('custom', 'Other angle (degrees)', 'number', 15), $bg, $fmt, $q])],
    'flip-image' => ['Flip image', 'Mirror a picture left to right or upside down.', 'img', $img('flip', [$o('dir', 'Flip', 'select', 'h', ['h' => 'Left to right (mirror)', 'v' => 'Upside down', 'both' => 'Both']), $fmt, $q])],
    'square-image' => ['Make image square', 'Fit a whole picture into a square with a coloured or blurred background, for Instagram and profiles.', 'img', $img('square', [$o('style', 'Background', 'select', 'blur', ['blur' => 'Blurred copy of the picture', 'color' => 'Plain colour']), $bg, $o('pad', 'Space around (%)', 'number', 0), $fmt, $q])],
    'add-border' => ['Add a border to an image', 'Put a coloured frame around a picture.', 'img', $img('border', [$o('size', 'Border (pixels)', 'number', 40), $o('color', 'Border colour', 'color', '#ffffff'), $fmt, $q])],
    'round-corners' => ['Round image corners', 'Give a picture rounded corners, saved as a transparent PNG.', 'img', $img('round', [$o('r', 'Corner radius (%)', 'number', 8)])],
    'circle-crop' => ['Circle crop', 'Cut a picture into a circle for profile photos and avatars.', 'img', $img('circle', [$o('size', 'Size (pixels)', 'number', 512), $o('ring', 'Ring width (pixels)', 'number', 0), $o('color', 'Ring colour', 'color', '#ff5a36')])],
    'add-text-to-image' => ['Add text to an image', 'Write a caption, date or name on a picture, in any colour and size.', 'img', $img('text', [$o('text', 'Text', 'text', 'Hello from Agints'), $o('pos', 'Where', 'select', 'b', ['t' => 'Top', 'c' => 'Middle', 'b' => 'Bottom']), $o('size', 'Text size (% of width)', 'number', 6), $o('color', 'Text colour', 'color', '#ffffff'), $o('shadow', 'Dark outline so it reads on any photo', 'check', true), $fmt, $q])],
    'watermark-image' => ['Watermark image', 'Repeat your name or "COPY" across a picture before you send it, so it cannot be reused.', 'img', $img('watermark', [$o('text', 'Watermark text', 'text', 'COPY · NOT FOR REUSE'), $o('opacity', 'Strength (%)', 'number', 25), $o('size', 'Text size (% of width)', 'number', 4), $o('color', 'Colour', 'color', '#ffffff'), $fmt, $q])],
    'meme-generator' => ['Meme generator', 'Add classic white top and bottom meme text to any picture.', 'img', $img('meme', [$o('top', 'Top text', 'text', 'WHEN THE FILE'), $o('bottom', 'Bottom text', 'text', 'NEVER LEAVES YOUR PHONE'), $o('size', 'Text size (% of width)', 'number', 9)])],

    // Filters
    'grayscale-image' => ['Black and white photo', 'Turn a colour picture into black and white.', 'img', $img('filter', [$fmt, $q], ['fixed' => ['f' => 'gray']])],
    'sepia-image' => ['Sepia photo', 'Give a picture a warm old-photo look.', 'img', $img('filter', [$fmt, $q], ['fixed' => ['f' => 'sepia']])],
    'invert-image' => ['Invert colours', 'Turn a picture into its negative.', 'img', $img('filter', [$fmt, $q], ['fixed' => ['f' => 'invert']])],
    'adjust-image' => ['Brightness, contrast and saturation', 'Fix a dark or dull photo with simple sliders.', 'img', $img('adjust', [$o('b', 'Brightness (%)', 'number', 110), $o('c', 'Contrast (%)', 'number', 110), $o('s', 'Saturation (%)', 'number', 120), $fmt, $q])],
    'blur-image' => ['Blur image', 'Soften a whole picture, for backgrounds and wallpapers.', 'img', $img('blur', [$o('r', 'Blur (pixels)', 'number', 8), $fmt, $q])],
    'pixelate-image' => ['Pixelate image', 'Turn a picture into big blocks, for pixel art or to hide details.', 'img', $img('pixelate', [$o('px', 'Block size (pixels)', 'number', 16), $fmt, $q])],
    'sharpen-image' => ['Sharpen image', 'Make a slightly soft photo look crisper.', 'img', $img('sharpen', [$o('amt', 'Strength (%)', 'number', 60), $fmt, $q])],
    'remove-white-background' => ['Remove a plain background', 'Make a white or single-colour background transparent, for logos and signatures.', 'img', $img('chroma', [$o('color', 'Background colour to remove', 'color', '#ffffff'), $o('tol', 'Tolerance (%)', 'number', 12)])],
    'flatten-transparency' => ['Fill transparent background', 'Put a solid colour behind the transparent parts of a PNG.', 'img', $img('flatten', [$bg, $fmt, $q])],

    // Info and extract
    'image-info' => ['Image size and info', 'See the pixel size, file size, type, megapixels and aspect ratio of any picture.', 'img', $img('info', [], ['out' => 'stats'])],
    'image-color-picker' => ['Color picker from image', 'Click anywhere on a picture to get its colour in HEX, RGB and HSL.', 'img', $img('picker', [])],
    'color-palette-from-image' => ['Colour palette from image', 'Pull the main colours out of a photo or logo, ready to copy.', 'img', $img('palette', [$o('n', 'Colours', 'number', 6)])],
    'image-to-ascii' => ['Image to ASCII art', 'Turn a picture into text characters you can paste anywhere.', 'img', $img('ascii', [$o('w', 'Width (characters)', 'number', 80), $o('inv', 'For dark backgrounds', 'check', false)], ['ext' => 'txt', 'dl' => true])],
    'split-image' => ['Split image into a grid', 'Cut a picture into equal tiles, for an Instagram grid or printing big.', 'img', $img('split', [$o('cols', 'Columns', 'number', 3), $o('rows', 'Rows', 'number', 1), $fmt, $q])],
    'change-image-dpi' => ['Change image DPI', 'Set a JPG or PNG to 300 DPI (or any value) for print shops and forms, without changing the pixels.', 'img', $img('dpi', [$o('dpi', 'DPI', 'number', 300)])],
    'placeholder-image' => ['Placeholder image generator', 'Make a plain image of any size with its dimensions written on it, for mock-ups.', 'img', ['fn' => 'placeholder', 'noinput' => true, 'opts' => [$o('w', 'Width', 'number', 1200), $o('h', 'Height', 'number', 630), $o('bg', 'Background colour', 'color', '#e9e6df'), $o('fg', 'Text colour', 'color', '#55524b'), $o('text', 'Text (optional)', 'text', ''), $o('fmt', 'Save as', 'select', 'png', ['png' => 'PNG', 'jpg' => 'JPG', 'webp' => 'WebP'])]]],
];
