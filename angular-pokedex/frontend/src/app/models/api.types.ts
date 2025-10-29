// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  meta: Record<string, any>;
  error: ApiError | null;
}

export interface ApiError {
  code: string;
  message: string;
  details?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

// Domain Types
export interface Type {
  id: number;
  name: string;
  color_hex: string;
}

export interface Ability {
  name: string;
  description: string;
  is_hidden: boolean;
}

export interface Stats {
  hp: number;
  attack: number;
  defense: number;
  special_attack: number;
  special_defense: number;
  speed: number;
  total: number;
}

export interface PokemonSummary {
  id: number;
  national_dex_number: number;
  name: string;
  types: string[];
  sprite_url: string;
  stat_total: number;
}

export interface PokemonDetail {
  id: number;
  national_dex_number: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  sprite_url: string;
  sprite_shiny_url: string;
  artwork_url: string;
  description: string;
  species: string;
  is_legendary: boolean;
  is_mythical: boolean;
  types: Type[];
  abilities: Ability[];
  stats: Stats;
  metadata?: Record<string, any>;
}

// Authentication Types
export interface User {
  id: string;
  email: string;
  username?: string;
  display_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: 'Bearer';
  expires_in: number;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username?: string;
  display_name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// Favorites Types
export interface Favorite {
  pokemon_id: number;
  pokemon?: PokemonSummary;
  notes?: string;
  created_at: string;
}

export interface AddFavoriteRequest {
  notes?: string;
}

// Query Parameters
export interface PokemonListParams {
  page?: number;
  limit?: number;
  type?: string;
  search?: string;
  minStatTotal?: number;
  maxStatTotal?: number;
  isLegendary?: boolean;
  isMythical?: boolean;
  sortBy?: 'id' | 'name' | 'statTotal' | 'hp' | 'attack' | 'defense' | 'speed';
  sortOrder?: 'asc' | 'desc';
}
