/* English and Spanish text for the customer pages. English text in the HTML is the default;
   this file stores both so the switch works without reloading. */
(function () {
  const ES = {
    preview: 'Vista previa del sitio por Studio 1801. Los pedidos hechos aquí se quedan en este dispositivo y no se envían a la panadería.',
    previewLink: 'Ver el panel de la dueña',
    navMenu: 'Menú', navFountains: 'Fuentes', navTrack: 'Ver mi pedido', yourOrder: 'Tu pedido',
    heroEm: 'panadería',
    heroP: 'Pasteles, cupcakes y fuentes de un horno familiar en Dallas-Fort Worth. Escoge lo que quieres, elige tu fecha y te confirmamos por mensaje.',
    nextOpen: 'Próxima fecha libre', startOrder: 'Hacer un pedido', haveOrder: 'Ya hice un pedido',
    howLabel: 'Cómo pedir', howH: 'Cuatro pasos a tu mesa.',
    s1b: 'Escoge tus antojos', s1p: 'Agrega pasteles, cupcakes, extras o una fuente del menú.',
    s2b: 'Elige una fecha', s2p: 'El calendario solo muestra los días que la cocina todavía puede tomar.',
    s3b: 'Cuéntanos tu idea', s3p: 'Sabor, colores, un nombre en el pastel y una foto si tienes.',
    s4b: 'Apártalo con un anticipo', s4p: 'Te confirmamos por mensaje. El anticipo aparta tu fecha y el resto se paga al recoger.',
    menuH: 'El menú.',
    menuNote: 'Precios del menú publicado de la panadería. "Desde" es el tamaño más chico y el precio final sube con el tamaño o la cantidad. Confirmamos cada total por mensaje antes de pagar.',
    menuOrig: 'Ver el menú original',
    fLabel: 'Para fiestas y quinceañeras', fChoc: 'Chocolate.', fCham: 'Chamoy.',
    fP: 'Una fuente para la mesa de postres, con fruta surtida, pretzels y bombones. Llevamos una fuente a una fiesta por día, así que las fechas se apartan por orden de llegada.',
    fChocBtn: 'Fuente de chocolate', fChamBtn: 'Fuente de chamoy', fNext: 'Próxima fecha libre para fuente', onePerDay: '1 al día',
    cH: '¿Ya lo imaginaste?',
    cP: 'Los pasteles de capas, temáticos, con foto y de personaje se hacen a tu idea. Dinos la ocasión, el sabor y los colores, agrega una foto de inspiración y te respondemos con el precio final.',
    cBtn: 'Diseñar un pastel',
    qH: 'Bueno saber.',
    q1: '¿Con cuánto tiempo debo pedir?', a1: 'El calendario abre unos días adelante para que cada pastel tenga el tiempo que necesita. Los días llenos o cerrados no se pueden escoger.',
    q2: '¿Cuándo pago?', a2: 'No se cobra nada en línea. Cuando confirmamos tu pedido por mensaje, un anticipo aparta tu fecha y el resto se paga al recoger o al entregar.',
    q3: '¿Hacen entregas?', a3: 'Se puede recoger o pedir entrega. Escoge entrega al pedir y te confirmamos la zona y el costo por mensaje.',
    q4: '¿Puedo escoger mi sabor?', a4: 'Sí. Puedes pedir el sabor del pastel y de los cupcakes. Escríbelo en tu pedido y te decimos si se puede.',
    q5: '¿Y las alergias?', a5: 'Es una cocina de casa. Avísanos de cualquier alergia al pedir para hablarlo antes de hornear. No podemos prometer que algo esté libre de alérgenos.',
    fSay: 'Escríbenos', fFollow: 'Síguenos', fOrders: 'Pedidos', fCottage: 'Panadería casera en Dallas-Fort Worth, Texas.', terms: 'Términos', privacy: 'Privacidad',
    st1: 'Productos', st2: 'Fecha', st3: 'Datos', st4: 'Listo', close: 'Cerrar',
    /* dynamic */
    cakes: 'Pasteles', cupcakes: 'Cupcakes y galletas', bundles: 'Paquetes', extras: 'Extras', fountains: 'Fuentes',
    from: 'desde', soldOut: 'Agotado', add: 'Agregar', items: 'productos',
    spotsLeft: (n, c) => n + ' de ' + c + ' lugares libres ese día', noDates: 'Sin fechas en las próximas semanas',
    emptyBag: 'Tu pedido está vacío. Agrega algo del menú para empezar.', toMenu: 'Ir al menú',
    estimate: 'Total estimado', deposit: 'Anticipo para apartar', balance: 'Resto al recoger',
    fromNote: 'Algunos precios son "desde". Confirmamos el total final por mensaje.',
    chooseDate: 'Escoge el día', next: 'Siguiente', back: 'Atrás',
    full: 'lleno', closed: 'cerrado', soon: 'muy pronto', left: 'libres', fLeft: 'fuente libre', fFull: 'fuente apartada',
    legend: 'Los días grises están llenos, cerrados o muy pronto para hornear.',
    pickDay: 'Escoge un día para continuar.', time: 'Hora', morning: 'Mañana (9 a 12)', afternoon: 'Tarde (12 a 4)', evening: 'Noche (4 a 7)',
    howGet: 'Cómo lo recibes', pickup: 'Recoger', delivery: 'Entrega', address: 'Dirección o zona de entrega',
    yourInfo: 'Tus datos', name: 'Nombre', phone: 'Teléfono para mensajes', email: 'Correo (opcional)',
    cakeDetails: 'Sobre tu pastel', occasion: 'Ocasión', occasionPh: 'Ej. Mia cumple 8', flavor: 'Sabor', flavorPh: 'Ej. tres leches, fresa',
    colors: 'Colores o tema', colorsPh: 'Ej. rosa y dorado, mariposas', writing: 'Texto en el pastel', photo: 'Foto de inspiración',
    photoAdd: 'Agregar una foto (opcional)', photoChange: 'Cambiar foto', notes: 'Algo más que debamos saber', notesPh: 'Alergias, número de invitados, ideas',
    allergyOk: 'Entiendo que es una cocina de casa y que debo avisar de cualquier alergia.',
    agree: 'Acepto los términos de la panadería.', placeOrder: 'Enviar pedido', fix: 'Revisa los campos marcados.',
    req: 'Requerido', badPhone: 'Escribe un teléfono de 10 dígitos.', needAddress: 'Escribe la zona de entrega.',
    doneH: '¡Pedido recibido!', orderNo: 'Pedido No.', received: 'Recibido',
    doneP: 'Te mandamos mensaje para confirmar los detalles y el total. Tu fecha queda apartada cuando pagas el anticipo.',
    date: 'Fecha', total: 'Total estimado', depositDue: 'Anticipo', payHow: 'Cómo pagar', track: 'Ver mi pedido', keepShopping: 'Seguir viendo',
    saveNo: 'Guarda tu número de pedido para revisar el estado.', addedTo: 'agregado a tu pedido', fountainNote: 'Una fuente por día.'
  };
  const EN = {
    yourOrder: 'Your order', terms: 'Terms',
    cakes: 'Cakes', cupcakes: 'Cupcakes and cookies', bundles: 'Bundles', extras: 'Extras', fountains: 'Fountains',
    from: 'from', soldOut: 'Sold out', add: 'Add', items: 'items',
    spotsLeft: (n, c) => n + ' of ' + c + ' spots left that day', noDates: 'No dates in the next few weeks',
    emptyBag: 'Your order is empty. Add something from the menu to start.', toMenu: 'Go to the menu',
    estimate: 'Estimated total', deposit: 'Deposit to hold your date', balance: 'Balance at pick up',
    fromNote: 'Some prices are "from" prices. We confirm the final total by text.',
    chooseDate: 'Choose your day', next: 'Next', back: 'Back',
    full: 'full', closed: 'closed', soon: 'too soon', left: 'left', fLeft: 'fountain open', fFull: 'fountain booked',
    legend: 'Grey days are full, closed or too soon to bake.',
    pickDay: 'Pick a day to continue.', time: 'Time', morning: 'Morning (9 to 12)', afternoon: 'Afternoon (12 to 4)', evening: 'Evening (4 to 7)',
    howGet: 'How you get it', pickup: 'Pick up', delivery: 'Delivery', address: 'Delivery address or area',
    yourInfo: 'Your details', name: 'Name', phone: 'Phone for texts', email: 'Email (optional)',
    cakeDetails: 'About your cake', occasion: 'Occasion', occasionPh: 'e.g. Mia turns 8', flavor: 'Flavor', flavorPh: 'e.g. tres leches, strawberry',
    colors: 'Colors or theme', colorsPh: 'e.g. pink and gold, butterflies', writing: 'Writing on the cake', photo: 'Inspiration photo',
    photoAdd: 'Add a photo (optional)', photoChange: 'Change photo', notes: 'Anything else we should know', notesPh: 'Allergies, number of guests, ideas',
    allergyOk: 'I understand this is a home kitchen and I will mention any allergy.',
    agree: 'I agree to the bakery terms.', placeOrder: 'Send my order', fix: 'Please check the marked fields.',
    req: 'Required', badPhone: 'Enter a 10 digit phone number.', needAddress: 'Enter the delivery area.',
    doneH: 'Order received!', orderNo: 'Order No.', received: 'Received',
    doneP: 'We will text you to confirm the details and the total. Your date is held once the deposit is paid.',
    date: 'Date', total: 'Estimated total', depositDue: 'Deposit', payHow: 'How to pay', track: 'Track my order', keepShopping: 'Keep browsing',
    saveNo: 'Save your order number to check its status.', addedTo: 'added to your order', fountainNote: 'One fountain a day.'
  };
  let lang = 'en';
  try { lang = localStorage.getItem('fc-lang') || ((navigator.language || '').startsWith('es') ? 'es' : 'en'); } catch (e) {}
  const defaults = {};
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (!(k in defaults)) defaults[k] = el.textContent;
      el.textContent = lang === 'es' && ES[k] ? ES[k] : defaults[k];
    });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }
  function set(l) { lang = l; try { localStorage.setItem('fc-lang', l); } catch (e) {} apply(); document.dispatchEvent(new CustomEvent('fc:lang')); }
  window.T = k => { const d = lang === 'es' ? ES : EN; return d[k] != null ? d[k] : (EN[k] != null ? EN[k] : k); };
  window.LANG = () => lang;
  document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) set(b.dataset.lang); });
  document.addEventListener('DOMContentLoaded', apply);
  if (document.readyState !== 'loading') apply();
})();
