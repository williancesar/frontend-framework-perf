# API Testing Commands

This document provides curl commands and testing scripts for the Pokédex API.

---

## Environment Setup

```bash
# Set base URL
export API_BASE_URL="http://localhost:3000"

# After login, set token
export ACCESS_TOKEN="your-access-token-here"
```

---

## Pokemon Endpoints

### 1. List All Pokémon (Default Pagination)

```bash
curl -X GET "${API_BASE_URL}/api/pokemon" \
  -H "Content-Type: application/json" \
  | jq
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "national_dex_number": 1,
      "name": "Bulbasaur",
      "types": ["Grass", "Poison"],
      "sprite_url": "https://...",
      "stat_total": 318
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 151,
    "total_pages": 8,
    "has_next": true,
    "has_prev": false
  },
  "error": null
}
```

### 2. List Pokémon with Pagination

```bash
curl -X GET "${API_BASE_URL}/api/pokemon?page=2&limit=10" \
  -H "Content-Type: application/json" \
  | jq
```

### 3. Filter by Type

```bash
# Fire type Pokémon
curl -X GET "${API_BASE_URL}/api/pokemon?type=Fire" \
  -H "Content-Type: application/json" \
  | jq

# Electric type Pokémon
curl -X GET "${API_BASE_URL}/api/pokemon?type=Electric&limit=50" \
  -H "Content-Type: application/json" \
  | jq
```

### 4. Search by Name

```bash
# Fuzzy search for "pika"
curl -X GET "${API_BASE_URL}/api/pokemon?search=pika" \
  -H "Content-Type: application/json" \
  | jq

# Search for Pokémon starting with "char"
curl -X GET "${API_BASE_URL}/api/pokemon?search=char" \
  -H "Content-Type: application/json" \
  | jq
```

### 5. Filter by Stat Total

```bash
# Pokémon with stat total >= 500
curl -X GET "${API_BASE_URL}/api/pokemon?minStatTotal=500" \
  -H "Content-Type: application/json" \
  | jq

# Pokémon with stat total between 400-500
curl -X GET "${API_BASE_URL}/api/pokemon?minStatTotal=400&maxStatTotal=500" \
  -H "Content-Type: application/json" \
  | jq
```

### 6. Sort Pokémon

```bash
# Sort by name (ascending)
curl -X GET "${API_BASE_URL}/api/pokemon?sortBy=name&sortOrder=asc" \
  -H "Content-Type: application/json" \
  | jq

# Sort by stat total (descending)
curl -X GET "${API_BASE_URL}/api/pokemon?sortBy=statTotal&sortOrder=desc" \
  -H "Content-Type: application/json" \
  | jq

# Sort by speed (descending)
curl -X GET "${API_BASE_URL}/api/pokemon?sortBy=speed&sortOrder=desc" \
  -H "Content-Type: application/json" \
  | jq
```

### 7. Combined Filters

```bash
# Fire type with stat total > 450, sorted by attack
curl -X GET "${API_BASE_URL}/api/pokemon?type=Fire&minStatTotal=450&sortBy=attack&sortOrder=desc" \
  -H "Content-Type: application/json" \
  | jq
```

### 8. Get Single Pokémon by ID

```bash
# Pikachu (ID 25)
curl -X GET "${API_BASE_URL}/api/pokemon/25" \
  -H "Content-Type: application/json" \
  | jq

# Charizard (ID 6)
curl -X GET "${API_BASE_URL}/api/pokemon/6" \
  -H "Content-Type: application/json" \
  | jq

# Mewtwo (ID 150)
curl -X GET "${API_BASE_URL}/api/pokemon/150" \
  -H "Content-Type: application/json" \
  | jq
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": 25,
    "national_dex_number": 25,
    "name": "Pikachu",
    "height": 0.4,
    "weight": 6.0,
    "base_experience": 112,
    "sprite_url": "https://...",
    "sprite_shiny_url": "https://...",
    "artwork_url": "https://...",
    "description": "When several of these Pokémon gather...",
    "species": "Mouse Pokémon",
    "is_legendary": false,
    "is_mythical": false,
    "types": [
      {
        "id": 13,
        "name": "Electric",
        "color_hex": "#F8D030"
      }
    ],
    "abilities": [
      {
        "name": "Static",
        "description": "May paralyze on contact",
        "is_hidden": false
      }
    ],
    "stats": {
      "hp": 35,
      "attack": 55,
      "defense": 40,
      "special_attack": 50,
      "special_defense": 50,
      "speed": 90,
      "total": 320
    }
  },
  "meta": {},
  "error": null
}
```

