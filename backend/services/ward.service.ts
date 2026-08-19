import { Ward } from '../models/Ward';

export class WardService {
  static async getAll() {
    return Ward.find().sort({ name: 1 });
  }

  static async getById(id: string) {
    return Ward.findById(id);
  }

  static async create(data: { name: string; code: string; district: string }) {
    return Ward.create(data);
  }
}
