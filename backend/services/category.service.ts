import { Category } from '../models/Category';

export class CategoryService {
  static async getAll() {
    return Category.find().sort({ name: 1 });
  }

  static async getById(id: string) {
    return Category.findById(id);
  }

  static async create(data: { name: string; code: string; description?: string; icon?: string; slaHours?: number }) {
    return Category.create(data);
  }
}
