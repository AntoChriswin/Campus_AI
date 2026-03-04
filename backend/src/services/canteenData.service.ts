import fs from 'fs';
import path from 'path';
import prisma from '../utils/prisma';

const JSON_PATH = path.join(__dirname, '../data/canteens.json');

export async function ensureCanteensPopulated() {
    try {
        const count = await prisma.canteen.count();
        if (count > 0) {
            console.log('[CanteenService] Database already has canteens. Skipping seed.');
            return;
        }

        console.log('[CanteenService] Seeding from JSON...');
        
        // Use an absolute path relative to the root or find it
        const possiblePaths = [
            JSON_PATH,
            path.join(process.cwd(), 'src/data/canteens.json'),
            path.join(process.cwd(), 'dist/data/canteens.json')
        ];

        let dataStr = '';
        for (const p of possiblePaths) {
            if (fs.existsSync(p)) {
                dataStr = fs.readFileSync(p, 'utf-8');
                break;
            }
        }

        if (!dataStr) {
            throw new Error('canteens.json not found in any expected location');
        }

        const data = JSON.parse(dataStr);

        for (const c of data) {
            await prisma.canteen.create({
                data: {
                    name: c.name,
                    location: c.location,
                    description: c.description,
                    campusBlock: c.location.split(', ').pop()?.toUpperCase() || 'MAIN',
                    walkingTimeMin: Math.floor(Math.random() * 10) + 2,
                    opensAt: c.opensAt || '08:00',
                    closesAt: c.closesAt || '21:00',
                    isActive: true,
                    menuItems: {
                        create: c.menuItems.map((m: any) => ({
                            name: m.name,
                            price: m.price,
                            category: m.category,
                            dietTag: m.dietTag,
                            description: m.description,
                            isAvailable: true
                        }))
                    }
                }
            });
        }
        console.log(`[CanteenService] Successfully seeded ${data.length} canteens.`);
    } catch (err) {
        console.error('[CanteenService] Error seeding canteens:', err);
    }
}

export async function getCanteensFromJson() {
    try {
        return JSON.parse(fs.readFileSync(JSON_PATH, 'utf-8'));
    } catch (err) {
        console.error('[CanteenService] Error reading canteens.json:', err);
        return [];
    }
}
