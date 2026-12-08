# Litro

A simple mobile app that shows gas station fuel prices in Cebu, starting with Consolacion and Mandaue. It lists stations from cheapest to most expensive so you can find the best price quickly.

## Features
- Fuel type tabs: Diesel, Unleaded, Premium
- Area filter (All, Consolacion, Mandaue, etc.)
- Stations sorted cheapest first, with a "Cheapest" highlight
- "Area price" tag when a station's price comes from the brand baseline
- Station details screen
- Pull to refresh

## Tech Stack
- React Native (Expo, Expo Router)
- TypeScript
- Supabase (Postgres)

## OOP Concepts
All of these are in `src/models/Station.ts`:
- **Abstraction:** abstract `Station` class with abstract `getPrice()`, `isEstimated()` and `typeLabel`
- **Encapsulation:** private fields exposed only through getters
- **Inheritance:** `BrandStation` and `IndependentStation` extend `Station`
- **Polymorphism:** each subclass overrides `getPrice()` differently
- **Factory:** `createStation()` picks the right subclass from a database row

## Project Structure
```
src/
├── app/          # Screens (Home, Station details)
├── lib/          # Supabase client
└── models/       # Station classes
```

## Getting Started
1. Clone the repo
   ```
   git clone https://github.com/Allyn23102261/Litro.git
   cd Litro
   ```
2. Install dependencies
   ```
   npm install
   ```
3. Add your Supabase URL and anon key in the Supabase client file (`src/lib/`)
4. Start the app
   ```
   npx expo start
   ```
5. Scan the QR code with Expo Go on your phone

## Database
Supabase tables used:
- `stations`: station name, area, address, prices
- `brand_prices`: baseline prices per brand, used when a station has no price of its own
