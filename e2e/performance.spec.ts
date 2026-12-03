import { test, expect } from '@playwright/test';

test.describe('Rendimiento frontend: smoke de navegación', () => {
  test('la pantalla de login carga dentro del presupuesto', async ({ page }) => {
    const response = await page.goto('/login');

    expect(response, 'la navegación debe recibir una respuesta').not.toBeNull();
    expect(response!.status()).toBe(200);

    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
        loadEventMs: Math.round(navigation.loadEventEnd),
        responseStartMs: Math.round(navigation.responseStart),
      };
    });

    // Smoke de navegador, no prueba de carga/concurrencia. Ajustar presupuestos
    // solo después de comparar ejecuciones en el mismo runner.
    expect(metrics.domContentLoadedMs).toBeGreaterThan(0);
    expect(metrics.domContentLoadedMs).toBeLessThan(5000);
    expect(metrics.loadEventMs).toBeGreaterThan(0);
    expect(metrics.loadEventMs).toBeLessThan(8000);

    await test.info().attach('frontend-navigation-metrics.json', {
      body: JSON.stringify(metrics, null, 2),
      contentType: 'application/json',
    });
  });
});
