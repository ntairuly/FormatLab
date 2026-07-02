import re


def _clean_whitespace_preserving_paragraphs(text: str) -> str:
    lines = text.splitlines()
    cleaned: list[str] = []
    for line in lines:
        if not line.strip():
            cleaned.append('')
            continue
        line = re.sub(r'[ \t]+', ' ', line.strip())
        line = re.sub(r'\s+([,.;:!?%])', r'\1', line)
        line = re.sub(r'\s+([»"\u201d])', r'\1', line)
        cleaned.append(line)
    return '\n'.join(cleaned)


def _uses_guillemets(text: str) -> bool:
    cyrillic = len(re.findall(r'[а-яА-ЯёЁ]', text))
    latin = len(re.findall(r'[a-zA-Z]', text))
    return cyrillic >= latin and cyrillic > 0


EM_DASH = '\u2014'
EN_DASH = '\u2013'
LSQUO = '\u2018'
RSQUO = '\u2019'
LDQUO = '\u201c'
RDQUO = '\u201d'


def _apply_smart_quotes(text: str) -> str:
    if _uses_guillemets(text):
        text = re.sub(r'"([^"]+)"', r'«\1»', text)
        text = re.sub(r'\u201c([^\u201d]+)\u201d', r'«\1»', text)
        text = re.sub(r"'([^']+)'", lambda m: LSQUO + m.group(1) + RSQUO, text)
    else:
        result: list[str] = []
        open_double = True
        for ch in text:
            if ch == '"':
                result.append(LDQUO if open_double else RDQUO)
                open_double = not open_double
            else:
                result.append(ch)
        text = ''.join(result)
    return text


def _standardize_dashes(text: str) -> str:
    text = re.sub(r'^(\s*)-\s', lambda m: m.group(1) + EM_DASH + ' ', text, flags=re.MULTILINE)
    text = re.sub(r'^(\s*)' + EN_DASH + r'\s', lambda m: m.group(1) + EM_DASH + ' ', text, flags=re.MULTILINE)
    text = re.sub(r'(?<![-\w])\s+-\s+(?![-\w])', ' ' + EM_DASH + ' ', text)
    text = re.sub(r'\s+' + EN_DASH + r'\s+', ' ' + EM_DASH + ' ', text)
    text = re.sub(r'(?<!\w)--(?!\w)', EM_DASH, text)
    return text


def _sentence_case(text: str) -> str:
    if not text:
        return text

    def upper_first(match: re.Match[str]) -> str:
        return match.group(1) + match.group(2).upper()

    if text[0].isalpha() and text[0].islower():
        text = text[0].upper() + text[1:]

    text = re.sub(r'([.!?…]\s+)([а-яa-z])', upper_first, text)
    return text


def format_creative(text: str, options: dict | None = None) -> str:
    options = options or {}
    result = text

    if options.get('clean_whitespace', True):
        result = _clean_whitespace_preserving_paragraphs(result)

    if options.get('smart_quotes', True):
        result = _apply_smart_quotes(result)

    if options.get('dash_standardize', True):
        result = _standardize_dashes(result)

    case_mode = options.get('case', 'none')
    if case_mode == 'title':
        lines = []
        for line in result.splitlines():
            lines.append(' '.join(word.capitalize() for word in line.split()) if line.strip() else '')
        result = '\n'.join(lines)
    elif case_mode == 'sentence':
        lines = [_sentence_case(line) if line.strip() else '' for line in result.splitlines()]
        result = '\n'.join(lines)
    elif case_mode == 'alternating':
        chars: list[str] = []
        upper = False
        for ch in result:
            if ch.isalpha():
                chars.append(ch.upper() if upper else ch.lower())
                upper = not upper
            else:
                chars.append(ch)
        result = ''.join(chars)

    return result


def _normalize_indent(lines: list[str], indent_width: int) -> list[str]:
    indent_char = ' ' * indent_width
    output: list[str] = []
    level = 0
    for raw in lines:
        stripped = raw.strip()
        if not stripped:
            output.append('')
            continue
        if stripped.startswith(('}', ']', ')')):
            level = max(0, level - 1)
        output.append(indent_char * level + stripped)
        if stripped.endswith(('{', ':', '[')) and not stripped.startswith(('}', ']')):
            level += 1
        if stripped in ('}', ']', ')'):
            level = max(0, level - 1)
    return output


def _wrap_lines(lines: list[str], column_limit: int) -> list[str]:
    wrapped: list[str] = []
    for line in lines:
        if not line or len(line) <= column_limit:
            wrapped.append(line)
            continue
        words = line.split(' ')
        current = ''
        for word in words:
            candidate = f'{current} {word}'.strip()
            if len(candidate) <= column_limit:
                current = candidate
            else:
                if current:
                    wrapped.append(current)
                current = word
        if current:
            wrapped.append(current)
    return wrapped


