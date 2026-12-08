export type FuelKey = "diesel" | "unleaded" | "premium";
export type PriceMap = Partial<Record<FuelKey, number | null>>;

// ABSTRACTION: the base class defines what every station can do,
// but leaves how prices are resolved to the subclasses.
export abstract class Station {
  // ENCAPSULATION: private fields, only readable through getters
  private readonly _id: string;
  private readonly _name: string;
  private readonly _area: string;
  private readonly _address: string | null;
  private readonly _updatedAt: string;
  private readonly _prices: PriceMap;

  constructor(row: any) {
    this._id = row.id;
    this._name = row.name;
    this._area = row.area;
    this._address = row.address ?? null;
    this._updatedAt = row.updated_at;
    this._prices = {
      diesel: row.diesel != null ? Number(row.diesel) : null,
      unleaded: row.unleaded != null ? Number(row.unleaded) : null,
      premium: row.premium != null ? Number(row.premium) : null,
    };
  }

  get id() { return this._id; }
  get name() { return this._name; }
  get area() { return this._area; }
  get address() { return this._address; }
  get updatedAt() { return this._updatedAt; }

  // Subclasses can read the station's own price, outsiders cannot
  protected ownPrice(fuel: FuelKey): number | null {
    return this._prices[fuel] ?? null;
  }

  // ABSTRACT methods: every subclass must implement these
  abstract getPrice(fuel: FuelKey): number | null;
  abstract isEstimated(fuel: FuelKey): boolean;
  abstract get typeLabel(): string;
}

// INHERITANCE: BrandStation extends Station
export class BrandStation extends Station {
  private readonly _brandPrices: PriceMap;

  constructor(row: any, brandPrices: PriceMap) {
    super(row);
    this._brandPrices = brandPrices;
  }

  // POLYMORPHISM: uses its own price, else falls back to the brand price
  getPrice(fuel: FuelKey): number | null {
    return this.ownPrice(fuel) ?? this._brandPrices[fuel] ?? null;
  }

  isEstimated(fuel: FuelKey): boolean {
    return this.ownPrice(fuel) == null && this._brandPrices[fuel] != null;
  }

  get typeLabel() { return "Brand station"; }
}

// INHERITANCE: IndependentStation extends Station
export class IndependentStation extends Station {
  // POLYMORPHISM: same method name, different behavior (no fallback)
  getPrice(fuel: FuelKey): number | null {
    return this.ownPrice(fuel);
  }

  isEstimated(_fuel: FuelKey): boolean {
    return false;
  }

  get typeLabel() { return "Independent station"; }
}

// Factory: decides which subclass to build from a database row
export function createStation(row: any, brandRows: any[] = []): Station {
  const brand = brandRows.find((b) => b.brand === row.brand);
  if (row.brand && brand) {
    return new BrandStation(row, {
      diesel: brand.diesel != null ? Number(brand.diesel) : null,
      unleaded: brand.unleaded != null ? Number(brand.unleaded) : null,
      premium: brand.premium != null ? Number(brand.premium) : null,
    });
  }
  return new IndependentStation(row);
}

export function createStations(rows: any[], brandRows: any[] = []): Station[] {
  return rows.map((r) => createStation(r, brandRows));
}