import re


def _clean_whitespace(text: str) -> str:
    lines = [line.strip() for line in text.splitlines()]
    compact = '\n'.join(line for line in lines if line)
    if '\n' not in compact:
        return ' '.join(compact.split())
    return compact


def format_creative(text: str, options: dict | None = None) -> str:
    options = options or {}
    result = text

    if options.get('smart_quotes', True):
        result = result.replace('"', '\u201c').replace('"', '\u201d')
        result = result.replace("'", '\u2018').replace("'", '\u2019')

    if options.get('dash_standardize', True):
        result = re.sub(r'(?<!\w)--(?!\w)', '\u2014', result)
        result = re.sub(r'(?<!\w)-(?!\w)', '\u2013', result)

    result = _clean_whitespace(result)

    case_mode = options.get('case', 'none')
    if case_mode == 'title':
        result = ' '.join(word.capitalize() for word in result.split())
    elif case_mode == 'sentence':
        sentences = re.split(r'(?<=[.!?])\s+', result)
        result = ' '.join(s[:1].upper() + s[1:] if s else s for s in sentences)
    elif case_mode == 'alternating':
        chars = []
        upper = False
        for ch in result:
            if ch.isalpha():
                chars.append(ch.upper() if upper else ch.lower())
                upper = not upper
            else:
                chars.append(ch)
        result = ''.join(chars)

    return result


def format_dev(text: str, options: dict | None = None) -> str:
    options = options or {}
    result = text

    if options.get('straight_quotes', True):
        result = result.replace('\u201c', '"').replace('\u201d', '"')
        result = result.replace('\u2018', "'").replace('\u2019', "'")
        result = result.replace('\u00ab', '"').replace('\u00bb', '"')

    case_mode = options.get('case', 'snake_case')
    words = re.findall(r'[A-Za-z0-9]+', result)
    if not words and result.strip():
        words = result.strip().split()

    if case_mode == 'camel_case' and words:
        result = words[0].lower() + ''.join(w.capitalize() for w in words[1:])
    elif case_mode == 'snake_case' and words:
        result = '_'.join(w.lower() for w in words)
    elif case_mode == 'pascal_case' and words:
        result = ''.join(w.capitalize() for w in words)
    elif case_mode == 'screaming_snake' and words:
        result = '_'.join(w.upper() for w in words)
    elif case_mode == 'kebab_case' and words:
        result = '-'.join(w.lower() for w in words)

    escape = options.get('escape', 'none')
    if escape == 'json':
        result = result.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n')
    elif escape == 'html':
        result = result.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

    layout = options.get('layout', 'none')
    if layout == 'minify':
        result = re.sub(r'\s+', ' ', result).strip()
    elif layout == 'prettify':
        result = _clean_whitespace(result)

    return result


def format_academic(text: str, options: dict | None = None) -> str:
    options = options or {}
    result = text

    if options.get('merge_broken_lines', True):
        lines = result.splitlines()
        merged = []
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
        seen = set()
        unique = []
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
    bullet = options.get('bullet', '')
    if bullet == 'dash':
        lines = [f'- {line}' for line in lines]
    elif bullet == 'star':
        lines = [f'* {line}' for line in lines]
    elif bullet == 'numbered':
        lines = [f'{i + 1}. {line}' for i, line in enumerate(lines)]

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
