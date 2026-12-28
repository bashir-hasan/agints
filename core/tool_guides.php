<?php
/* Search titles and "how to" text for the main tools (English pages only; see layout.php and views/tools/_guide.php).
   slug => [title for search results, heading, [steps], [[question or point, text], ...]].
   Every line must describe what the tool really does. When a tool changes, change its text here too. */
function tool_guide(string $slug): ?array
{
    static $g = null;
    $g ??= [
    'sign-pdf' => ['Sign a PDF Online Free, No Upload or Account', 'How to sign a PDF', [
        'Choose your PDF. If it has fillable fields, fill them in under "Form fields".',
        'Pick Signature and draw it with your finger, a pen or the mouse. Tick "Remember on this device" to reuse it next time.',
        'Tap the page where the signature should go, then add text, the date or tick marks the same way.',
        'Press Download PDF.'], [
        ['Good for', 'Rental forms, school permission slips, job contracts and visa applications that arrive by email and would otherwise be printed, signed and scanned again.'],
        ['Stop people changing your answers', 'Tick "Lock fields" before you download. The filled fields become part of the page instead of staying editable.'],
        ['When a drawn signature is not enough', 'The tool places a picture of your signature on the page. It is not a certified digital signature, so check the instructions if the document is for a court, a notary or a bank.'],
        ['Already have your signature on paper?', 'Turn a photo of it into a see-through PNG with <a href="/signature-from-photo">Signature from a photo</a>, then use it here.']]],
    'compress-pdf' => ['Compress PDF to 500 KB, 1 MB or 2 MB Free', 'How to compress a PDF to a size limit', [
        'Look up the limit on the form or website that asks for the file.',
        'Choose your PDF and pick the limit under "Make it": 500 KB, 1 MB, 2 MB or 5 MB.',
        'If colour does not matter, choose Black and white. It makes the file smaller.',
        'Press Compress PDF, check that the pages are still easy to read, and save it.'], [
        ['Limit or selectable text: which do you need?', 'To hit an exact limit, each page is saved as an image, so you can no longer select or search the text. If you need the text, choose "Keep text selectable". It compresses less, but the text stays text.'],
        ['What if it still does not fit?', 'A long PDF full of photos cannot always reach 500 KB and stay readable. The tool tells you when it could not get under the limit. Remove pages the form does not ask for with <a href="/organize-pdf">Organize PDF pages</a>, or split the file in two if the form allows it.'],
        ['Why some PDFs barely shrink', 'Photos and scans take up most of the space in a big PDF. A file that is mostly text is already small, so there is little left to remove. In that case the tool tells you your original is the smallest version.'],
        ['Order matters', 'Compress before you add a password. A <a href="/protect-pdf">protected PDF</a> has to be unlocked before it can be changed.']]],
    'organize-pdf' => ['Merge, Split and Reorder PDF Pages Free', 'How to merge, split or reorder PDF pages', [
        'Choose one PDF, or several to combine them.',
        'Drag the pages into order, or use the arrows. Tap a page to select it, then rotate or delete it.',
        'Press "+ Add PDF" to bring in more files.',
        'Download the whole PDF, only the selected pages, or split it every few pages.'], [
        ['Send only the pages they asked for', 'A form may want page 3 of a bank statement, not all 12. Select that page and download the selection, so you share less about yourself.'],
        ['Fix a sideways scan', 'Select the pages that are the wrong way round and press "Rotate selected". The rotation is saved in the PDF, so it opens correctly for everyone.'],
        ['Combine an application', 'Put the letter, CV and certificates into one PDF in the order the employer or office asked for. If the result is too big to upload, <a href="/compress-pdf">compress it</a> afterwards.']]],
    'redact-pdf' => ['Redact a PDF Free: Really Remove the Text', 'How to redact a PDF properly', [
        'Choose your PDF.',
        'Drag over anything that should be hidden, or search for a word or number.',
        'Use the ready-made searches for email addresses, phone numbers, long numbers and money amounts.',
        'Look through every page, then press Download redacted PDF.'], [
        ['Why a black box is not enough', 'If you draw a black rectangle in an ordinary PDF editor, the words are often still underneath, and anyone can select and copy them. Here, each page with a redaction is rebuilt so the covered text is no longer in the file.'],
        ['What to check before you send it', 'Automatic searches can miss things: names inside pictures, handwriting or a number split over two lines. Read each page yourself. A quick test is to try selecting text around the black areas in the finished file.'],
        ['Names hide in the file details too', 'A PDF can also carry a title and author name. Keep "Also remove the hidden title and author" ticked, or check any file with the <a href="/hidden-data">Hidden data checker</a>.']]],
    'pdf-to-word' => ['PDF to Word Converter Free, With OCR', 'How to convert a PDF to Word', [
        'Choose your PDF.',
        'If it is a scan, choose "Read the text with OCR" and the language of the document.',
        'Press Convert to Word and save the .docx file.',
        'Open it in Word, Google Docs or LibreOffice and check it against the original.'], [
        ['What is kept and what is not', 'Text, headings, bold, italics, lists and page breaks come across. Tables, columns and text boxes become plain paragraphs, and pictures on text pages are not copied. It works best for letters, reports and essays, and less well for brochures.'],
        ['Is my PDF a scan?', 'Try to select a sentence in the PDF. If you cannot, the page is a picture and needs OCR. OCR is slower and can misread faint or crooked text, so check names and numbers carefully.'],
        ['Only need the words?', 'If you just want to copy text from a scan or photo, <a href="/ocr">Image to text</a> is quicker. If you only need to type on the PDF, use <a href="/sign-pdf">Sign &amp; fill a PDF</a>.']]],
    'pdf-to-jpg' => ['PDF to JPG or PNG Free, Up to 300 DPI', 'How to save PDF pages as images', [
        'Choose your PDF.',
        'Pick JPG or PNG, and a quality: 96, 150 or 300 DPI.',
        'Choose the pages you need, or leave them all.',
        'Press Convert to images, then save them one by one or as a ZIP.'], [
        ['JPG or PNG?', 'JPG makes smaller files and suits pages with photos. PNG keeps the edges of text, tables and diagrams cleaner, but the files are bigger.'],
        ['Which DPI?', 'Use 96 for a quick look on screen, 150 for slides and messages, and 300 for printing. A higher number means a larger image and a larger file.'],
        ['When this helps', 'Some forms and apps accept only photos, not PDFs. Turning one page into an image also makes it easy to post or drop into a presentation. To go the other way, use <a href="/jpg-to-pdf">JPG to PDF</a>.']]],
    'jpg-to-pdf' => ['JPG to PDF Free: Combine Photos Into One PDF', 'How to turn photos into one PDF', [
        'Choose your photos: JPG, PNG or WebP, as many as you like.',
        'Put them in order with the arrows.',
        'Pick the page size (A4, US Letter or the same as the photo), the orientation and the margin.',
        'Press Make PDF.'], [
        ['Which page size?', 'A4 is standard in most countries and US Letter in the United States and Canada. If nobody will print the file, "Same as the photo" avoids white borders.'],
        ['Photos of paper look better scanned', 'If you photographed a letter or receipt at an angle, use the <a href="/scanner">Document scanner</a> instead. It finds the page, straightens it and cleans up the background before making the PDF.'],
        ['PDF too big to send?', 'Phone photos are large, so a few of them can make a heavy PDF. Shrink the result with <a href="/compress-pdf">Compress PDF</a>. For iPhone photos in HEIC format, <a href="/heic-to-jpg">convert them to JPG</a> first.']]],
    'compress-image' => ['Compress Images to 100 KB or 200 KB Free', 'How to compress a photo to a size limit', [
        'Choose your photos: JPG, PNG or WebP.',
        'Pick "Under a size limit" and type the number of KB, or pick "Choose a quality".',
        'Choose the format to save as. JPG works everywhere and WebP is usually smallest.',
        'Press Compress photos, then save them one by one or as a ZIP.'], [
        ['How the limit is reached', 'The tool lowers the quality first. If that is not enough, it also makes the picture smaller in pixels, until the photo fits. A very low limit will look blurry, so use the highest limit the form allows.'],
        ['For websites', 'Phone photos are often about 4000 pixels wide, far more than a web page shows. Setting the longest side to 2000 pixels usually saves more than lowering the quality does.'],
        ['Keep your original', 'Quality that is removed cannot be put back. Compress a copy for the form or website and keep the original photo.']]],
    'resize-image' => ['Resize Images Free: Pixels, Percent or Social Sizes', 'How to resize a photo', [
        'Choose one photo or several.',
        'Resize by pixels or percentage, or choose a ready-made size.',
        'Keep "Keep the shape" on to fit inside the size, or turn it off to crop and fill it exactly.',
        'Press Resize photos and save them.'], [
        ['Ready-made sizes', 'Instagram square 1080 × 1080, Instagram portrait 1080 × 1350, story or reel 1080 × 1920, YouTube thumbnail 1280 × 720, link preview 1200 × 630, X header 1500 × 500, profile photo 400 × 400 and Full HD 1920 × 1080.'],
        ['Fit or crop?', 'If a site says "exactly 1280 × 720", turn "Keep the shape" off so the edges are cropped to match. If it only gives a maximum, leave it on and nothing is cut off.'],
        ['Making a photo bigger', 'Enlarging adds pixels but no new detail, so a small photo becomes soft. Start from the largest version you have.'],
        ['Need fewer KB, not fewer pixels?', 'Use <a href="/compress-image">Compress image</a> when the limit is a file size.']]],
    'fill-pdf-form' => ['Fill PDF Forms Online Free With Autofill', 'How to fill in a PDF form', [
        'Choose a PDF that has fillable fields.',
        'Fill it in like a normal web form.',
        'Press "Fill from my profile" to add your name, email, phone and address.',
        'Tick "Lock the answers" if nobody should change them, then save the PDF.'], [
        ['Save time on the next form', 'Fill in your autofill profile once. It is kept in this browser on this device, and you can delete it at any time. Do not store ID numbers in it.'],
        ['No fields to click?', 'Many PDFs only look like forms. If nothing can be filled in, use <a href="/sign-pdf">Sign &amp; fill a PDF</a>, which lets you type anywhere on the page.'],
        ['Does it need a signature?', 'Save the filled form first, then open it in <a href="/sign-pdf">Sign &amp; fill a PDF</a> to add your signature and the date.']]],
    'beam' => ['Send Files Between Phone and PC Free, No Cloud', 'How to send files from one device to another', [
        'Open Beam on both devices.',
        'On one device, show the QR code. On the other, scan it, type the short code or open the link.',
        'Once they are connected, choose the photos, videos or documents to send. Both sides can send.',
        'Keep both pages open until the transfer finishes.'], [
        ['Works between different systems', 'iPhone to Windows, Android to Mac, laptop to a friend\'s phone: each device only needs a modern browser. There is no app to install and no account to make.'],
        ['For the best speed', 'Put both devices on the same Wi-Fi. The files then stay on your own network. Over the internet, the sender\'s upload speed is the limit.'],
        ['The code is for one use', 'A code works once and lasts 15 minutes, so share it only with the person you are sending to. If two networks refuse to connect, moving both devices to the same Wi-Fi nearly always solves it.']]],
    'protect-pdf' => ['Password Protect a PDF Free (256-bit AES)', 'How to put a password on a PDF', [
        'Choose your PDF.',
        'Type a password and type it again.',
        'Choose whether people may print, copy text or make changes.',
        'Press Protect PDF and save the locked copy.'], [
        ['Choose a password that holds up', 'The encryption is strong, so the password is the weak point. Use a long phrase of several unrelated words, not a birthday or a phone number. You can make one with the <a href="/tools/password-generator">password generator</a>.'],
        ['Send the password another way', 'If the PDF goes by email, send the password by phone or message. Anyone who gets into the mailbox then has only half of what they need.'],
        ['Printing and copying limits are only requests', 'Some PDF viewers ignore them. Only the password to open the file really keeps people out.'],
        ['Keep an unlocked original', 'Nobody can recover a forgotten password, including us.']]],
    'unlock-pdf' => ['Remove a Password From Your PDF Free', 'How to remove a password from a PDF you own', [
        'Choose the locked PDF, or several that share the same password.',
        'Type the password you normally use to open it.',
        'Press Unlock PDF and save the copy that opens without a password.'], [
        ['When this is useful', 'Bank statements and payslips often arrive locked. An unlocked copy is easier to store, print, merge or attach to an application. Keep it somewhere safe, because anyone can now open it.'],
        ['You need the real password', 'This tool does not guess or break passwords. For statements, the email from your bank normally explains what the password is.'],
        ['Next steps', 'After unlocking, you can <a href="/organize-pdf">take out single pages</a>, <a href="/redact-pdf">black out account numbers</a> or <a href="/protect-pdf">set a new password</a> of your own.']]],
    'scanner' => ['Free Document Scanner Online: Phone Photo to PDF', 'How to scan a document with your phone', [
        'Lay the paper flat on a darker surface, in even light.',
        'Take a photo of the page. The edges are found for you; drag the corners if they are off.',
        'Choose a look: enhanced colour, black and white, greyscale or original.',
        'Add the page, repeat for the others, then press Make PDF.'], [
        ['Getting a clean scan', 'Hold the phone straight above the page and keep your shadow off it. A dark table under white paper makes the edges much easier to find.'],
        ['Which look?', 'Black and white gives the smallest and sharpest files for printed text. Use enhanced colour for stamps, receipts and forms with coloured boxes.'],
        ['After scanning', 'To copy the words from a scan, use <a href="/ocr">Image to text</a>. If the PDF is too large for a form, <a href="/compress-pdf">compress it</a>.']]],
    'page-numbers' => ['Add Page Numbers or a Watermark to a PDF Free', 'How to add page numbers or a watermark', [
        'Choose your PDF.',
        'For numbers, pick a style such as "Page 1 of 9", a position, a size and the number to start at.',
        'For a watermark, type the text and set its size, colour and how see-through it is.',
        'Press Apply to PDF.'], [
        ['Reports and theses', 'Tick "Don\'t number the first page" to leave the cover clean. Use "Start at" when the document continues from another file.'],
        ['Drafts and contracts', 'A pale DRAFT or COPY across every page stops people mixing up versions. About 20% see-through is easy to notice without hiding the text.'],
        ['Join the files first', 'If the document is in several parts, <a href="/organize-pdf">merge them</a> before numbering, so the numbers run from start to finish.']]],
    'signature-from-photo' => ['Signature to Transparent PNG Free, From a Photo', 'How to make a transparent signature', [
        'Sign on white paper with a dark pen.',
        'Take a photo in even light, or choose one.',
        'Adjust the clean-up strength until the paper disappears and the lines stay.',
        'Choose black, blue or the original ink, make the lines thicker if needed, and save the PNG.'], [
        ['Tips for a good result', 'Use a felt-tip or gel pen; thin ballpoint lines can fade. Fill most of the photo with the signature and avoid shadows across the paper.'],
        ['Where you can use it', 'The background is see-through, so the signature sits cleanly on Word files, PDFs, invoices and emails. To place it on a PDF, choose "Use it to sign a PDF".'],
        ['Look after it', 'A clean image of your signature can be misused. Do not post it or leave it in shared folders.']]],
    'hidden-data' => ['Check and Remove Hidden Metadata From Files Free', 'How to check a file for hidden data', [
        'Choose a PDF, photo, Word, Excel or PowerPoint file.',
        'Read the list of what is stored inside it.',
        'Save a clean copy without the hidden details.',
        'Send the clean copy, not the original.'], [
        ['What people do not expect', 'A Word file can still hold comments and tracked changes you thought were gone. A spreadsheet can have hidden sheets. A photo can hold the exact place it was taken.'],
        ['When to check', 'Before sending a CV, a quote, a contract or a complaint, and before you publish a file on a website.'],
        ['What it does not do', 'It cleans the hidden details, not the visible page. To hide something you can see, use <a href="/redact-pdf">Redact PDF</a>. HEIC photos can be checked here, but <a href="/heic-to-jpg">convert them to JPG</a> to remove the location.']]],
    'resume' => ['Free CV Maker: ATS-Friendly PDF, No Sign-Up', 'How to make a CV', [
        'Fill in your details, a short summary, your jobs and your education.',
        'Add skills, languages and certificates.',
        'Choose the Classic or Modern style, a colour, and A4 or US Letter.',
        'Press Download PDF. Use "Save a backup" to keep an editable copy.'], [
        ['What ATS-friendly means here', 'Many employers read applications with software first. The PDF contains real, selectable text in a simple layout, so that software can read it. No CV maker can promise you an interview.'],
        ['Match the advert', 'Use the job title and the skills named in the advert, as long as they are true for you. Start each point with what you did and add a number where you have one.'],
        ['Your CV stays in this browser', 'It is saved as you type, on this device only. Clearing your browser data deletes it, so save a backup if you want to come back later or move to another computer.']]],
    'photo-privacy' => ['Remove GPS Location and EXIF From Photos Free', 'How to remove location data from a photo', [
        'Choose your JPG, PNG or WebP photos.',
        'See what each one gives away: place, date, time and phone model.',
        'Pixelate faces, number plates or addresses if you want to.',
        'Download the cleaned photos.'], [
        ['Why it matters', 'If location is on in your camera, a photo taken at home can store your home\'s position. Anyone who gets the original file can read it.'],
        ['When to clean a photo', 'Before you sell something online, post in a forum, or send a picture to someone you do not know well. Some apps remove the data for you, but many websites and email do not.'],
        ['Look at the picture as well', 'Removing hidden data does not change what is visible. Check for street signs, letters, screens and number plates, and pixelate them. For iPhone HEIC files, <a href="/heic-to-jpg">convert to JPG</a>, which also removes the location.']]],
    'read-aloud' => ['Read PDF Aloud Free: Text to Speech Online', 'How to have a PDF read aloud', [
        'Choose a PDF or text file, or paste text.',
        'Pick a voice, the speed and the text size.',
        'Press Read aloud. The current sentence is highlighted.',
        'Tap any sentence to start from there.'], [
        ['Who it helps', 'Students going through long notes, people with dyslexia or low vision, language learners, and anyone whose eyes are tired.'],
        ['Good for checking your own writing', 'Mistakes you skip when reading are easy to hear. Paste in an email or essay and listen before you send it.'],
        ['About the voices', 'The voices come from your device and browser, so the choice is different on each phone and computer. If a PDF is a scan with no text, run it through <a href="/ocr">Image to text</a> first.']]],
    'invoice' => ['Free Invoice Generator: PDF, Any Currency, No Sign-Up', 'How to make an invoice', [
        'Choose Invoice, Receipt or Quote.',
        'Add your business details and logo. They are remembered on this device.',
        'Add the client, the items, tax and any discount.',
        'Press Download PDF and send it.'], [
        ['Invoice, receipt or quote?', 'A quote is the price before the work starts, an invoice asks for payment, and a receipt confirms you were paid. Send them in that order for the same job.'],
        ['What to include', 'Your name and contact details, the client\'s name, a unique number, the date, the due date, what you sold, any tax, and how to pay. Rules differ between countries, so check what your tax office requires.'],
        ['Numbering', 'The invoice number goes up by itself, which keeps your records in order. Your details and the next number are saved only in this browser, so keep your PDFs somewhere safe.']]],
    'heic-to-jpg' => ['HEIC to JPG Converter Free, No Upload', 'How to convert HEIC photos to JPG', [
        'Choose your .heic or .heif photos.',
        'Pick JPG, or PNG if you want no quality loss.',
        'Set the JPG quality. 90% is a good balance.',
        'Save the photos one by one or all together.'], [
        ['Why iPhone photos are HEIC', 'HEIC keeps good quality in a smaller file, but many websites, online forms and Windows PCs do not accept it. JPG opens almost everywhere.'],
        ['JPG or PNG?', 'Choose JPG for ordinary photos. PNG files are much larger and only worth it if you plan to edit the picture further.'],
        ['Take JPG photos from now on', 'On an iPhone, open Settings, Camera, Formats and choose Most Compatible. New photos are then saved as JPG.'],
        ['Location is removed', 'The converted photo does not contain the place where it was taken.']]],
    'ocr' => ['Image to Text (OCR) Free in 12 Languages', 'How to copy text from an image', [
        'Choose a photo, a screenshot or a scanned PDF, or take a photo on your phone.',
        'Choose the language of the text.',
        'Wait for it to be read. The first time, a small language file is downloaded.',
        'Check the text, then copy it or save it as a .txt file.'], [
        ['How to get accurate text', 'Use a sharp, straight photo in good light, and crop away anything that is not text. Printed text works well. Handwriting usually does not.'],
        ['Always check numbers', 'OCR can confuse 0 and O, or 1 and l. Compare prices, dates and account numbers with the original.'],
        ['Mixed languages', 'There are settings for English with Spanish and English with French. For other documents, pick the main language.'],
        ['Need an editable document?', 'For a scanned PDF, <a href="/pdf-to-word">PDF to Word</a> can read the text and save it as a Word file.']]],
    'qr-code' => ['Free QR Code Generator: Codes That Never Expire', 'How to make a QR code', [
        'Choose what it should do: open a link, join Wi-Fi, save a contact, show text, write an email, or call and message a number.',
        'Fill in the details.',
        'Set the colours, and add a logo or caption if you like.',
        'Download a PNG for screens or an SVG for print, then test it with your phone.'], [
        ['Why these codes do not expire', 'The link or text is stored in the code itself. Many free generators send people through their own link instead, and can switch it off later.'],
        ['The one thing you cannot do', 'Because nothing sits in between, you cannot change the link after printing or count scans. If your address may change, point the code at a page on your own website that you can edit.'],
        ['Printing tips', 'Keep the code dark on a light background with empty space around it. Use the highest damage tolerance if you add a logo. Print one and scan it from the distance people will stand at.']]],
    'magnifier' => ['Online Magnifying Glass Free: Zoom and Read Aloud', 'How to use your phone as a magnifying glass', [
        'Press Start the camera, or use a photo.',
        'Point it at the small print and zoom in.',
        'Change the contrast, switch on the light or freeze the picture.',
        'Press Large print to turn the words into big text, and Read aloud to hear them.'], [
        ['Useful for', 'Medicine labels, menus, bills, serial numbers and the back of a form.'],
        ['Easier than holding still', 'Press Freeze and put the phone down. The picture stays on the screen, and you can zoom in without your hand shaking.'],
        ['Good to know', 'Large print reads English by default; use <a href="/ocr">Image to text</a> for other languages. This is a reading aid, not a medical device. For doses, always check the label or ask a pharmacist.']]],
    'files' => ['Merge PDF, Photos to PDF and ID Photos, No Upload', 'Which file tool do you need?', [
        'Merge PDFs: combine several PDFs into one, in your order.',
        'Photos to PDF: one photo per page.',
        'Shrink a photo: get it under a limit such as 200 KB.',
        'ID photo maker: crop a photo to an official size.'], [
        ['Four quick tools on one page', 'This page suits an application where you need to join documents, shrink a photo and crop an ID picture in one go.'],
        ['When to use the full versions', 'The separate tools do more: <a href="/organize-pdf">Organize PDF pages</a> can reorder and delete pages, <a href="/compress-image">Compress image</a> handles many photos, and the <a href="/passport-photo">Passport photo maker</a> finds your face and can whiten the background.'],
        ['Without internet', 'Once the page has loaded, you can switch off your connection and it still works. That is also a simple way to see that nothing is uploaded.']]],
    'remove-background' => ['Remove Background From a Photo Free, No Upload', 'How to remove the background from a photo', [
        'Choose a photo. People are cut out automatically.',
        'For a product, pet or car, choose "Any object" and tap it.',
        'Pick a transparent, white or coloured background.',
        'Adjust the edge softness and save the image.'], [
        ['Which background?', 'Transparent suits logos, slides and designs. White suits online shops and documents. A solid colour works for profile pictures.'],
        ['For cleaner edges', 'Use a photo where the subject stands out from what is behind it. Loose hair, fur and glass are the hardest parts; a softer edge or a second tap often helps.'],
        ['The first time takes longer', 'The cut-out engine is downloaded once: about 0.3 MB for people and 6 MB for tapping objects. After that it works offline.'],
        ['Making an ID picture?', 'Use the <a href="/passport-photo">Passport photo maker</a>, which also sets the official size.']]],
    'passport-photo' => ['Passport Photo Maker Free: Official Sizes at Home', 'How to make a passport photo at home', [
        'Stand in front of a plain, light wall in even light and have someone take the photo.',
        'Choose the country or size, then choose your photo.',
        'Check that your head fits between the dashed lines and adjust it if needed.',
        'Save the single photo for online forms, or the 4×6 sheet to print.'], [
        ['Sizes included', 'United States and India 2 × 2 in (51 × 51 mm); UK, EU, Schengen and Australia 35 × 45 mm; Canada 50 × 70 mm; China visa 33 × 48 mm; Bangladesh 45 × 55 mm. Rules change, so check the official guidance before you submit.'],
        ['Common reasons photos are refused', 'Shadows on the face or wall, glare on glasses, a tilted head, hair over the eyes, or a photo that is too old.'],
        ['Edited photos', 'Some authorities do not accept a changed background. If yours does not, take the photo in front of a white wall and leave the "white background" option off.'],
        ['Printing', 'Print the 4×6 sheet at any photo shop as a normal 4×6 inch (10 × 15 cm) photo without scaling, then cut the pictures out.']]],
    'image-converter' => ['Convert WebP, PNG, AVIF or SVG to JPG Free', 'How to convert an image', [
        'Choose one image or several: JPG, PNG, WebP, AVIF, GIF, BMP, SVG or ICO.',
        'Pick JPG, PNG or WebP.',
        'Set the quality and, if you like, the longest side.',
        'Save the images one by one or all together.'], [
        ['Which format should I choose?', 'JPG opens almost everywhere and suits photos. PNG keeps transparency and sharp edges, so it suits logos and screenshots. WebP is usually the smallest for websites.'],
        ['Why your WebP will not open', 'Images saved from websites are often WebP, which some older programs and forms reject. Converting them to JPG fixes that.'],
        ['Transparent areas', 'JPG cannot be transparent. Choose whether those areas become white or black, or save as PNG to keep them.'],
        ['iPhone photos', 'For .heic files, use <a href="/heic-to-jpg">HEIC to JPG</a>.']]],
    'subscriptions' => ['Find Forgotten Subscriptions in a Bank Statement', 'How to find your subscriptions', [
        'In your online banking, download a statement as a CSV file, or copy the list of transactions.',
        'Choose the file or paste the text here.',
        'Press Find subscriptions.',
        'Go through the list and cancel what you no longer use with the company itself.'], [
        ['How it finds them', 'It groups charges with the same name and looks for a steady rhythm of about 7, 30, 90 or 365 days with similar amounts.'],
        ['How much history to use', 'You need at least two months for monthly charges. For yearly ones, use a statement that covers more than a year.'],
        ['What it can miss', 'Charges that change a lot, or that appear under a different name each time, may not be found. Regular bills such as rent may be listed too.'],
        ['Your statement stays with you', 'It is read in your browser and never uploaded, so no bank login is needed. Delete the CSV file when you are finished.']]],
    ];
    return $g[$slug] ?? null;
}
