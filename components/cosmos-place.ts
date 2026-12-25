export type CosmosPlace = {
  label: string;
  lat: number;
  lon: number;
  zone?: string;
  /** true = aus der Zeitzone des Geraets abgeleitet, nicht gewaehlt. */
  current: boolean;
};

export type StripLabels = {
  currentLocation: string;
  timesFor: string;
  names: Record<string, string>;
  source: string;
  next: string;
};
