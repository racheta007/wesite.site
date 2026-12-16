const quoteTemplate = document.querySelector('#quote-fields');

for (const link of document.querySelectorAll('.plan-body a[href^="https://wa.me/"]')) {
  const form = quoteTemplate.content.querySelector('form').cloneNode(true);
  const service = link.closest('details').querySelector('summary strong').textContent;
  const address = link.href;

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const date = data.get('date');
    const message = [
      'Olá, Mía!',
      'Gostava de pedir um orçamento para o serviço «' + service + '».',
      data.get('idea').trim()
    ];
    if (date) message.push('Data pretendida: ' + date.split('-').reverse().join('/'));
    const chat = new URL(address);
    chat.searchParams.set('text', message.join('\n\n'));
    window.location.href = chat.href;
  });
  link.replaceWith(form);
}
