/**
 * TypeScript Type Definitions for Pokédex API
 * These types should be shared across all framework implementations
 */

// ====================================
// Base Response Types
// ====================================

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

// ====================================
// Domain Types
// ====================================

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

export interface PokemonDetail extends PokemonSummary {
  height: number;
  weight: number;
  base_experience: number;
  sprite_shiny_url: string;
  artwork_url: string;
  description: string;
  species: string;
  is_legendary: boolean;
  is_mythical: boolean;
  types: Type[];  // Full type objects instead of just names
  abilities: Ability[];
  stats: Stats;
  metadata?: Record<string, any>;
}

// ====================================
// Authentication Types
// ====================================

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

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// ====================================
// Favorites Types
// ====================================

export interface Favorite {
  pokemon_id: number;
  pokemon?: PokemonSummary;
  notes?: string;
  created_at: string;
}

export interface AddFavoriteRequest {
  notes?: string;
}

// ====================================
// Query Parameters Types
// ====================================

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

export interface PokemonSearchParams extends PokemonListParams {
  q: string;
  types?: string;  // Comma-separated
  abilities?: string;  // Comma-separated
  minHp?: number;
  maxHp?: number;
  minAttack?: number;
  maxAttack?: number;
  minDefense?: number;
  maxDefense?: number;
  minSpeed?: number;
  maxSpeed?: number;
}

export interface FavoritesListParams {
  page?: number;
  limit?: number;
  sortBy?: 'created_at' | 'pokemon_id' | 'pokemon_name';
  sortOrder?: 'asc' | 'desc';
}

// ====================================
// API Service Interface
// ====================================

export interface IPokemonApi {
  // Pokemon endpoints
  listPokemon(params?: PokemonListParams): Promise<ApiResponse<PokemonSummary[]>>;
  getPokemon(id: number): Promise<ApiResponse<PokemonDetail>>;
  searchPokemon(params: PokemonSearchParams): Promise<ApiResponse<PokemonSummary[]>>;

  // Types endpoints
  listTypes(): Promise<ApiResponse<Type[]>>;

  // Authentication endpoints
  register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>>;
  login(data: LoginRequest): Promise<ApiResponse<AuthResponse>>;
  logout(): Promise<ApiResponse<{ message: string }>>;
  refreshToken(data: RefreshTokenRequest): Promise<ApiResponse<{ tokens: AuthTokens }>>;
  getCurrentUser(): Promise<ApiResponse<User>>;

  // Favorites endpoints (protected)
  listFavorites(params?: FavoritesListParams): Promise<ApiResponse<Favorite[]>>;
  addFavorite(pokemonId: number, data?: AddFavoriteRequest): Promise<ApiResponse<Favorite>>;
  removeFavorite(pokemonId: number): Promise<ApiResponse<{ message: string }>>;
}

// ====================================
// Cache Key Generators
// ====================================

export const CacheKeys = {
  // Pokemon cache keys
  pokemonList: (params: PokemonListParams = {}) =>
    `pokemon:list:${JSON.stringify(params)}`,

  pokemonDetail: (id: number) =>
    `pokemon:detail:${id}`,

  pokemonSearch: (params: PokemonSearchParams) =>
    `pokemon:search:${JSON.stringify(params)}`,

  // Types cache key
  types: () => 'types:all',

  // User-specific cache keys
  userFavorites: (userId: string, params: FavoritesListParams = {}) =>
    `user:${userId}:favorites:${JSON.stringify(params)}`,

  userProfile: (userId: string) =>
    `user:${userId}:profile`,
} as const;

// ====================================
// Error Codes
// ====================================

export enum ErrorCode {
  // Validation errors
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',

  // Authentication errors
  UNAUTHORIZED = 'UNAUTHORIZED',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  TOKEN_INVALID = 'TOKEN_INVALID',

  // Resource errors
  NOT_FOUND = 'NOT_FOUND',
  ALREADY_EXISTS = 'ALREADY_EXISTS',

  // Rate limiting
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',

  // Server errors
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
}

// ====================================
// HTTP Status Codes
// ====================================

export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  SERVICE_UNAVAILABLE = 503,
}

// ====================================
// Rate Limiting Headers
// ====================================

export interface RateLimitHeaders {
  'X-RateLimit-Limit': string;
  'X-RateLimit-Remaining': string;
  'X-RateLimit-Reset': string;
}

// ====================================
// JWT Payload Types
// ====================================

export interface JwtPayload {
  sub: string;  // User ID
  email: string;
  username?: string;
  iat: number;
  exp: number;
  type: 'access' | 'refresh';
}

// ====================================
// Environment Configuration
// ====================================

export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
  cacheEnabled: boolean;
  cacheTTL: {
    pokemonList: number;    // seconds
    pokemonDetail: number;  // seconds
    types: number;          // seconds
    userFavorites: number;  // seconds
  };
}