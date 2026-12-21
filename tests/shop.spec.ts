import { test as base, expect, type Page } from '@playwright/test'
import { business } from '../src/config/business'

const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (err) => errors.push(err.message))
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text())
      })
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
      })
      await use(errors)
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

async function start(page: Page) {
  await page.goto('./')
  await expect(page.locator('h1')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}
async function bounds(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0)
  const dialog = page.locator('dialog')
  if (await dialog.count()) {
    const rect = await dialog.boundingBox()
    expect(rect!.x).toBeGreaterThanOrEqual(-1)
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1)
    expect(rect!.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1)
    expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  }
}
for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test('Адаптивность и кнопки • ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 360 ? 568 : width < 1000 ? 812 : 900 })
    await start(page)
    await bounds(page)
    await expect(page.locator('.poster')).toBeVisible()
    await page.getByRole('button', { name: 'Включить звук' }).click()
    await page.getByRole('button', { name: 'Выключить звук' }).click()
    if (width < 980) {
      await page.locator('.menu-trigger').click()
      await expect(page.locator('nav.mobile')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.locator('nav.mobile')).toBeHidden()
      await page.locator('.menu-trigger').click()
    }
    await page.getByRole('link', { name: 'Подарочные наборы', exact: true }).click()
    await expect(page.locator('.product')).toHaveCount(3)
    await expect(page.locator('nav.mobile')).toBeHidden()
    await page.locator('#catalog .chips button').first().click()
    await page.locator('.product-open').last().click()
    await bounds(page)
    await page.locator('dialog details summary').click()
    await page.locator('dialog .primary').click()
    await expect(page.locator('.line')).toHaveCount(1)
    await bounds(page)
    await page.locator('.drawer .primary').click()
    await expect(page.locator('dialog textarea')).toHaveValue(/2.990/)
    await bounds(page)
    await page.locator('.back').click()
    await page.locator('.delete').click()
    await page.locator('.empty button').click()
    await expect(page.locator('dialog')).toHaveCount(0)
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = 'eager'
          return i.decode()
        }),
      )
    })
    await expect(page.locator('.product img')).toHaveCount(6)
    await page.locator('footer .round').click()
    await expect(page.locator('h1')).toBeInViewport()
    await page.locator('.cta .primary').click()
    await expect(page.locator('.product')).toHaveCount(3)
    await page.locator('header .brand').click()
    await page.locator('.cta .secondary').click()
    await expect(page.locator('.product')).toHaveCount(6)
    await bounds(page)
  })
}
test('Поиск, сортировка, категории и фото', async ({ page }) => {
  await start(page)
  const items = page.locator('.product')
  const chips = page.locator('#catalog .chips button')
  for (const [i, count] of [6, 3, 1, 1, 1, 1].entries()) {
    await chips.nth(i).click()
    await expect(items).toHaveCount(count)
  }
  await chips.first().click()
  await page.locator('.search input').fill('ёЛочкИ')
  await expect(items).toHaveCount(1)
  await page.locator('.search button').click()
  await page.locator('.search input').fill('бисквит')
  await expect(items).toHaveCount(1)
  await page.locator('.search input').fill('нет такого товара')
  await page.getByText('Сбросить фильтры').click()
  await expect(items).toHaveCount(6)
  await page.locator('.sort select').selectOption('desc')
  await expect(items.first()).toContainText('Премиальный')
  await page.locator('.sort select').selectOption('asc')
  await expect(items.first()).toContainText('Имбирные')
  await page.locator('.sort select').selectOption('default')
  for (const [i, p] of business.products.entries()) {
    const button = items.nth(i).locator('.product-open')
    await button.click()
    await expect(page.locator('dialog h2')).toHaveText(p.name)
    await expect(page.locator('.close')).toBeFocused()
    if (i % 3 === 0) await page.keyboard.press('Escape')
    if (i % 3 === 1) await page.mouse.click(10, 10)
    if (i % 3 === 2) await page.locator('.close').click()
    await expect(button).toBeFocused()
  }
})
test('Персонализация, восстановление, сумма, копирование и очистка', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read'])
  await start(page)
  for (const pack of [0, 1, 1]) {
    await page.locator('.product-open').first().click()
    await page.locator('dialog select').selectOption({ index: pack })
    await page.locator('dialog textarea').fill(pack ? 'Зимнего настроения' : 'С праздником')
    await page.locator('dialog .quantity button').last().click()
    await expect(page.locator('dialog strong')).toHaveText('1 380 ₽')
    await page.locator('dialog .primary').click()
    await page.locator('.continue').click()
  }
  await page.locator('.product .pill').first().click()
  await expect(page.locator('.line')).toHaveCount(3)
  await page.keyboard.press('Escape')
  await page.reload()
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('Зимнего')
  await expect(page.locator('.bag span')).toHaveText('7')
  await page.locator('.bag').click()
  await expect(page.locator('.line')).toHaveCount(3)
  await expect(page.locator('.line').nth(1)).toContainText('Зимнего настроения')
  await expect(page.locator('.line').nth(1).locator('.quantity span')).toHaveText('4')
  await page.locator('.line .quantity button').first().click()
  await expect(page.locator('.line .quantity button').first()).toBeDisabled()
  await page.locator('.line .quantity button').nth(1).click()
  await page.locator('.line .delete').last().click()
  await page.getByLabel('Самовывоз').check()
  await expect(page.locator('.basket strong')).toHaveText('4 140 ₽')
  await page.locator('.drawer .primary').click()
  const text = await page.locator('.summary textarea').inputValue()
  for (const value of [
    'Самовывоз',
    'С праздником',
    'Зимнего настроения',
    'Крафтовая коробка',
    'Красная коробка с лентой',
    '4 140 ₽',
  ])
    expect(text).toContain(value)
  await expect(page.locator('.summary a')).toHaveCount(0)
  await page.locator('.summary .primary').click()
  await expect(page.getByRole('status')).toHaveText('Скопировано')
  const clipboard = await page.evaluate(() => navigator.clipboard.readText())
  expect(clipboard.replaceAll('\r\n', '\n')).toBe(text)
  await page.locator('.back').click()
  await page.getByText('Очистить корзину').click()
  await page.getByText('Отмена').click()
  await page.getByText('Очистить корзину').click()
  await page.getByText('Да, удалить').click()
  await expect(page.locator('.empty h3')).toHaveText('Корзина пуста')
  await page.reload()
  await expect(page.locator('.bag span')).toHaveText('0')
})
test('Сертификаты, FAQ и навигация', async ({ page }) => {
  await start(page)
  for (let i = 0; i < 3; i++) {
    await page.locator('#certificates .chips button').nth(i).click()
    await page.locator('.certificate .primary').click()
    await expect(page.locator('.line')).toHaveCount(i + 1)
    await page.keyboard.press('Escape')
  }
  await page.locator('.bag').click()
  await expect(page.locator('.basket strong')).toHaveText('6 000 ₽')
  await page.mouse.click(5, 20)
  await page.getByRole('link', { name: 'Доставка' }).click()
  await expect(page.locator('#delivery')).toBeInViewport()
  for (const row of await page.locator('#faq details').all()) {
    await row.locator('summary').click()
    await expect(row.locator('p')).toBeVisible()
    await row.locator('summary').click()
  }
  await page.getByRole('link', { name: 'Контакты' }).click()
  await expect(page.locator('footer')).toBeInViewport()
  await page.getByRole('link', { name: 'Главная', exact: true }).click()
  await expect(page.locator('h1')).toBeInViewport()
})
test('Дедлайн не перезапускается', async ({ page }) => {
  const end = Date.parse(business.deadline)
  await page.clock.install({ time: new Date(end - 60000) })
  await start(page)
  await expect(page.getByRole('timer')).toBeVisible()
  await page.clock.fastForward(65000)
  await expect(page.getByText('Приём заказов завершён')).toBeVisible()
  await expect(page.getByRole('timer')).toHaveCount(0)
  await page.reload()
  await expect(page.getByText('Приём заказов завершён')).toBeVisible()
})
test('Некорректное хранилище и пересчёт цен', async ({ page }) => {
  await page.addInitScript(
    (key) =>
      localStorage.setItem(
        key,
        JSON.stringify([
          { id: 'gingerbread', pack: 'Крафтовая коробка', qty: -3, key: 'a' },
          { id: 'gingerbread', pack: 'Крафтовая коробка', qty: 1, key: 'b', price: -100 },
          { id: 'missing', qty: 5, key: 'c' },
        ]),
      ),
    'christmas-cart-v1:' + business.name,
  )
  await start(page)
  await page.locator('.bag').click()
  await expect(page.locator('.line')).toHaveCount(1)
  await expect(page.locator('dialog strong')).toHaveText('690 ₽')
})
test.describe('Графика', () => {
  test.use({ reducedMotion: 'no-preference' })
  test('Открытие без поддержки WebGL', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null
    })
    await start(page)
    await page.locator('.hint button').click()
    await expect(page.locator('.poster')).toHaveAttribute('src', /open.webp/)
    await page.locator('.poster').evaluate((el: HTMLImageElement) => el.decode())
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.locator('.hint button').click()
    await expect(page.locator('.poster')).toHaveAttribute('src', /closed.webp/)
  })
  test('Интерактивная 3D-сцена, сброс и каталог', async ({ page }) => {
    await start(page)
    await expect(page.locator('.stage')).toHaveAttribute('data-mode', '3d', { timeout: 30000 })
    const closed = await page.locator('canvas').screenshot()
    await page.locator('.box-hit').click()
    await page.waitForTimeout(2100)
    const opened = await page.locator('canvas').screenshot()
    expect(closed.equals(opened)).toBeFalsy()
    await expect(page.locator('.hint a')).toBeVisible()
    await page.locator('.box-hit').click()
    await expect(page.locator('.box-hit')).toHaveAttribute('aria-pressed', 'false')
    await page.waitForTimeout(1600)
    await page.locator('.hint button').click()
    await page.locator('.hint a').click()
    await expect(page.locator('#catalog h2')).toBeInViewport()
  })
})
test.describe('Сенсорный экран', () => {
  test.use({
    reducedMotion: 'no-preference',
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  })
  test('Касание запускает объёмное открытие', async ({ page }) => {
    await start(page)
    await page.waitForTimeout(450)
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.locator('.box-hit').tap()
    await expect(page.locator('.stage')).toHaveAttribute('data-mode', '3d')
    await expect(page.locator('.box-hit')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.hint a')).toBeVisible()
    await bounds(page)
    await page.locator('.hint button').tap()
    await expect(page.locator('.box-hit')).toHaveAttribute('aria-pressed', 'false')
  })
})
