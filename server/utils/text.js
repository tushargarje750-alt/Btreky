// Escapes characters that have a special meaning in regular expressions,
// so user search text is matched literally.
const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const isNonEmptyString = value => typeof value === 'string' && value.trim().length > 0

module.exports = { escapeRegex, isNonEmptyString }
