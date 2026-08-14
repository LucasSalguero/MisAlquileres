import { propertyRepository } from "./property.repository";

interface PropertyInput {
  address: string;
  type: "APARTMENT" | "HOUSE" | "COMMERCIAL" | "LAND" | "OTHER";
  rentAmount: number;
  description?: string;
  status?: "AVAILABLE" | "RENTED" | "MAINTENANCE";
}

export const propertyService = {
  list(ownerId: string) {
    return propertyRepository.findAll(ownerId);
  },

  async getById(id: string, ownerId: string) {
    const property = await propertyRepository.findById(id, ownerId);
    if (!property) {
      throw Object.assign(new Error("Propiedad no encontrada."), { status: 404 });
    }
    return property;
  },

  create(ownerId: string, input: PropertyInput) {
    return propertyRepository.create(ownerId, {
      address: input.address,
      type: input.type,
      rentAmount: input.rentAmount,
      description: input.description,
      status: input.status ?? "AVAILABLE",
    });
  },

  async update(id: string, ownerId: string, input: Partial<PropertyInput>) {
    await this.getById(id, ownerId); // valida existencia y propiedad
    return propertyRepository.update(id, ownerId, input);
  },

  async remove(id: string, ownerId: string) {
    await this.getById(id, ownerId);
    return propertyRepository.delete(id, ownerId);
  },
};
