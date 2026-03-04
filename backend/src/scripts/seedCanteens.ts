import prisma from '../utils/prisma';

async function main() {
    // ── Clear existing data ──
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.mealPlanSlot.deleteMany();
    await prisma.mealPlanDay.deleteMany();
    await prisma.mealPlan.deleteMany();
    await prisma.mealHistory.deleteMany();
    await prisma.menuItem.deleteMany();
    await prisma.canteen.deleteMany();

    // ── Canteen 1: Central Canteen ──
    await prisma.canteen.create({
        data: {
            name: 'Central Canteen',
            description: 'Main campus canteen with the widest variety of meals.',
            location: 'Ground Floor, Main Academic Block',
            campusBlock: 'CENTRAL',
            walkingTimeMin: 5,
            opensAt: '07:30',
            closesAt: '21:00',
            menuItems: {
                create: [
                    { name: 'Idli Sambar', price: 30, category: 'BREAKFAST', dietTag: 'VEG', tags: ['light', 'south-indian', 'popular'] },
                    { name: 'Masala Dosa', price: 50, category: 'BREAKFAST', dietTag: 'VEG', tags: ['filling', 'south-indian', 'popular'] },
                    { name: 'Poha', price: 25, category: 'BREAKFAST', dietTag: 'VEG', tags: ['light', 'quick'] },
                    { name: 'Veg Thali', price: 80, category: 'LUNCH', dietTag: 'VEG', tags: ['filling', 'balanced', 'popular'] },
                    { name: 'Chicken Rice Bowl', price: 90, category: 'LUNCH', dietTag: 'NON_VEG', tags: ['filling', 'protein', 'popular'] },
                    { name: 'Paneer Wrap', price: 70, category: 'LUNCH', dietTag: 'VEG', tags: ['quick', 'street-food'] },
                    { name: 'Egg Fried Rice', price: 75, category: 'DINNER', dietTag: 'EGG', tags: ['filling', 'popular'] },
                    { name: 'Dal Khichdi', price: 60, category: 'DINNER', dietTag: 'VEG', tags: ['light', 'comforting'] },
                    { name: 'Samosa', price: 15, category: 'SNACKS', dietTag: 'VEG', tags: ['snack', 'quick'] },
                    { name: 'Chai', price: 10, category: 'BEVERAGES', dietTag: 'VEG', tags: ['beverage', 'quick'] },
                    { name: 'Cold Coffee', price: 40, category: 'BEVERAGES', dietTag: 'VEG', tags: ['beverage', 'refreshing'] },
                ]
            }
        }
    });

    // ── Canteen 2: Block A Snack Bar ──
    await prisma.canteen.create({
        data: {
            name: 'Block A Snack Bar',
            description: 'Quick bites near the engineering block.',
            location: 'Block A, Ground Floor',
            campusBlock: 'A',
            walkingTimeMin: 2,
            opensAt: '09:00',
            closesAt: '18:00',
            menuItems: {
                create: [
                    { name: 'Veg Sandwich', price: 35, category: 'SNACKS', dietTag: 'VEG', tags: ['quick', 'light'] },
                    { name: 'Egg Sandwich', price: 45, category: 'SNACKS', dietTag: 'EGG', tags: ['quick', 'protein'] },
                    { name: 'Maggi', price: 30, category: 'SNACKS', dietTag: 'VEG', tags: ['quick', 'popular', 'comfort'] },
                    { name: 'Lemon Soda', price: 20, category: 'BEVERAGES', dietTag: 'VEG', tags: ['beverage', 'refreshing'] },
                    { name: 'Combo Meal (Sandwich + Drink)', price: 55, category: 'COMBO', dietTag: 'VEG', tags: ['combo', 'value', 'quick'] },
                ]
            }
        }
    });

    // ── Canteen 3: South Campus Dhaba ──
    await prisma.canteen.create({
        data: {
            name: 'South Campus Dhaba',
            description: 'Hearty North Indian meals at affordable prices.',
            location: 'South Campus, Near Library',
            campusBlock: 'C',
            walkingTimeMin: 10,
            opensAt: '11:00',
            closesAt: '22:00',
            menuItems: {
                create: [
                    { name: 'Rajma Chawal', price: 70, category: 'LUNCH', dietTag: 'VEG', tags: ['filling', 'north-indian', 'popular'] },
                    { name: 'Chicken Curry Rice', price: 95, category: 'LUNCH', dietTag: 'NON_VEG', tags: ['filling', 'protein', 'north-indian'] },
                    { name: 'Roti Sabzi', price: 50, category: 'DINNER', dietTag: 'VEG', tags: ['light', 'traditional'] },
                    { name: 'Butter Chicken with Naan', price: 120, category: 'DINNER', dietTag: 'NON_VEG', tags: ['premium', 'north-indian', 'popular'] },
                    { name: 'Lassi', price: 30, category: 'BEVERAGES', dietTag: 'VEG', tags: ['beverage', 'refreshing', 'filling'] },
                ]
            }
        }
    });

    // ── Canteen 4: Healthy Juice Center ──
    await prisma.canteen.create({
        data: {
            name: 'Healthy Juice Center',
            description: 'Fresh juices, fruit bowls, and healthy snacks.',
            location: 'Sports Complex, East Wing',
            campusBlock: 'B',
            walkingTimeMin: 8,
            opensAt: '06:00',
            closesAt: '20:00',
            menuItems: {
                create: [
                    { name: 'Watermelon Juice', price: 40, category: 'BEVERAGES', dietTag: 'VEGAN', tags: ['beverage', 'healthy', 'refreshing'] },
                    { name: 'Mixed Fruit Bowl', price: 60, category: 'SNACKS', dietTag: 'VEGAN', tags: ['healthy', 'filling', 'fruit'] },
                    { name: 'Protein Shake', price: 80, category: 'BEVERAGES', dietTag: 'VEG', tags: ['healthy', 'protein', 'gym'] },
                    { name: 'Boiled Eggs (2)', price: 20, category: 'BREAKFAST', dietTag: 'EGG', tags: ['healthy', 'protein', 'quick'] },
                    { name: 'Sprouts Salad', price: 35, category: 'SNACKS', dietTag: 'VEGAN', tags: ['healthy', 'quick', 'protein'] },
                ]
            }
        }
    });

    // ── Canteen 5: Night Owl Canteen ──
    await prisma.canteen.create({
        data: {
            name: 'Night Owl Canteen',
            description: 'Late-night cravings sorted. Open when everyone else is asleep.',
            location: 'Hostel Zone, Block D',
            campusBlock: 'D',
            walkingTimeMin: 12,
            opensAt: '22:00',
            closesAt: '04:00',
            menuItems: {
                create: [
                    { name: 'Midnight Biryani', price: 110, category: 'DINNER', dietTag: 'NON_VEG', tags: ['filling', 'night-only', 'popular'] },
                    { name: 'Bread Omelette', price: 45, category: 'SNACKS', dietTag: 'EGG', tags: ['quick', 'night-only', 'popular'] },
                    { name: 'Coffee (Large)', price: 30, category: 'BEVERAGES', dietTag: 'VEG', tags: ['night-only', 'caffeine'] },
                    { name: 'Maggi (Double)', price: 50, category: 'SNACKS', dietTag: 'VEG', tags: ['night-only', 'popular'] },
                    { name: 'Cheese Paratha', price: 65, category: 'DINNER', dietTag: 'VEG', tags: ['filling', 'night-only'] },
                ]
            }
        }
    });

    console.log('✅ Canteen seed complete.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
