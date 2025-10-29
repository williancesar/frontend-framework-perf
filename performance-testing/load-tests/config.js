// Load testing configuration for all frameworks

export const FRAMEWORKS = {
  nextjs: {
    name: 'Next.js',
    baseUrl: 'http://localhost:3000',
    apiBaseUrl: 'http://localhost:3000/api',
    hasSSR: true
  },
  angular: {
    name: 'Angular + NestJS',
    baseUrl: 'http://localhost:4200',
    apiBaseUrl: 'http://localhost:4000/api',
    hasSSR: false
  },
  sveltekit: {
    name: 'SvelteKit',
    baseUrl: 'http://localhost:5000',
    apiBaseUrl: 'http://localhost:5000/api',
    hasSSR: true
  }
};

export const SCENARIOS = {
  smoke: {
    vus: 1,
    duration: '30s',
    thresholds: {
      http_req_duration: ['p(95)<500'],
      http_req_failed: ['rate<0.01']
    }
  },
  load: {
    stages: [
      { duration: '2m', target: 50 },   // Ramp up to 50 users
      { duration: '5m', target: 50 },   // Stay at 50 users
      { duration: '2m', target: 100 },  // Ramp up to 100 users
      { duration: '5m', target: 100 },  // Stay at 100 users
      { duration: '2m', target: 0 }     // Ramp down to 0 users
    ],
    thresholds: {
      http_req_duration: ['p(95)<1000', 'p(99)<2000'],
      http_req_failed: ['rate<0.05'],
      checks: ['rate>0.95']
    }
  },
  stress: {
    stages: [
      { duration: '2m', target: 100 },
      { duration: '5m', target: 100 },
      { duration: '2m', target: 200 },
      { duration: '5m', target: 200 },
      { duration: '2m', target: 300 },
      { duration: '5m', target: 300 },
      { duration: '2m', target: 500 },
      { duration: '5m', target: 500 },
      { duration: '5m', target: 0 }
    ],
    thresholds: {
      http_req_duration: ['p(95)<2000', 'p(99)<3000'],
      http_req_failed: ['rate<0.1']
    }
  },
  spike: {
    stages: [
      { duration: '10s', target: 100 },
      { duration: '1m', target: 100 },
      { duration: '10s', target: 1000 },
      { duration: '3m', target: 1000 },
      { duration: '10s', target: 100 },
      { duration: '3m', target: 100 },
      { duration: '10s', target: 0 }
    ],
    thresholds: {
      http_req_duration: ['p(95)<3000'],
      http_req_failed: ['rate<0.2']
    }
  },
  soak: {
    stages: [
      { duration: '2m', target: 100 },
      { duration: '30m', target: 100 },
      { duration: '2m', target: 0 }
    ],
    thresholds: {
      http_req_duration: ['p(95)<1500', 'p(99)<2500'],
      http_req_failed: ['rate<0.02']
    }
  }
};

export const TEST_DATA = {
  pokemonIds: [1, 25, 150, 251, 384, 493, 649, 721, 809, 890], // Popular Pokemon IDs
  searchQueries: ['pikachu', 'char', 'bulba', 'squir', 'fire', 'water', 'grass', 'electric'],
  invalidIds: [9999, -1, 0, 'invalid']
};