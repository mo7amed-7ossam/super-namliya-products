
export interface UnitPrices {
  carton: number;
  pack: number;
  piece: number;
}

export interface Product {
  id: string;
  name: string;
  hasMediumUnit: boolean;
  units: {
    carton: string;
    pack: string;
    piece: string;
  };
  conversions: {
    packsInCarton: number;
    piecesInPack: number;
  };
  totalPieces: number;
  prices: {
    cost: UnitPrices;
    market: UnitPrices;
    selling: UnitPrices;
  };
  createdAt: number;
  updatedAt: number;
}

export interface AIAnalysisResult {
  summary: string;
  recommendations: string[];
  profitabilityScore: number;
  marketGap: number;
}