### 9. Advanced Search

```bash
# Search for "char" with Fire type
curl -X GET "${API_BASE_URL}/api/pokemon/search?q=char&types=Fire" \
  -H "Content-Type: application/json" \
  | jq

# Search with multiple filters
curl -X GET "${API_BASE_URL}/api/pokemon/search?q=pika&minSpeed=80&maxSpeed=100" \
  -H "Content-Type: application/json" \
  | jq

# Search with stat ranges
curl -X GET "${API_BASE_URL}/api/pokemon/search?q=dragon&minAttack=100&types=Dragon,Flying" \
  -H "Content-Type: application/json" \
  | jq
```

### 10. Error Cases

```bash
# Invalid ID (returns 404)
curl -X GET "${API_BASE_URL}/api/pokemon/999" \
  -H "Content-Type: application/json" \
  | jq

# Invalid query parameters
curl -X GET "${API_BASE_URL}/api/pokemon?page=-1" \
  -H "Content-Type: application/json" \
  | jq
```

---

## Type Endpoints

### List All Types

```bash
curl -X GET "${API_BASE_URL}/api/types" \
  -H "Content-Type: application/json" \
  | jq
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Normal",
      "color_hex": "#A8A878"
    },
    {
      "id": 10,
      "name": "Fire",
      "color_hex": "#F08030"
    }
  ],
  "meta": {},
  "error": null
}
```

---

## Authentication Endpoints

### 1. Register New User

```bash
curl -X POST "${API_BASE_URL}/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ash@pokedex.dev",
    "password": "PikachuRocks123!",
    "username": "ashketchum",
    "display_name": "Ash Ketchum"
  }' \
  | jq
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "email": "ash@pokedex.dev",
      "username": "ashketchum",
      "display_name": "Ash Ketchum",
      "created_at": "2025-10-27T10:00:00.000Z"
    },
    "tokens": {
      "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "token_type": "Bearer",
      "expires_in": 3600
    }
  },
  "meta": {},
  "error": null
}
```

### 2. Login

```bash
curl -X POST "${API_BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ash@pokedex.dev",
    "password": "PikachuRocks123!"
  }' \
  | jq
```

**Save the token:**
```bash
export ACCESS_TOKEN=$(curl -X POST "${API_BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ash@pokedex.dev",
    "password": "PikachuRocks123!"
  }' \
  | jq -r '.data.tokens.access_token')

echo "Token saved: ${ACCESS_TOKEN}"
```

### 3. Get Current User

```bash
curl -X GET "${API_BASE_URL}/api/auth/me" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  | jq
```

### 4. Refresh Token

```bash
# Save refresh token first
export REFRESH_TOKEN=$(curl -X POST "${API_BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ash@pokedex.dev",
    "password": "PikachuRocks123!"
  }' \
  | jq -r '.data.tokens.refresh_token')

# Use refresh token
curl -X POST "${API_BASE_URL}/api/auth/refresh" \
  -H "Content-Type: application/json" \
  -d "{
    \"refresh_token\": \"${REFRESH_TOKEN}\"
  }" \
  | jq
```

### 5. Logout

```bash
curl -X POST "${API_BASE_URL}/api/auth/logout" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  | jq
```

### 6. Authentication Error Cases

```bash
# Invalid credentials
curl -X POST "${API_BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ash@pokedex.dev",
    "password": "wrongpassword"
  }' \
  | jq

# Weak password (should fail validation)
curl -X POST "${API_BASE_URL}/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com",
    "password": "weak"
  }' \
  | jq

# Missing token
curl -X GET "${API_BASE_URL}/api/auth/me" \
  -H "Content-Type: application/json" \
  | jq
```

---

## Favorites Endpoints (Protected)

### 1. Get User's Favorites

```bash
curl -X GET "${API_BASE_URL}/api/favorites" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  | jq
```

### 2. Add Pokémon to Favorites

```bash
# Add Pikachu (ID 25) to favorites
curl -X POST "${API_BASE_URL}/api/favorites/25" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -d '{
    "notes": "My favorite Electric type!"
  }' \
  | jq

# Add without notes
curl -X POST "${API_BASE_URL}/api/favorites/6" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  | jq
```