def _format_python(lines: list[str], style: str, indent_width: int, column_limit: int) -> str:
    if style == 'google':
        indent_width = 4
    elif style == 'black':
        indent_width = 4
    else:
        indent_width = 4 if indent_width < 2 else indent_width

    cleaned = [line.rstrip() for line in lines]
    indented = _normalize_indent(cleaned, indent_width)
    wrapped = _wrap_lines(indented, column_limit)
    return '\n'.join(wrapped).rstrip()
    if style in ('google', 'standard', 'mozilla'):
        indent_width = 2 if style != 'llvm' else 4
    elif style == 'llvm':
        indent_width = 4
    elif style == 'oracle':
        indent_width = 4

    cleaned = []
    for line in lines:
        line = line.rstrip()
        line = line.replace('\t', ' ' * indent_width)
        if style == 'google' and language in ('java', 'cpp', 'javascript'):
            line = re.sub(r'\{\s*$', ' {', line)
        cleaned.append(line)

    indented = _normalize_indent(cleaned, indent_width)
    wrapped = _wrap_lines(indented, column_limit)
    return '\n'.join(wrapped).rstrip()


def _format_html(lines: list[str], style: str, indent_width: int, column_limit: int) -> str:
    indent_width = 2
    cleaned = [line.rstrip() for line in lines if line.strip() or lines]
    indented = _normalize_indent(cleaned, indent_width)
    return '\n'.join(indented).rstrip()


def _format_css(lines: list[str], style: str, indent_width: int, column_limit: int) -> str:
    indent_width = 2
    cleaned = [line.rstrip() for line in lines]
    indented = _normalize_indent(cleaned, indent_width)
    return '\n'.join(indented).rstrip()


def format_dev(text: str, options: dict | None = None) -> str:
    options = options or {}
    language = options.get('language', 'python')
    style = options.get('coding_style', 'pep8')
    indent_width = int(options.get('indent_width', 4) or 4)
    column_limit = int(options.get('column_limit', 80) or 80)

    lines = text.splitlines()
    if not lines:
        return text

    if language == 'python':
        return _format_python(lines, style, indent_width, column_limit)
    if language in ('cpp', 'java', 'javascript'):
        return _format_c_like(lines, language, style, indent_width, column_limit)
    if language == 'html':
        return _format_html(lines, style, indent_width, column_limit)
    if language == 'css':
        return _format_css(lines, style, indent_width, column_limit)
    return text


def format_academic(text: str, options: dict | None = None) -> str:
    options = options or {}
    result = text

    if options.get('merge_broken_lines', True):
        lines = result.splitlines()
        merged: list[str] = []
        buffer = ''
        for line in lines:
            stripped = line.strip()
            if not stripped:
                if buffer:
                    merged.append(buffer)
                    buffer = ''
                merged.append('')
                continue
            if buffer and stripped[0].islower() and not buffer.endswith(('.', '!', '?', ':')):
                buffer = buffer.rstrip('- ') + ' ' + stripped
            else:
                if buffer:
                    merged.append(buffer)
                buffer = stripped
        if buffer:
            merged.append(buffer)
        result = '\n'.join(merged)

    lines = [line.strip() for line in result.splitlines() if line.strip()]

    if options.get('deduplicate', True):
        seen: set[str] = set()
        unique: list[str] = []
        for line in lines:
            key = line.lower()
            if key not in seen:
                seen.add(key)
                unique.append(line)
        lines = unique

    sort_mode = options.get('sort', 'none')
    if sort_mode == 'alpha_asc':
        lines.sort(key=str.lower)
    elif sort_mode == 'alpha_desc':
        lines.sort(key=str.lower, reverse=True)
    elif sort_mode == 'length_asc':
        lines.sort(key=len)
    elif sort_mode == 'length_desc':
        lines.sort(key=len, reverse=True)

    prefix = options.get('prefix', '')
    suffix = options.get('suffix', '')
    bullet = options.get('bullet', 'none')
    if bullet == 'dash':
        lines = [f'- {line}' for line in lines]
    elif bullet == 'star':
        lines = [f'* {line}' for line in lines]
    elif bullet == 'numbered':
        lines = [f'{i + 1}. {line}' for line in enumerate(lines)]

    if prefix or suffix:
        lines = [f'{prefix}{line}{suffix}' for line in lines]

    result = '\n'.join(lines)
    if options.get('double_spacing', False):
        result = '\n\n'.join(lines)

    return result.strip()


FORMATTERS = {
    'creative': format_creative,
    'dev': format_dev,
    'academic': format_academic,
}


def format_text(text: str, mode: str = 'creative', options: dict | None = None) -> str:
    formatter = FORMATTERS.get(mode, format_creative)
    return formatter(text, options)
