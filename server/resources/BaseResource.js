class BaseResource {
	static make(item) {
		return item ? this.toJson(item) : null;
	}

	static collection(items, ...args) {
		return Array.isArray(items) ? items.map((item) => this.toJson(item, ...args)) : [];
	}
}

module.exports = BaseResource;