### 3. Remove from Favorites

```bash
# Remove Pikachu from favorites
curl -X DELETE "${API_BASE_URL}/api/favorites/25" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  | jq
```

### 4. Favorites with Pagination and Sorting

```bash
# Sort by creation date (newest first)
curl -X GET "${API_BASE_URL}/api/favorites?sortBy=created_at&sortOrder=desc" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  | jq

# Sort by Pokémon name
curl -X GET "${API_BASE_URL}/api/favorites?sortBy=pokemon_name&sortOrder=asc" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  | jq
```

---

## Rate Limiting Tests

### Test Rate Limits

```bash
# Send multiple requests rapidly (should hit rate limit after 100 requests)
for i in {1..105}; do
  echo "Request $i"
  curl -X GET "${API_BASE_URL}/api/pokemon" \
    -H "Content-Type: application/json" \
    -w "\nStatus: %{http_code}\n" \
    -s -o /dev/null
  sleep 0.1
done
```

### Check Rate Limit Headers

```bash
curl -X GET "${API_BASE_URL}/api/pokemon" \
  -H "Content-Type: application/json" \
  -v 2>&1 | grep -i "ratelimit"
```

---

## Performance Testing Scripts

### 1. Load Test Script (Bash)

```bash
#!/bin/bash
# load-test.sh

API_BASE_URL="http://localhost:3000"
CONCURRENT_REQUESTS=10
TOTAL_REQUESTS=100

echo "Starting load test..."
echo "Concurrent requests: $CONCURRENT_REQUESTS"
echo "Total requests: $TOTAL_REQUESTS"

start_time=$(date +%s)

for ((i=1; i<=TOTAL_REQUESTS; i++)); do
  curl -X GET "${API_BASE_URL}/api/pokemon?page=$((i % 8 + 1))" \
    -H "Content-Type: application/json" \
    -w "\nTime: %{time_total}s\n" \
    -s -o /dev/null &

  # Limit concurrent requests
  if [ $((i % CONCURRENT_REQUESTS)) -eq 0 ]; then
    wait
  fi
done

wait

end_time=$(date +%s)
duration=$((end_time - start_time))

echo "Load test complete!"
echo "Total duration: ${duration}s"
echo "Requests per second: $((TOTAL_REQUESTS / duration))"
```

### 2. Cache Performance Test

```bash
#!/bin/bash
# cache-test.sh

API_BASE_URL="http://localhost:3000"

echo "Testing cache performance..."

# First request (cache miss)
echo "First request (cache miss):"
time curl -X GET "${API_BASE_URL}/api/pokemon/1" \
  -H "Content-Type: application/json" \
  -s -o /dev/null

sleep 1

# Second request (cache hit)
echo "Second request (cache hit):"
time curl -X GET "${API_BASE_URL}/api/pokemon/1" \
  -H "Content-Type: application/json" \
  -s -o /dev/null

# Third request (cache hit)
echo "Third request (cache hit):"
time curl -X GET "${API_BASE_URL}/api/pokemon/1" \
  -H "Content-Type: application/json" \
  -s -o /dev/null
```

### 3. Full API Test Suite

