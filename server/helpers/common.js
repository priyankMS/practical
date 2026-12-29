const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const uniqueStrings = (values) => [...new Set(values.map(String))];

const parseIdList = (value) => (typeof value === "string" ? uniqueStrings(value.split(",").map((id) => id.trim()).filter(Boolean)) : []);

module.exports = { escapeRegex, uniqueStrings, parseIdList };
