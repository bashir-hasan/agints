<?php
// Data tools: CSV, JSON and lists. slug => [name, one-line promise, kind, config].
$o = fn(string $k, string $label, string $type = 'check', $def = false, array $opts = [], array $x = []) => ['k' => $k, 'label' => $label, 'type' => $type, 'def' => $def, 'opts' => $opts] + $x;
$delim = $o('delim', 'Separator', 'select', 'auto', ['auto' => 'Detect', ',' => 'Comma ,', ';' => 'Semicolon ;', 't' => 'Tab', '|' => 'Pipe |']);
$head = $o('head', 'First row is the header', 'check', true);
return [
    'csv-to-json' => ['CSV to JSON', 'Turn a spreadsheet export into JSON objects or arrays.', 'data', ['fn' => 'csvjson', 'ext' => 'json', 'opts' => [$delim, $head, $o('nums', 'Turn numbers into numbers', 'check', true)]]],
    'json-to-csv' => ['JSON to CSV', 'Turn a JSON list of objects into a CSV you can open in Excel or Sheets.', 'data', ['fn' => 'jsoncsv', 'ext' => 'csv', 'opts' => [$o('delim', 'Separator', 'select', ',', [',' => 'Comma ,', ';' => 'Semicolon ;', 't' => 'Tab'])]]],
    'csv-viewer' => ['CSV viewer', 'Open a CSV as a readable table, right in the browser.', 'data', ['fn' => 'csvview', 'out' => 'table', 'opts' => [$delim, $head]]],
    'csv-to-markdown' => ['CSV to Markdown table', 'Turn CSV or pasted spreadsheet cells into a Markdown table.', 'data', ['fn' => 'csvmd', 'ext' => 'md', 'opts' => [$delim]]],
    'markdown-table-to-csv' => ['Markdown table to CSV', 'Turn a Markdown table back into CSV.', 'data', ['fn' => 'mdcsv', 'ext' => 'csv']],
    'csv-to-html' => ['CSV to HTML table', 'Turn CSV into clean HTML table code.', 'data', ['fn' => 'csvhtml', 'ext' => 'html', 'opts' => [$delim, $head]]],
    'csv-to-sql' => ['CSV to SQL', 'Make INSERT statements from CSV rows, with a table name you choose.', 'data', ['fn' => 'csvsql', 'ext' => 'sql', 'opts' => [$delim, $o('table', 'Table name', 'text', 'my_table'), $o('create', 'Add CREATE TABLE', 'check', true)]]],
    'csv-delimiter-converter' => ['Change CSV separator', 'Switch a CSV between commas, semicolons, tabs and pipes, for Excel in any country.', 'data', ['fn' => 'csvdelim', 'ext' => 'csv', 'opts' => [$delim, $o('to', 'Change to', 'select', ';', [',' => 'Comma ,', ';' => 'Semicolon ;', 't' => 'Tab', '|' => 'Pipe |'])]]],
    'csv-column-extractor' => ['Pick CSV columns', 'Keep only the columns you need, in the order you want.', 'data', ['fn' => 'csvcols', 'ext' => 'csv', 'opts' => [$delim, $o('cols', 'Columns (names or numbers, comma separated)', 'text', '1,3')]]],
    'csv-sort' => ['Sort CSV', 'Sort CSV rows by any column, as text or numbers.', 'data', ['fn' => 'csvsort', 'ext' => 'csv', 'opts' => [$delim, $head, $o('col', 'Column (name or number)', 'text', '1'), $o('dir', 'Order', 'select', 'asc', ['asc' => 'A to Z, small to big', 'desc' => 'Z to A, big to small'])]]],
    'csv-remove-duplicates' => ['Remove duplicate CSV rows', 'Delete repeated rows from a CSV, or rows that repeat one column.', 'data', ['fn' => 'csvdedupe', 'ext' => 'csv', 'opts' => [$delim, $head, $o('col', 'Only compare this column (optional)', 'text', '')]]],
    'csv-transpose' => ['Transpose CSV', 'Swap rows and columns.', 'data', ['fn' => 'csvtranspose', 'ext' => 'csv', 'opts' => [$delim]]],
    'csv-summary' => ['CSV summary', 'Rows, columns and, for each column, empty cells, unique values and number ranges.', 'data', ['fn' => 'csvsummary', 'out' => 'table', 'opts' => [$delim, $head]]],
    'json-flatten' => ['Flatten JSON', 'Turn nested JSON into flat dot.notation keys, or back.', 'data', ['fn' => 'flatten', 'ext' => 'json', 'opts' => [$o('dir', 'Do', 'select', 'flat', ['flat' => 'Flatten', 'unflat' => 'Unflatten'])]]],
    'list-to-csv' => ['List to comma-separated', 'Join a list into one line with commas, quotes or any separator.', 'data', ['fn' => 'join', 'opts' => [$o('sep', 'Separator', 'text', ', '), $o('q', 'Wrap each item in', 'select', '', ['' => 'Nothing', '"' => 'Double quotes', "'" => 'Single quotes']), $o('skip', 'Skip empty lines', 'check', true)]]],
    'csv-to-list' => ['Split into a list', 'Split comma-separated text into one item per line.', 'data', ['fn' => 'split', 'opts' => [$o('sep', 'Split at', 'text', ','), $o('trim', 'Trim spaces', 'check', true), $o('unq', 'Remove quotes', 'check', true)]]],
    'compare-lists' => ['Compare two lists', 'See what is only in list A, only in list B, and in both.', 'data', ['fn' => 'compare', 'out' => 'table', 'two' => ['List A', 'List B'], 'opts' => [$o('ci', 'Ignore capital letters', 'check', true)]]],
];
