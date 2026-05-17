import { chromium } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

export const authFile = path.join(__dirname, 'playwright/.auth/user.json');

export default async function globalSetup() {
    // Ensure auth directory exists
    const authDir = path.dirname(authFile);
    if (!fs.existsSync(authDir)) {
        fs.mkdirSync(authDir, { recursive: true });
    }

    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto(process.env.BASE_URL!);
    await page.fill('#user-name', process.env.USERNAME!);
    await page.fill('#password', process.env.PASSWORD!);
    await page.click('#login-button');
    // Wait for an inventory item to appear — confirms successful login
    await page.waitForSelector('.inventory_item_name', { timeout: 45000 });

    // Save browser state (cookies + localStorage) to file
    await context.storageState({ path: authFile });
    await browser.close();

    console.log('✅ Auth state saved to:', authFile);
}
