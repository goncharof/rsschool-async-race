import { createCar } from "../api"; // wherever your Car type lives

export class CarGenerator {
  private static brands = [
    "Toyota",
    "Honda",
    "Ford",
    "Chevrolet",
    "Nissan",
    "BMW",
    "Audi",
    "Mercedes",
    "Volkswagen",
    "Hyundai",
  ];

  private static models = [
    "Corolla",
    "Civic",
    "Mustang",
    "Camaro",
    "Altima",
    "3 Series",
    "A4",
    "C-Class",
    "Golf",
    "Elantra",
  ];

  static randomColor(): string {
    return `#${Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, "0")}`;
  }

  static randomName(): string {
    const b = this.brands[Math.floor(Math.random() * this.brands.length)];
    const m = this.models[Math.floor(Math.random() * this.models.length)];
    return `${b} ${m}`;
  }

  static async batchCreate(count = 100) {
    const tasks = Array.from({ length: count }, () =>
      createCar({
        name: this.randomName(),
        color: this.randomColor(),
      }),
    );
    await Promise.all(tasks);
  }
}
