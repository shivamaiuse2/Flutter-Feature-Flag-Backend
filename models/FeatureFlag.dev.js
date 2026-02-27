// Development version of FeatureFlag using mock database
const database = require('./MockDatabase');

class FeatureFlag {
  static async initializeTable() {
    return await database.initializeTable();
  }

  static async create(flagData) {
    return await database.create(flagData);
  }

  static async findAll() {
    return await database.findAll();
  }

  static async findByKey(key) {
    return await database.findByKey(key);
  }

  static async update(id, updateData) {
    return await database.update(id, updateData);
  }

  static async delete(id) {
    return await database.delete(id);
  }

  static async evaluateFlag(key, context = {}) {
    return await database.evaluateFlag(key, context);
  }
}

module.exports = FeatureFlag;