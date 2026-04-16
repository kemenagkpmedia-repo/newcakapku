const SECTION_START_PATTERN = /RENCANA HASIL KERJA PIMPINAN YANG DIINTERVENSI/i;
const SECTION_END_PATTERN = /(?:TAMBAHAN|PERILAKU KERJA|LAMPIRAN SASARAN KINERJA PEGAWAI)/i;
const ITEM_START_PATTERN = /^\d+(?=[A-Za-zÀ-ÿ])/;
const ITEM_STOP_PATTERN = /^(Kuantitas|Kualitas|Waktu)\b/i;
const HEADER_NOISE_PATTERN = /^(HASIL KERJA|NORENCANA HASIL KERJA PIMPINAN YANG DIINTERVENSI|RENCANA HASIL KERJAASPEKINDIKATOR KINERJA|INDIVIDU|TARGET|\(\d\)|UTAMA)$/i;
function cleanWhitespace(value) {
    return value
        .replace(/\u00a0/g, ' ')
        .replace(/[ \t]+/g, ' ')
        .replace(/\s+\)/g, ')')
        .replace(/\(\s+/g, '(')
        .trim();
}
function normalizeForParsing(text) {
    return text
        .replace(/\r/g, '')
        .replace(/\u00a0/g, ' ')
        .replace(/[^\S\n]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n');
}
function isolateUtamaSection(text) {
    const normalized = normalizeForParsing(text);
    const startMatch = normalized.match(SECTION_START_PATTERN);
    if (!startMatch || startMatch.index === undefined) {
        return normalized;
    }
    let section = normalized.slice(startMatch.index);
    const utamaIndex = section.search(/\bUTAMA\b/i);
    if (utamaIndex >= 0) {
        section = section.slice(utamaIndex + 'UTAMA'.length);
    }
    const endMatch = section.match(SECTION_END_PATTERN);
    if (endMatch && endMatch.index !== undefined) {
        section = section.slice(0, endMatch.index);
    }
    return section;
}
function collectHeaderBlocks(section) {
    const lines = section
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .filter((line) => !HEADER_NOISE_PATTERN.test(line));
    const blocks = [];
    let current = [];
    for (const line of lines) {
        if (ITEM_START_PATTERN.test(line)) {
            if (current.length > 0) {
                blocks.push(current);
            }
            current = [line];
            continue;
        }
        if (current.length === 0) {
            continue;
        }
        current.push(line);
    }
    if (current.length > 0) {
        blocks.push(current);
    }
    return blocks
        .map((block) => {
        const headerLines = [];
        for (const line of block) {
            if (ITEM_STOP_PATTERN.test(line))
                break;
            headerLines.push(line);
        }
        return cleanWhitespace(headerLines.join(' '));
    })
        .filter(Boolean);
}
function parseHeaderBlock(block, index) {
    const text = cleanWhitespace(block.replace(/^\d+/, ''));
    const skMatch = text.match(/^(.*?)\(\s*S\s*K\s*\.?\s*(\d+)\s*\)/i);
    if (!skMatch) {
        return [];
    }
    const skTitle = cleanWhitespace(skMatch[1]);
    const skNumber = skMatch[2];
    const skId = `sk-${skNumber}-${index + 1}`;
    const afterSk = cleanWhitespace(text.slice(skMatch[0].length));
    let ikTitle = '';
    let ikNumber = '';
    const ikMatch = afterSk.match(/Indikator\s*:?\s*(?:\d+\s*\.\s*)?(.*?)\(\s*I\s*K\s*S\s*K\s*\.?\s*(\d+)\s*\)/i);
    if (ikMatch) {
        ikTitle = cleanWhitespace(ikMatch[1]);
        ikNumber = ikMatch[2];
    }
    else {
        const fallbackIkMatch = text.match(/\(\s*I\s*K\s*S\s*K\s*\.?\s*(\d+)\s*\)/i);
        if (fallbackIkMatch) {
            ikNumber = fallbackIkMatch[1];
            const beforeCode = cleanWhitespace(text.slice(0, fallbackIkMatch.index));
            ikTitle = cleanWhitespace(beforeCode.split(/Indikator\s*:?/i).pop() || '');
            ikTitle = ikTitle.replace(/^\d+\s*\.\s*/, '').trim();
        }
    }
    const items = [
        {
            id: skId,
            title: skTitle,
            type: 'SK',
            code: `SK.${skNumber}`,
        },
    ];
    if (ikTitle && ikNumber) {
        items.push({
            id: `iksk-${skNumber}-${ikNumber}-${index + 1}`,
            title: ikTitle,
            type: 'IKSK',
            parentId: skId,
            code: `IKSK.${ikNumber}`,
        });
    }
    return items;
}
export function extractRhkFromSkpText(text) {
    const section = isolateUtamaSection(text);
    const headerBlocks = collectHeaderBlocks(section);
    const result = headerBlocks.flatMap((block, index) => parseHeaderBlock(block, index));
    const seen = new Set();
    return result.filter((item) => {
        const key = `${item.type}:${item.code}:${item.title}`;
        if (seen.has(key))
            return false;
        seen.add(key);
        return true;
    });
}
