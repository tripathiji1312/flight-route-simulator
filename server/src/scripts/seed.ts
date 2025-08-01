import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Clear existing data
  await prisma.route.deleteMany()
  await prisma.airport.deleteMany()
  await prisma.aircraft.deleteMany()
  await prisma.user.deleteMany()

  // Create sample airports
  const airports = await Promise.all([
    prisma.airport.create({
      data: {
        code: 'JFK',
        name: 'John F. Kennedy International Airport',
        city: 'New York',
        country: 'United States',
        latitude: 40.6413,
        longitude: -73.7781,
        altitude: 13,
      },
    }),
    prisma.airport.create({
      data: {
        code: 'LHR',
        name: 'London Heathrow Airport',
        city: 'London',
        country: 'United Kingdom',
        latitude: 51.4700,
        longitude: -0.4543,
        altitude: 25,
      },
    }),
    prisma.airport.create({
      data: {
        code: 'LAX',
        name: 'Los Angeles International Airport',
        city: 'Los Angeles',
        country: 'United States',
        latitude: 33.9416,
        longitude: -118.4085,
        altitude: 125,
      },
    }),
    prisma.airport.create({
      data: {
        code: 'NRT',
        name: 'Narita International Airport',
        city: 'Tokyo',
        country: 'Japan',
        latitude: 35.6762,
        longitude: 139.6503,
        altitude: 41,
      },
    }),
    prisma.airport.create({
      data: {
        code: 'SYD',
        name: 'Sydney Airport',
        city: 'Sydney',
        country: 'Australia',
        latitude: -33.9399,
        longitude: 151.1753,
        altitude: 6,
      },
    }),
    prisma.airport.create({
      data: {
        code: 'CDG',
        name: 'Charles de Gaulle Airport',
        city: 'Paris',
        country: 'France',
        latitude: 49.0097,
        longitude: 2.5479,
        altitude: 119,
      },
    }),
  ])

  // Create sample aircraft
  const aircraft = await Promise.all([
    prisma.aircraft.create({
      data: {
        type: 'Commercial',
        manufacturer: 'Boeing',
        model: '787 Dreamliner',
        maxRange: 15750,
        maxAltitude: 13100,
        fuelCapacity: 126000,
        cruiseSpeed: 913,
        fuelConsumption: 2.8,
      },
    }),
    prisma.aircraft.create({
      data: {
        type: 'Commercial',
        manufacturer: 'Airbus',
        model: 'A350 XWB',
        maxRange: 15000,
        maxAltitude: 13100,
        fuelCapacity: 140000,
        cruiseSpeed: 903,
        fuelConsumption: 2.9,
      },
    }),
    prisma.aircraft.create({
      data: {
        type: 'Commercial',
        manufacturer: 'Boeing',
        model: '777-300ER',
        maxRange: 14680,
        maxAltitude: 13100,
        fuelCapacity: 181280,
        cruiseSpeed: 892,
        fuelConsumption: 3.2,
      },
    }),
  ])

  // Create sample user
  const user = await prisma.user.create({
    data: {
      name: 'Demo User',
      email: 'demo@example.com',
      password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4tbQJQKz6O', // password: password123
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log(`📊 Created ${airports.length} airports`)
  console.log(`✈️ Created ${aircraft.length} aircraft`)
  console.log(`👤 Created 1 user`)
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  }) 