```bash
#!/bin/bash
# test-suite.sh

API_BASE_URL="http://localhost:3000"

echo "=== Pokédex API Test Suite ==="

# Test 1: List Pokémon
echo "Test 1: List Pokémon"
response=$(curl -s -X GET "${API_BASE_URL}/api/pokemon")
success=$(echo $response | jq -r '.success')
if [ "$success" = "true" ]; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

# Test 2: Get single Pokémon
echo "Test 2: Get Pokémon by ID"
response=$(curl -s -X GET "${API_BASE_URL}/api/pokemon/25")
success=$(echo $response | jq -r '.success')
name=$(echo $response | jq -r '.data.name')
if [ "$success" = "true" ] && [ "$name" = "Pikachu" ]; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

# Test 3: Filter by type
echo "Test 3: Filter by type"
response=$(curl -s -X GET "${API_BASE_URL}/api/pokemon?type=Fire")
success=$(echo $response | jq -r '.success')
count=$(echo $response | jq -r '.data | length')
if [ "$success" = "true" ] && [ "$count" -gt 0 ]; then
  echo "✓ PASS ($count Fire type Pokémon found)"
else
  echo "✗ FAIL"
fi

# Test 4: Search
echo "Test 4: Search by name"
response=$(curl -s -X GET "${API_BASE_URL}/api/pokemon?search=pika")
success=$(echo $response | jq -r '.success')
if [ "$success" = "true" ]; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

# Test 5: List types
echo "Test 5: List types"
response=$(curl -s -X GET "${API_BASE_URL}/api/types")
success=$(echo $response | jq -r '.success')
count=$(echo $response | jq -r '.data | length')
if [ "$success" = "true" ] && [ "$count" = "18" ]; then
  echo "✓ PASS (18 types found)"
else
  echo "✗ FAIL"
fi

# Test 6: Register user
echo "Test 6: Register user"
random_email="test$(date +%s)@test.com"
response=$(curl -s -X POST "${API_BASE_URL}/api/auth/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${random_email}\",
    \"password\": \"TestPass123!\"
  }")
success=$(echo $response | jq -r '.success')
if [ "$success" = "true" ]; then
  echo "✓ PASS"
  ACCESS_TOKEN=$(echo $response | jq -r '.data.tokens.access_token')
else
  echo "✗ FAIL"
fi

# Test 7: Get current user
echo "Test 7: Get current user"
response=$(curl -s -X GET "${API_BASE_URL}/api/auth/me" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")
success=$(echo $response | jq -r '.success')
if [ "$success" = "true" ]; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

# Test 8: Add favorite
echo "Test 8: Add favorite"
response=$(curl -s -X POST "${API_BASE_URL}/api/favorites/25" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")
success=$(echo $response | jq -r '.success')
if [ "$success" = "true" ]; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

# Test 9: List favorites
echo "Test 9: List favorites"
response=$(curl -s -X GET "${API_BASE_URL}/api/favorites" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")
success=$(echo $response | jq -r '.success')
if [ "$success" = "true" ]; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

# Test 10: Remove favorite
echo "Test 10: Remove favorite"
response=$(curl -s -X DELETE "${API_BASE_URL}/api/favorites/25" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")
success=$(echo $response | jq -r '.success')
if [ "$success" = "true" ]; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

echo "=== Test Suite Complete ==="
```

---

## Postman Collection

### Import this JSON into Postman

```json
{
  "info": {
    "name": "Pokédex API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    },
    {
      "key": "accessToken",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Pokemon",
      "item": [
        {
          "name": "List Pokemon",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/api/pokemon"
          }
        },
        {
          "name": "Get Pokemon by ID",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/api/pokemon/25"
          }
        }
      ]
    },
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/api/auth/register",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@test.com\",\n  \"password\": \"TestPass123!\"\n}"
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/api/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@test.com\",\n  \"password\": \"TestPass123!\"\n}"
            }
          },
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const response = pm.response.json();",
                  "pm.collectionVariables.set('accessToken', response.data.tokens.access_token);"
                ]
              }
            }
          ]
        }
      ]
    }
  ]
}
```

---

## Tools and Utilities

### 1. jq Filters

```bash
# Extract just names
curl -s "${API_BASE_URL}/api/pokemon" | jq '.data[].name'

# Extract names and types
curl -s "${API_BASE_URL}/api/pokemon" | jq '.data[] | {name, types}'

# Filter by stat total > 500
curl -s "${API_BASE_URL}/api/pokemon?limit=151" | jq '.data[] | select(.stat_total > 500)'

# Count results
curl -s "${API_BASE_URL}/api/pokemon?type=Fire" | jq '.data | length'
```

### 2. HTTPie Commands (Alternative to curl)

```bash
# Install httpie: pip install httpie

# List Pokémon
http GET "${API_BASE_URL}/api/pokemon"

# Login
http POST "${API_BASE_URL}/api/auth/login" email=test@test.com password=TestPass123!

# With auth token
http GET "${API_BASE_URL}/api/favorites" "Authorization:Bearer ${ACCESS_TOKEN}"
```

---

## Summary

This collection provides comprehensive testing for all API endpoints:
- Pokemon listing, filtering, and searching
- Type information
- Authentication flow
- Protected favorites endpoints
- Rate limiting
- Performance testing

All commands return standardized JSON responses that can be piped to `jq` for parsing.