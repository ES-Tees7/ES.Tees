(function () {
  const form = document.getElementById('es-order-form');
  const statusEl = document.getElementById('es-form-status');
  if (!form || !statusEl) return;

  function apiUrl(path) {
    const base = String(window.ES_TEES_API_BASE || '').replace(/\/$/, '');
    if (!base) {
      throw new Error('API URL is not configured. Set ES_TEES_API_BASE in js/api-config.js');
    }
    return base + path;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    statusEl.textContent = 'Submitting…';
    statusEl.className = 'form-status';

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;

    try {
      const body = new FormData(form);
      const response = await fetch(apiUrl('/api/orders.php'), {
        method: 'POST',
        body,
      });

      let payload = {};
      try {
        payload = await response.json();
      } catch (_) {
        throw new Error('Server did not return JSON. Check the API URL in js/api-config.js');
      }

      if (!response.ok || !payload.success) {
        const message = payload.errors?.join(' ') || payload.error || 'Could not submit order.';
        throw new Error(message);
      }

      statusEl.textContent = `Order #${payload.data.id} received. Thanks, ${payload.data.full_name}! We'll be in touch.`;
      statusEl.className = 'form-status ok';
      form.reset();
      form.quantity.value = '10';
    } catch (err) {
      statusEl.textContent = err.message || 'Could not submit order.';
      statusEl.className = 'form-status err';
    } finally {
      button.disabled = false;
    }
  });
})();
