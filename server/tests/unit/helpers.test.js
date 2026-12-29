const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

require("../setup");
const pagination = require("@/helpers/pagination");
const { escapeRegex, uniqueStrings, parseIdList } = require("@/helpers/common");

describe("pagination", () => {
	it("uses defaults when nothing is given", () => {
		assert.deepEqual(pagination({}), { page: 1, perPage: 10, skip: 0 });
	});

	it("calculates skip from page and per_page", () => {
		assert.deepEqual(pagination({ page: "3", per_page: "5" }), { page: 3, perPage: 5, skip: 10 });
	});

	it("caps per_page at 100", () => {
		assert.equal(pagination({ per_page: "500" }).perPage, 100);
	});

	it("falls back to defaults for invalid values", () => {
		assert.deepEqual(pagination({ page: "0", per_page: "-4" }), { page: 1, perPage: 10, skip: 0 });
		assert.deepEqual(pagination({ page: "abc", per_page: "x" }), { page: 1, perPage: 10, skip: 0 });
	});

	it("rounds decimal values down", () => {
		assert.deepEqual(pagination({ page: "2.9", per_page: "5.5" }), { page: 2, perPage: 5, skip: 5 });
	});
});

describe("escapeRegex", () => {
	it("escapes every regex special character", () => {
		assert.equal(escapeRegex("a.b*c+d?e^f$g{h}i(j)k|l[m]n\\o"), "a\\.b\\*c\\+d\\?e\\^f\\$g\\{h\\}i\\(j\\)k\\|l\\[m\\]n\\\\o");
	});

	it("leaves plain text unchanged", () => {
		assert.equal(escapeRegex("Laptop 15"), "Laptop 15");
	});
});

describe("uniqueStrings", () => {
	it("removes duplicates and keeps order", () => {
		assert.deepEqual(uniqueStrings(["b", "a", "b", "c", "a"]), ["b", "a", "c"]);
	});
});

describe("parseIdList", () => {
	it("splits a comma separated string and trims entries", () => {
		assert.deepEqual(parseIdList("a, b ,c"), ["a", "b", "c"]);
	});

	it("drops empty entries and duplicates", () => {
		assert.deepEqual(parseIdList("a,,b,a,"), ["a", "b"]);
	});

	it("returns an empty list for non-string input", () => {
		assert.deepEqual(parseIdList(undefined), []);
		assert.deepEqual(parseIdList(["a"]), []);
	});
});
