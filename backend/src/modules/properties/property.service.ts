import { propertyRepository } from "./property.repository";

interface PropertyInput {
  address: string;
  type: "APARTMENT" | "HOUSE" | "COMMERCIAL" | "LAND" | "OTHER";
  rentAmount: number;
  description?: string;
  status?: "AVAILABLE" | "RENTED" | "MAINTENANCE";
}

export const propertyService = {
  list() {
    return propertyRepository.findAll();
  },

  async getById(id: string) {
    const property = await propertyRepository.findById(id);
    if (!property) {
      throw Object.assign(new Error("Propiedad no encontrada."), { status: 404 });
    }
    return property;
  },

  create(input: PropertyInput) {
    return propertyRepository.create({
      address: input.address,
      type: input.type,
      rentAmount: input.rentAmount,
      description: input.description,
      status: input.status ?? "AVAILABLE",
    });
  },

  async update(id: string, input: Partial<PropertyInput>) {
    await this.getById(id); // valida existencia
    return propertyRepository.update(id, input);
  },

  async remove(id: string) {
    await this.getById(id);
    return propertyRepository.delete(id);
  },
};
