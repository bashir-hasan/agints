<?php
// Calculators and everyday helpers. slug => [name, one-line promise, kind, config]. Everything runs in the browser.
$o = fn(string $k, string $label, string $type = 'number', $def = 0, array $opts = [], array $x = []) => ['k' => $k, 'label' => $label, 'type' => $type, 'def' => $def, 'opts' => $opts] + $x;
$f = fn(string $fn, array $opts, array $more = []) => ['fn' => $fn, 'noinput' => true, 'out' => 'stats', 'opts' => $opts] + $more;
// Units: code => [name, how many base units one of it is]. Temperature and fuel economy are converted in code.
$U = [
    'length' => ['mm' => ['Millimetres', 0.001], 'cm' => ['Centimetres', 0.01], 'm' => ['Metres', 1], 'km' => ['Kilometres', 1000], 'in' => ['Inches', 0.0254], 'ft' => ['Feet', 0.3048], 'yd' => ['Yards', 0.9144], 'mi' => ['Miles', 1609.344], 'nmi' => ['Nautical miles', 1852]],
    'weight' => ['mg' => ['Milligrams', 0.000001], 'g' => ['Grams', 0.001], 'kg' => ['Kilograms', 1], 't' => ['Tonnes', 1000], 'oz' => ['Ounces', 0.028349523125], 'lb' => ['Pounds', 0.45359237], 'st' => ['Stones', 6.35029318], 'tola' => ['Tola', 0.0116638038], 'ust' => ['US tons', 907.18474]],
    'temp' => ['c' => ['Celsius', 1], 'f' => ['Fahrenheit', 1], 'k' => ['Kelvin', 1]],
    'area' => ['mm2' => ['Square millimetres', 0.000001], 'cm2' => ['Square centimetres', 0.0001], 'm2' => ['Square metres', 1], 'ha' => ['Hectares', 10000], 'km2' => ['Square kilometres', 1000000], 'in2' => ['Square inches', 0.00064516], 'ft2' => ['Square feet', 0.09290304], 'yd2' => ['Square yards', 0.83612736], 'acre' => ['Acres', 4046.8564224], 'mi2' => ['Square miles', 2589988.110336], 'katha' => ['Katha (Bangladesh)', 66.89], 'bigha' => ['Bigha (Bangladesh)', 1337.8]],
    'volume' => ['ml' => ['Millilitres', 0.001], 'l' => ['Litres', 1], 'm3' => ['Cubic metres', 1000], 'tsp' => ['Teaspoons (US)', 0.00492892159375], 'tbsp' => ['Tablespoons (US)', 0.01478676478125], 'floz' => ['Fluid ounces (US)', 0.0295735295625], 'cup' => ['Cups (US)', 0.2365882365], 'pt' => ['Pints (US)', 0.473176473], 'gal' => ['Gallons (US)', 3.785411784], 'ukgal' => ['Gallons (UK)', 4.54609], 'ft3' => ['Cubic feet', 28.316846592]],
    'speed' => ['ms' => ['Metres per second', 1], 'kmh' => ['Kilometres per hour', 0.27777777777778], 'mph' => ['Miles per hour', 0.44704], 'kn' => ['Knots', 0.51444444444444], 'fts' => ['Feet per second', 0.3048]],
    'data' => ['b' => ['Bytes', 1], 'kb' => ['Kilobytes (1000)', 1e3], 'mb' => ['Megabytes (1000)', 1e6], 'gb' => ['Gigabytes (1000)', 1e9], 'tb' => ['Terabytes (1000)', 1e12], 'kib' => ['Kibibytes (1024)', 1024], 'mib' => ['Mebibytes (1024²)', 1048576], 'gib' => ['Gibibytes (1024³)', 1073741824], 'tib' => ['Tebibytes (1024⁴)', 1099511627776], 'bit' => ['Bits', 0.125]],
    'time' => ['ms' => ['Milliseconds', 0.001], 's' => ['Seconds', 1], 'min' => ['Minutes', 60], 'h' => ['Hours', 3600], 'd' => ['Days', 86400], 'w' => ['Weeks', 604800], 'mo' => ['Months (average)', 2629746], 'y' => ['Years (365.25 days)', 31557600]],
    'pressure' => ['pa' => ['Pascals', 1], 'kpa' => ['Kilopascals', 1000], 'bar' => ['Bar', 100000], 'psi' => ['PSI', 6894.757293168], 'atm' => ['Atmospheres', 101325], 'mmhg' => ['Millimetres of mercury', 133.322387415]],
    'energy' => ['j' => ['Joules', 1], 'kj' => ['Kilojoules', 1000], 'cal' => ['Calories (small)', 4.184], 'kcal' => ['Kilocalories', 4184], 'wh' => ['Watt-hours', 3600], 'kwh' => ['Kilowatt-hours', 3600000], 'btu' => ['BTU', 1055.05585262]],
    'cooking' => ['ml' => ['Millilitres', 1], 'tsp' => ['Teaspoons', 4.92892159375], 'tbsp' => ['Tablespoons', 14.78676478125], 'floz' => ['Fluid ounces (US)', 29.5735295625], 'cup' => ['Cups (US)', 236.5882365], 'mcup' => ['Metric cups (250 ml)', 250], 'pt' => ['Pints (US)', 473.176473], 'l' => ['Litres', 1000]],
    'angle' => ['deg' => ['Degrees', 1], 'rad' => ['Radians', 57.29577951308232], 'grad' => ['Gradians', 0.9], 'turn' => ['Turns', 360], 'arcmin' => ['Minutes of arc', 0.016666666666667], 'arcsec' => ['Seconds of arc', 0.000277777777778]],
    'fuel' => ['l100' => ['Litres per 100 km', 1], 'kml' => ['Kilometres per litre', 1], 'mpg' => ['Miles per US gallon', 1], 'mpguk' => ['Miles per UK gallon', 1]],
];
$unit = fn(string $group, string $from, $def = 1) => $f('unit', [$o('v', 'Value', 'number', $def), $o('from', 'From', 'select', $from, array_map(fn($u) => $u[0], $U[$group]))], ['fixed' => ['group' => $group, 'units' => array_map(fn($u) => [$u[0], $u[1]], $U[$group])]]);
$money = ['dl' => false];
return [
    // Percentages and shopping
    'percentage-calculator' => ['Percentage calculator', 'Work out X% of a number, what percent one number is of another, or a percentage change.', 'calc', $f('percent', [$o('mode', 'Question', 'select', 'of', ['of' => 'What is X% of Y?', 'is' => 'X is what % of Y?', 'change' => 'Percentage change from X to Y']), $o('x', 'X', 'number', 15), $o('y', 'Y', 'number', 200)])],
    'percentage-change-calculator' => ['Percentage change calculator', 'See how much a price, salary or score went up or down, in percent.', 'calc', $f('percent', [$o('x', 'Old value', 'number', 80), $o('y', 'New value', 'number', 100)], ['fixed' => ['mode' => 'change']])],
    'discount-calculator' => ['Discount calculator', 'Find the sale price and how much you save.', 'calc', $f('discount', [$o('price', 'Original price', 'number', 50), $o('off', 'Discount (%)', 'number', 20), $o('extra', 'Extra discount (%)', 'number', 0)])],
    'tip-calculator' => ['Tip calculator', 'Work out the tip and what each person pays.', 'calc', $f('tip', [$o('bill', 'Bill', 'number', 60), $o('pct', 'Tip (%)', 'number', 15), $o('people', 'People', 'number', 2)])],
    'bill-splitter' => ['Split the bill', 'Share a bill fairly between friends, tip included.', 'calc', $f('tip', [$o('bill', 'Total bill', 'number', 120), $o('people', 'People', 'number', 4), $o('pct', 'Tip (%)', 'number', 0)])],
    'vat-calculator' => ['VAT and sales tax calculator', 'Add tax to a price or take it out of a total, at any rate.', 'calc', $f('tax', [$o('amount', 'Amount', 'number', 100), $o('rate', 'Tax rate (%)', 'number', 15), $o('mode', 'The amount is', 'select', 'net', ['net' => 'Before tax (add tax)', 'gross' => 'Including tax (remove tax)'])])],
    'salary-converter' => ['Salary converter', 'Turn an hourly, monthly or yearly pay into every other period.', 'calc', $f('salary', [$o('amount', 'Pay', 'number', 3000), $o('per', 'Per', 'select', 'month', ['hour' => 'Hour', 'day' => 'Day', 'week' => 'Week', 'month' => 'Month', 'year' => 'Year']), $o('hours', 'Hours a week', 'number', 40), $o('days', 'Days a week', 'number', 5)])],
    'grade-calculator' => ['Grade percentage calculator', 'Turn a test score into a percentage and a letter grade.', 'calc', $f('grade', [$o('score', 'Points scored', 'number', 42), $o('total', 'Points possible', 'number', 50)])],
    'gpa-calculator' => ['GPA calculator', 'Work out a grade point average on the 4.0 scale from your grades and credits.', 'calc', $f('gpa', [$o('list', 'One course per line: grade and credits', 'area', "A 3\nB+ 4\nA- 3\nC 2", ['ph' => 'A 3'])])],

    // Money
    'loan-calculator' => ['Loan and EMI calculator', 'Monthly payment, total interest and total cost of a loan or mortgage.', 'calc', $f('loan', [$o('amount', 'Loan amount', 'number', 10000), $o('rate', 'Interest rate (% a year)', 'number', 9), $o('years', 'Years', 'number', 3)])],
    'compound-interest-calculator' => ['Compound interest calculator', 'See how savings grow with interest on interest and monthly additions.', 'calc', $f('compound', [$o('p', 'Starting amount', 'number', 1000), $o('rate', 'Interest rate (% a year)', 'number', 7), $o('years', 'Years', 'number', 10), $o('n', 'Interest added', 'select', '12', ['1' => 'Yearly', '4' => 'Quarterly', '12' => 'Monthly', '365' => 'Daily']), $o('add', 'Added each month', 'number', 100)])],
    'simple-interest-calculator' => ['Simple interest calculator', 'Interest on an amount at a fixed yearly rate, without compounding.', 'calc', $f('simple', [$o('p', 'Amount', 'number', 5000), $o('rate', 'Interest rate (% a year)', 'number', 6), $o('years', 'Years', 'number', 2)])],
    'savings-goal-calculator' => ['Savings goal calculator', 'How much to put aside each month to reach a goal by a date.', 'calc', $f('goal', [$o('goal', 'Goal', 'number', 5000), $o('have', 'Already saved', 'number', 500), $o('months', 'Months', 'number', 12), $o('rate', 'Interest rate (% a year)', 'number', 0)])],
    'fuel-cost-calculator' => ['Fuel cost calculator', 'What a trip costs in fuel, in litres or gallons.', 'calc', $f('fuel', [$o('dist', 'Distance', 'number', 250), $o('du', 'Distance in', 'select', 'km', ['km' => 'Kilometres', 'mi' => 'Miles']), $o('eff', 'Fuel use', 'number', 7), $o('eu', 'Fuel use in', 'select', 'l100', ['l100' => 'Litres per 100 km', 'mpg' => 'Miles per US gallon', 'mpguk' => 'Miles per UK gallon', 'kml' => 'Kilometres per litre']), $o('price', 'Price per litre or gallon', 'number', 1.5)])],

    // Dates and time
    'age-calculator' => ['Age calculator', 'Exact age in years, months and days, and the days to the next birthday.', 'calc', $f('age', [$o('birth', 'Date of birth', 'date', '2000-01-01'), $o('on', 'Age on', 'date', 'today', [], ['nosave' => true])])],
    'date-difference-calculator' => ['Days between dates', 'Count the days, weeks and months between two dates.', 'calc', $f('datediff', [$o('a', 'Start date', 'date', 'today', [], ['nosave' => true]), $o('b', 'End date', 'date', '2027-01-01'), $o('incl', 'Count the end day too', 'check', false)])],
    'date-calculator' => ['Add or subtract days from a date', 'Find the date a number of days, weeks, months or years before or after another.', 'calc', $f('dateadd', [$o('d', 'Start date', 'date', 'today', [], ['nosave' => true]), $o('op', 'Do', 'select', '+', ['+' => 'Add', '-' => 'Subtract']), $o('n', 'How many', 'number', 30), $o('unit', 'Of', 'select', 'd', ['d' => 'Days', 'w' => 'Weeks', 'm' => 'Months', 'y' => 'Years'])])],
    'working-days-calculator' => ['Working days calculator', 'Count business days between two dates, skipping weekends and your holidays.', 'calc', $f('workdays', [$o('a', 'Start date', 'date', 'today', [], ['nosave' => true]), $o('b', 'End date', 'date', '2027-01-31'), $o('wk', 'Weekend', 'select', '06', ['06' => 'Saturday and Sunday', '56' => 'Friday and Saturday', '5' => 'Friday only', '0' => 'Sunday only']), $o('hol', 'Holidays to skip (one date per line, YYYY-MM-DD)', 'area', '', ['ph' => '2026-12-25'])])],
    'days-until' => ['Countdown: days until a date', 'How many days, weeks and hours are left until a birthday, trip or deadline.', 'calc', $f('until', [$o('d', 'Date', 'date', '2027-01-01')], ['tick' => 60000])],
    'week-number' => ['Week number', 'The ISO week number, day of the year and quarter for any date.', 'calc', $f('week', [$o('d', 'Date', 'date', 'today', [], ['nosave' => true])])],
    'day-of-week' => ['What day of the week was it?', 'Find the weekday for any date in the past or future.', 'calc', $f('weekday', [$o('d', 'Date', 'date', '1990-06-15')])],
    'leap-year-checker' => ['Leap year checker', 'Is a year a leap year, and which are the next ones?', 'calc', $f('leap', [$o('y', 'Year', 'number', 2028)])],
    'time-duration-calculator' => ['Hours between two times', 'Time between a start and an end, overnight shifts included.', 'calc', $f('duration', [$o('a', 'Start', 'time', '09:00'), $o('b', 'End', 'time', '17:30'), $o('brk', 'Break (minutes)', 'number', 30)])],
    'time-calculator' => ['Add up hours and minutes', 'Total a list of times like 1:30 and 2:45, for timesheets and videos.', 'calc', $f('timesum', [$o('list', 'One time per line (h:mm, or minutes)', 'area', "1:30\n2:45\n0:50", ['ph' => '1:30'])])],
    'time-zone-converter' => ['Time zone converter', 'What time it is in another city when it is a given time where you are.', 'calc', $f('tz', [$o('t', 'Date and time', 'datetime', 'now', [], ['nosave' => true]), $o('from', 'From time zone', 'tz', 'here'), $o('to', 'To time zone', 'tz', 'UTC')])],
    'due-date-calculator' => ['Pregnancy due date calculator', 'An estimated due date from the first day of the last period.', 'calc', $f('due', [$o('lmp', 'First day of last period', 'date', 'today', [], ['nosave' => true]), $o('cycle', 'Cycle length (days)', 'number', 28)])],

    // Health
    'bmi-calculator' => ['BMI calculator', 'Body mass index from height and weight, in metric or imperial units.', 'calc', $f('bmi', [$o('sys', 'Units', 'select', 'metric', ['metric' => 'Kilograms and centimetres', 'imperial' => 'Pounds and inches']), $o('w', 'Weight', 'number', 70), $o('h', 'Height', 'number', 175)])],

    // Unit converters
    'length-converter' => ['Length converter', 'Metres, feet, inches, miles, kilometres and more.', 'calc', $unit('length', 'm')],
    'weight-converter' => ['Weight converter', 'Kilograms, pounds, ounces, grams, stones and tonnes.', 'calc', $unit('weight', 'kg')],
    'temperature-converter' => ['Temperature converter', 'Celsius, Fahrenheit and Kelvin.', 'calc', $unit('temp', 'c', 25)],
    'area-converter' => ['Area converter', 'Square metres, square feet, acres, hectares and more.', 'calc', $unit('area', 'm2', 100)],
    'volume-converter' => ['Volume converter', 'Litres, millilitres, gallons, cups and cubic metres.', 'calc', $unit('volume', 'l')],
    'speed-converter' => ['Speed converter', 'km/h, mph, metres per second and knots.', 'calc', $unit('speed', 'kmh', 100)],
    'data-size-converter' => ['File size converter', 'Bytes, KB, MB, GB and TB, in 1000s and 1024s.', 'calc', $unit('data', 'mb', 500)],
    'time-unit-converter' => ['Time unit converter', 'Seconds, minutes, hours, days, weeks and years.', 'calc', $unit('time', 'h', 24)],
    'pressure-converter' => ['Pressure converter', 'bar, psi, kPa and atmospheres, for tyres and gauges.', 'calc', $unit('pressure', 'psi', 32)],
    'energy-converter' => ['Energy converter', 'Calories, kilojoules, kilowatt-hours and more.', 'calc', $unit('energy', 'kcal', 500)],
    'cooking-converter' => ['Cooking measurement converter', 'Cups, tablespoons, teaspoons, millilitres and fluid ounces.', 'calc', $unit('cooking', 'cup')],
    'angle-converter' => ['Angle converter', 'Degrees, radians, gradians and turns.', 'calc', $unit('angle', 'deg', 90)],
    'fuel-economy-converter' => ['Fuel economy converter', 'Litres per 100 km, km per litre and miles per gallon.', 'calc', $unit('fuel', 'l100', 7)],

    // Numbers
    'average-calculator' => ['Average calculator', 'Mean, median, mode, range and more from a list of numbers.', 'calc', $f('average', [$o('list', 'Numbers (separated by spaces, commas or lines)', 'area', '4 8 15 16 23 42', ['ph' => '4 8 15 16'])])],
    'fraction-calculator' => ['Fraction calculator', 'Add, subtract, multiply and divide fractions, with the answer simplified.', 'calc', $f('fraction', [$o('a', 'First fraction', 'text', '1/2'), $o('op', 'Operation', 'select', '+', ['+' => '+', '-' => '−', '*' => '×', '/' => '÷']), $o('b', 'Second fraction', 'text', '1/3')])],
    'ratio-calculator' => ['Ratio calculator', 'Fill in the missing number in A : B = C : D.', 'calc', $f('ratio', [$o('a', 'A', 'number', 3), $o('b', 'B', 'number', 4), $o('c', 'C', 'number', 9)])],
    'aspect-ratio-calculator' => ['Aspect ratio calculator', 'Find the ratio of a size, or the height that keeps the same shape.', 'calc', $f('aspect', [$o('w', 'Width', 'number', 1920), $o('h', 'Height', 'number', 1080), $o('nw', 'New width', 'number', 1280)])],
    'rounding-calculator' => ['Round numbers', 'Round to whole numbers, decimals or significant figures.', 'calc', $f('round', [$o('x', 'Number', 'number', 3.14159), $o('d', 'Decimal places', 'number', 2)])],
    'scientific-notation-converter' => ['Scientific notation converter', 'Write very big or very small numbers as 6.02 × 10²³, and back.', 'calc', $f('sci', [$o('x', 'Number (like 0.00042 or 6.02e23)', 'text', '602000000000000000000000')])],
    'power-calculator' => ['Powers and roots', 'Raise a number to a power, or take a square, cube or any root.', 'calc', $f('power', [$o('x', 'Number', 'number', 2), $o('n', 'Power or root', 'number', 10)])],
    'prime-checker' => ['Prime number checker', 'Is a number prime? See its factors and the nearest primes.', 'calc', $f('prime', [$o('x', 'Number', 'number', 97)])],
    'gcd-lcm-calculator' => ['GCD and LCM calculator', 'Greatest common divisor and least common multiple of a list of numbers.', 'calc', $f('gcd', [$o('list', 'Whole numbers', 'area', '12 18 30', ['ph' => '12 18 30'])])],
    'number-to-words' => ['Number to words', 'Write a number out in English words, for cheques and invoices.', 'calc', $f('words', [$o('x', 'Number', 'text', '1250.75'), $o('sys', 'Number system', 'select', 'intl', ['intl' => 'Thousand, million, billion', 'indian' => 'Thousand, lakh, crore']), $o('cur', 'Write as money', 'check', false)], ['out' => 'text'])],
    'roman-numeral-converter' => ['Roman numerals converter', 'Turn numbers into Roman numerals like MMXXVI, or read them back.', 'calc', ['fn' => 'roman']],
    'morse-code-translator' => ['Morse code translator', 'Turn text into dots and dashes, or Morse back into text.', 'calc', ['fn' => 'morse']],

    // Random
    'random-number-generator' => ['Random number generator', 'Pick random numbers in any range, with or without repeats.', 'calc', $f('rand', [$o('min', 'From', 'number', 1), $o('max', 'To', 'number', 100), $o('n', 'How many', 'number', 1), $o('uniq', 'No repeats', 'check', true)], ['live' => false, 'run' => 'Generate', 'out' => 'text'])],
    'dice-roller' => ['Dice roller', 'Roll one or more dice with any number of sides.', 'calc', $f('dice', [$o('n', 'Dice', 'number', 2), $o('sides', 'Sides', 'number', 6)], ['live' => false, 'run' => 'Roll'])],
    'coin-flip' => ['Coin flip', 'Heads or tails, once or many times.', 'calc', $f('coin', [$o('n', 'Flips', 'number', 1)], ['live' => false, 'run' => 'Flip'])],
    'random-name-picker' => ['Random name picker', 'Pick winners or teams fairly from a list of names.', 'calc', $f('pick', [$o('list', 'Names, one per line', 'area', "Amina\nBen\nChen\nDiego\nElif", ['ph' => 'Amina']), $o('n', 'How many to pick', 'number', 1)], ['live' => false, 'run' => 'Pick', 'out' => 'text'])],
];
