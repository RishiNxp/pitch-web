import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import ExcelJS from 'exceljs';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const part = (page: Page, id: string) => page.locator(`[data-object-id="${id}"] .object-body`);
const launch = async (page: Page) => {
  await page.goto('./');
  await button(page, 'Open web editor').click();
  await button(page, 'Skip tutorial').click();
  await expect(page.locator('.sketch-svg')).toBeVisible();
};
const addPulley = async (page: Page, offset: number) => {
  await button(page, 'Add pulley').click();
  const svg = page.locator('.sketch-svg');
  const box = (await svg.boundingBox())!;
  await svg.click({ position: { x: box.width / 2 + offset, y: box.height / 2 } });
};
async function save(page: Page) {
  const file = page.waitForEvent('download');
  await button(page, 'Save file').click();
  return readFile(await (await file).path());
}

test.beforeEach(async ({ page }) => {
  page.on('pageerror', e => { throw e; });
  page.on('response', r => {
    if (r.status() >= 400 && ['script','stylesheet','image','font'].includes(r.request().resourceType())) {
      throw new Error('Asset could not load ' + r.url());
    }
  });
});

test('home offers all architectures, help, and usable controls at narrow widths', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.pitch-mast img')).toHaveJSProperty('complete', true);
  expect(await page.locator('.pitch-mast img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.download-links a')).toHaveCount(3);
  const files = ['Pitch-Windows-x64-Setup.exe', 'Pitch-macOS-arm64.zip', 'Pitch-macOS-x64.zip'];
  for (const [i, file] of files.entries()) {
    const url = new URL((await page.locator('.download-links a').nth(i).getAttribute('href'))!);
    expect(url.origin).toBe('https://github.com');
    const release = i === 0 ? 'pitch-desktop/releases/download/windows-1.3.2' : 'pitch-mac/releases/download/preview-1.3.1';
    expect(url.pathname).toBe('/RishiNxp/' + release + '/' + file);
  }
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 760 });
    const home = page.locator('.web-home');
    await expect(home).toHaveCSS('transition-duration', '0s');
    const overflow = await home.evaluate(el => el.scrollWidth - el.clientWidth);
    expect(overflow, 'Horizontal overflow at ' + width + 'px').toBeLessThanOrEqual(0);
    await button(page, 'Install help').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toContainText('About This Mac');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(button(page, 'Install help')).toBeFocused();
  }
});

test('edit, lock and reopen a real belt, then download its purchase sheet', async ({page}) => {
  await launch(page);
  await addPulley(page, 0);
  await addPulley(page, 240);
  await button(page, 'Create belt').click();
  await part(page, 'P1').click({ force: true });
  await part(page, 'P2').click({ force: true });
  await page.keyboard.press('Enter');
  await expect(page.locator('.workspace-status')).toContainText('BELT ROUTE CLOSED');
  await part(page, 'P2').click({ force: true });
  const count = page.getByLabel('Belt tooth count');
  await count.fill('150');
  await count.press('Enter');
  await expect(button(page, 'Unlock')).toBeVisible();
  await expect(count).toHaveValue('150.000');
  const file = await save(page);
  expect(JSON.parse(file.toString()).sketch.transmission.belts[0].lockedTeeth).toBe(150);
  await page.reload();
  await expect(page.locator('.sketch-svg')).not.toHaveAttribute('width', '0');
  await page.locator('[data-object-id="P2"]').click();
  await expect(count).toHaveValue('150.000');
  await button(page, 'Unlock').click();
  await expect(button(page,'Lock')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles({name: 'belt.json', mimeType: 'application/json', buffer: file});
  await button(page, 'Replace sketch').click();
  await page.locator('[data-object-id=P2]').scrollIntoViewIfNeeded();
  await part(page, 'P2').click({force: true});
  await expect(button(page,'Unlock')).toBeVisible();
  await page.locator('.order-panel summary').click();
  const workbook = page.waitForEvent('download');
  await button(page, 'Download order sheet (.xlsx)').click();
  const book = new ExcelJS.Workbook();
  await book.xlsx.readFile(await (await workbook).path());
  expect(book.getWorksheet('Purchases')!.rowCount).toBeGreaterThan(4);
});

test('practice, back, forward and reload preserve an existing workspace', async ({page}) => {
  await launch(page);
  await addPulley(page, 0);
  await page.getByLabel('Pulley name').fill('Drive shaft');
  await page.getByLabel('Pulley name').press('Enter');
  const saved = JSON.parse((await save(page)).toString());
  await button(page, 'Return to Pitch home').click();
  await expect(button(page, 'Resume layout')).toBeVisible();
  await button(page, 'Guided build').click();
  await expect(page.locator('.practice-guide')).toContainText('Place the driver');
  await expect(part(page, 'P1')).toHaveCount(0);
  await addPulley(page, 0);
  await expect(page.locator('.practice-guide')).toContainText('Place the output');
  await button(page,'Leave practice').click();
  expect(JSON.parse((await save(page)).toString())).toEqual(saved);
  await page.goBack();
  await expect(button(page, 'Resume layout')).toBeVisible();
  await page.goForward();
  await expect(part(page,'P1')).toBeVisible();
  await page.reload();
  expect(JSON.parse((await save(page)).toString()).sketch.pulleys[0].label).toBe('Drive shaft');
  await button(page,'Tips').click();
  await page.getByLabel('Search tips').fill('tolerance');
  await expect(page.getByText('Lock teeth and set tolerance')).toBeVisible();
});

test('a bad file leaves the current layout intact', async ({page}) => {
  await launch(page);
  await addPulley(page, 0);
  const before = await save(page);
  await page.locator('input[type=file]').setInputFiles({name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{')});
  await expect(page.getByText(/valid JSON/i)).toBeVisible();
  expect((await save(page)).equals(before)).toBeTruthy();
});

test('storage disabled still allows editing and JSON export', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {get() {throw new DOMException('Disabled', 'SecurityError');}});
  });
  await launch(page);
  await expect(page.getByText(/Autosave unavailable/)).toBeVisible();
  await addPulley(page, 0);
  expect(JSON.parse((await save(page)).toString()).sketch.pulleys).toHaveLength(1);
});

test('phone layout keeps the canvas, inspector and file buttons accessible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await launch(page);
  await addPulley(page, 0);
  await expect(page.getByLabel('Pulley name')).toBeInViewport();
  await expect(button(page, 'Save file')).toBeInViewport();
  await expect(page.locator('.sketch-svg')).toBeInViewport();
  expect(await page.locator('#root').evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(390);
  await button(page, 'Return to Pitch home').click();
  await expect(button(page,'Resume layout')).toBeVisible();
});

test('a direct editor URL and the download page work without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, type, ...args) {
      return type === 'webgl' ? null : getContext.call(this, type, ...args);
    } as typeof getContext;
  });
  await page.goto('./#editor');
  await expect(page.locator('.sketch-svg')).toBeVisible();
  await button(page, 'Return to Pitch home').click();
  await expect(page.locator('.chrome-traveler img')).toBeVisible();
  await expect(page.locator('.download-links a')).toHaveCount(3);
  await page.setViewportSize({width: 320, height: 980});
  await page.goto('./#downloads');
  await expect(page.locator('.download-links a').last()).toBeInViewport();
  await expect(page.locator('.chrome-traveler img')).toBeVisible();
  expect(await page.locator('.web-home').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
});

test('complete a guided compound drive with a tensioner, dimension, gears and RPM', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 940});
  await page.goto('./');
  await button(page, 'Guided build').click();
  const guide = page.locator('.practice-guide');
  const highlight = page.locator('.practice-light.round');
  async function clickMark(instruction: string) {
    await expect(guide).toContainText(instruction);
    await expect(highlight).toBeVisible();
    const box = (await highlight.boundingBox())!;
    await page.mouse.click(box.x + box.width/2, box.y + box.height/2);
  }
  await button(page, 'Add pulley').click();
  await clickMark('Click the origin');
  await button(page, 'Add pulley').click();
  await clickMark('Click the marked grid point');
  const teeth = page.getByRole('spinbutton', {name: 'Tooth count',exact:true}).or(page.getByRole('textbox',{name:'Tooth count',exact:true}));
  await teeth.fill('40');
  await teeth.press('Enter');
  await button(page, 'Create belt').click();
  await part(page,'P1').click({force:true});
  await part(page,'P2').click({force:true});
  await page.keyboard.press('Enter');
  await clickMark('Inspect the belt');
  await expect(guide).toContainText('Tension the belt');
  await button(page, 'Add tensioner').click();
  await clickMark('Click the marked belt span');
  await expect(guide).toContainText('Right-click the tensioner');
  await page.locator('.sketch-object.idler .object-body').click({button:'right',force:true});
  const name = page.getByLabel('Context tensioner name');
  await name.fill('Take-up');
  await name.press('Enter');
  await button(page, 'Center distance').click();
  await part(page, 'P1').click({force:true});
  await part(page, 'P2').click({force:true});
  await clickMark('Place the measurement');
  await expect(guide).toContainText('Change the shaft spacing');
  const target = (await guide.textContent())!.match(/Type (\d+) mm/);
  expect(target).toBeTruthy();
  await page.locator('.dimension-value').dblclick({force:true});
  await page.locator('.dimension-inline-input').fill(target![1]);
  await page.locator('.dimension-inline-input').press('Enter');
  await expect(guide).toContainText('Build a shared axle');
  await part(page,'P2').click({button:'right',force:true});
  await page.locator('[data-guide=axle-gear]').click();
  await button(page, 'Add gear').click();
  await clickMark('Click the marked open grid');
  await expect(guide).toContainText('Mesh the gears');
  const g1 = (await part(page,'G1').boundingBox())!;
  const g2 = (await part(page,'G2').boundingBox())!;
  const x = g2.x + g2.width/2, y = g2.y + g2.height/2;
  const dx = g1.x + g1.width/2 - x, dy = g1.y + g1.height/2 - y;
  await page.mouse.move(x,y);
  await page.mouse.down();
  for(let i=1; i<=30; i++) {
    await page.mouse.move(x + dx*i/30, y + dy*i/30);
    if(await page.locator('.snap-glow').count()) break;
  }
  await page.mouse.up();
  await expect(guide).toContainText('From geometry to motion');
  await page.locator('.rpm-board summary').first().click();
  await page.getByLabel('Driver RPM').fill('240');
  await page.getByLabel('Driver RPM').press('Enter');
  await button(page,'Play motion').click();
  await expect(button(page,'Stop motion')).toBeVisible();
  await button(page,'Stop motion').click();
  await button(page,'See parts sheet').click();
  if (await guide.getByText('Click the driver pulley').isVisible()) await part(page,'P1').click({force:true});
  await page.locator('.order-panel summary').click();
  await button(page,'Finish tour').click();
  await expect(guide).toContainText('Practice complete');
  await button(page,'Return to workspace').click();
  await expect(page.locator('[data-object-id]')).toHaveCount(0);
});
