import type { Language } from '../domain/types';

export type { Language } from '../domain/types';

export const LANGUAGES = [
  { code: 'en', value: 'en', label: 'English' },
  { code: 'hi', value: 'hi', label: 'हिन्दी' },
  { code: 'es', value: 'es', label: 'Español' },
] as const satisfies readonly {
  code: Language;
  value: Language;
  label: string;
}[];

type Translation = Readonly<{
  hi: string;
  es: string;
}>;

export const MESSAGE_CATALOGUE = {
  Ledgerly: { hi: 'Ledgerly', es: 'Ledgerly' },
  LEDGERLY: { hi: 'LEDGERLY', es: 'LEDGERLY' },
  Overview: { hi: 'अवलोकन', es: 'Resumen' },
  Documents: { hi: 'दस्तावेज़', es: 'Documentos' },
  Clients: { hi: 'ग्राहक', es: 'Clientes' },
  Settings: { hi: 'सेटिंग्स', es: 'Configuración' },
  Document: { hi: 'दस्तावेज़', es: 'Documento' },
  Client: { hi: 'ग्राहक', es: 'Cliente' },
  'Catalog item': { hi: 'कैटलॉग आइटम', es: 'Artículo del catálogo' },
  'Not found': { hi: 'नहीं मिला', es: 'No encontrado' },
  'Service catalog': { hi: 'सेवा कैटलॉग', es: 'Catálogo de servicios' },
  'Backup and restore': { hi: 'बैकअप और पुनर्स्थापना', es: 'Copia de seguridad y restauración' },
  Invoice: { hi: 'चालान', es: 'Factura' },
  Estimate: { hi: 'अनुमान', es: 'Presupuesto' },
  INVOICE: { hi: 'चालान', es: 'FACTURA' },
  ESTIMATE: { hi: 'अनुमान', es: 'PRESUPUESTO' },
  Invoices: { hi: 'चालान', es: 'Facturas' },
  Estimates: { hi: 'अनुमान', es: 'Presupuestos' },
  invoice: { hi: 'चालान', es: 'factura' },
  estimate: { hi: 'अनुमान', es: 'presupuesto' },
  Draft: { hi: 'ड्राफ़्ट', es: 'Borrador' },
  Issued: { hi: 'जारी', es: 'Emitido' },
  Paid: { hi: 'भुगतान किया गया', es: 'Pagado' },
  Overdue: { hi: 'अतिदेय', es: 'Vencido' },
  Void: { hi: 'रद्द', es: 'Anulado' },
  draft: { hi: 'ड्राफ़्ट', es: 'borrador' },
  issued: { hi: 'जारी', es: 'emitido' },
  paid: { hi: 'भुगतान किया गया', es: 'pagado' },
  overdue: { hi: 'अतिदेय', es: 'vencido' },
  void: { hi: 'रद्द', es: 'anulado' },
  archived: { hi: 'संग्रहित', es: 'archivado' },
  Active: { hi: 'सक्रिय', es: 'Activos' },
  All: { hi: 'सभी', es: 'Todos' },
  'Any status': { hi: 'कोई भी स्थिति', es: 'Cualquier estado' },
  New: { hi: 'नया', es: 'Nuevo' },
  Edit: { hi: 'संपादित करें', es: 'Editar' },
  Delete: { hi: 'हटाएँ', es: 'Eliminar' },
  Cancel: { hi: 'रद्द करें', es: 'Cancelar' },
  Close: { hi: 'बंद करें', es: 'Cerrar' },
  Restore: { hi: 'पुनर्स्थापित करें', es: 'Restaurar' },
  Export: { hi: 'निर्यात', es: 'Exportar' },
  Actions: { hi: 'कार्रवाइयाँ', es: 'Acciones' },
  Manage: { hi: 'प्रबंधन', es: 'Gestionar' },
  Data: { hi: 'डेटा', es: 'Datos' },
  Appearance: { hi: 'दिखावट', es: 'Apariencia' },
  Theme: { hi: 'थीम', es: 'Tema' },
  Language: { hi: 'भाषा', es: 'Idioma' },
  'App and PDF language': { hi: 'ऐप और PDF की भाषा', es: 'Idioma de la aplicación y del PDF' },
  'English is the default. Your choice is saved on this device and included in backups.': {
    hi: 'अंग्रेज़ी डिफ़ॉल्ट है। आपकी पसंद इस डिवाइस पर सहेजी जाती है और बैकअप में शामिल होती है।',
    es: 'El inglés es el idioma predeterminado. Tu elección se guarda en este dispositivo y se incluye en las copias de seguridad.',
  },
  System: { hi: 'सिस्टम', es: 'Sistema' },
  Light: { hi: 'हल्का', es: 'Claro' },
  Dark: { hi: 'गहरा', es: 'Oscuro' },
  Classic: { hi: 'क्लासिक', es: 'Clásico' },
  Modern: { hi: 'आधुनिक', es: 'Moderno' },
  Item: { hi: 'आइटम', es: 'Artículo' },
  Contact: { hi: 'संपर्क', es: 'Contacto' },
  Name: { hi: 'नाम', es: 'Nombre' },
  Email: { hi: 'ईमेल', es: 'Correo electrónico' },
  Phone: { hi: 'फ़ोन', es: 'Teléfono' },
  Address: { hi: 'पता', es: 'Dirección' },
  Description: { hi: 'विवरण', es: 'Descripción' },
  Quantity: { hi: 'मात्रा', es: 'Cantidad' },
  'Unit price': { hi: 'इकाई मूल्य', es: 'Precio unitario' },
  Amount: { hi: 'राशि', es: 'Importe' },
  Subtotal: { hi: 'उप-योग', es: 'Subtotal' },
  Discount: { hi: 'छूट', es: 'Descuento' },
  Tax: { hi: 'कर', es: 'Impuesto' },
  'Taxable amount': { hi: 'कर-योग्य राशि', es: 'Importe imponible' },
  Total: { hi: 'कुल', es: 'Total' },
  'Total due': { hi: 'कुल देय', es: 'Total adeudado' },
  'Estimate total': { hi: 'अनुमान का कुल', es: 'Total del presupuesto' },
  Notes: { hi: 'टिप्पणियाँ', es: 'Notas' },
  Currency: { hi: 'मुद्रा', es: 'Moneda' },
  Details: { hi: 'विवरण', es: 'Detalles' },
  Summary: { hi: 'सारांश', es: 'Resumen' },
  Layout: { hi: 'लेआउट', es: 'Diseño' },
  'PDF layout': { hi: 'PDF लेआउट', es: 'Diseño del PDF' },
  'Line items': { hi: 'लाइन आइटम', es: 'Partidas' },
  Business: { hi: 'व्यवसाय', es: 'Empresa' },
  File: { hi: 'फ़ाइल', es: 'Archivo' },
  Contents: { hi: 'सामग्री', es: 'Contenido' },
  Currencies: { hi: 'मुद्राएँ', es: 'Monedas' },
  'Saved at': { hi: 'सहेजने का समय', es: 'Guardado el' },
  'Issue date': { hi: 'जारी करने की तिथि', es: 'Fecha de emisión' },
  'Due date': { hi: 'देय तिथि', es: 'Fecha de vencimiento' },
  'Valid until': { hi: 'तक मान्य', es: 'Válido hasta' },
  'YYYY-MM-DD': { hi: 'YYYY-MM-DD', es: 'YYYY-MM-DD' },
  'Billed to': { hi: 'बिल प्राप्तकर्ता', es: 'Facturado a' },
  'Prepared for': { hi: 'इनके लिए तैयार', es: 'Preparado para' },
  From: { hi: 'प्रेषक', es: 'De' },
  Dates: { hi: 'तिथियाँ', es: 'Fechas' },
  Numbering: { hi: 'क्रमांकन', es: 'Numeración' },
  Status: { hi: 'स्थिति', es: 'Estado' },
  DRAFT: { hi: 'ड्राफ़्ट', es: 'BORRADOR' },
  Jan: { hi: 'जन॰', es: 'ene' },
  Feb: { hi: 'फ़र॰', es: 'feb' },
  Mar: { hi: 'मार्च', es: 'mar' },
  Apr: { hi: 'अप्रै॰', es: 'abr' },
  May: { hi: 'मई', es: 'may' },
  Jun: { hi: 'जून', es: 'jun' },
  Jul: { hi: 'जुल॰', es: 'jul' },
  Aug: { hi: 'अग॰', es: 'ago' },
  Sep: { hi: 'सित॰', es: 'sept' },
  Oct: { hi: 'अक्तू॰', es: 'oct' },
  Nov: { hi: 'नव॰', es: 'nov' },
  Dec: { hi: 'दिस॰', es: 'dic' },

  'Add item': { hi: 'आइटम जोड़ें', es: 'Añadir artículo' },
  'Your catalog is empty': { hi: 'आपका कैटलॉग खाली है', es: 'Tu catálogo está vacío' },
  'Save the services you bill most often so you can add them to a document in one tap.': {
    hi: 'जिन सेवाओं का आप अक्सर बिल बनाते हैं, उन्हें सहेजें ताकि एक टैप में दस्तावेज़ में जोड़ सकें।',
    es: 'Guarda los servicios que facturas con más frecuencia para añadirlos a un documento con un toque.',
  },
  'Add your first item': { hi: 'अपना पहला आइटम जोड़ें', es: 'Añade tu primer artículo' },
  'No description': { hi: 'कोई विवरण नहीं', es: 'Sin descripción' },
  'Add client': { hi: 'ग्राहक जोड़ें', es: 'Añadir cliente' },
  'Search clients by name, email, phone or address': {
    hi: 'नाम, ईमेल, फ़ोन या पते से ग्राहक खोजें',
    es: 'Buscar clientes por nombre, correo, teléfono o dirección',
  },
  'Search clients': { hi: 'ग्राहक खोजें', es: 'Buscar clientes' },
  'Show archived clients': { hi: 'संग्रहित ग्राहक दिखाएँ', es: 'Mostrar clientes archivados' },
  'No clients yet': { hi: 'अभी कोई ग्राहक नहीं है', es: 'Aún no hay clientes' },
  'No matches': { hi: 'कोई मिलान नहीं', es: 'Sin coincidencias' },
  'Add a client once and reuse their details on every document.': {
    hi: 'ग्राहक को एक बार जोड़ें और हर दस्तावेज़ में उनका विवरण फिर से उपयोग करें।',
    es: 'Añade un cliente una vez y reutiliza sus datos en cada documento.',
  },
  'No client matches that search.': {
    hi: 'इस खोज से कोई ग्राहक मेल नहीं खाता।',
    es: 'Ningún cliente coincide con esa búsqueda.',
  },
  'Add your first client': { hi: 'अपना पहला ग्राहक जोड़ें', es: 'Añade tu primer cliente' },
  'Clear search': { hi: 'खोज साफ़ करें', es: 'Borrar búsqueda' },
  'No contact details': { hi: 'कोई संपर्क विवरण नहीं', es: 'Sin datos de contacto' },
  Archived: { hi: 'संग्रहित', es: 'Archivado' },
  docs: { hi: 'दस्तावेज़', es: 'docs.' },
  'Search documents by number, client, note or line item': {
    hi: 'नंबर, ग्राहक, टिप्पणी या लाइन आइटम से दस्तावेज़ खोजें',
    es: 'Buscar documentos por número, cliente, nota o partida',
  },
  'Search number, client or item': {
    hi: 'नंबर, ग्राहक या आइटम खोजें',
    es: 'Buscar número, cliente o artículo',
  },
  'Filter by document type': { hi: 'दस्तावेज़ के प्रकार से फ़िल्टर करें', es: 'Filtrar por tipo de documento' },
  'Filter by status': { hi: 'स्थिति से फ़िल्टर करें', es: 'Filtrar por estado' },
  'Clear filters': { hi: 'फ़िल्टर साफ़ करें', es: 'Borrar filtros' },
  'No documents yet': { hi: 'अभी कोई दस्तावेज़ नहीं है', es: 'Aún no hay documentos' },
  'Create your first estimate or invoice. Everything stays on this device.': {
    hi: 'अपना पहला अनुमान या चालान बनाएँ। सब कुछ इसी डिवाइस पर रहता है।',
    es: 'Crea tu primer presupuesto o factura. Todo permanece en este dispositivo.',
  },
  'Create an invoice': { hi: 'चालान बनाएँ', es: 'Crear una factura' },
  'No document matches this search and filter combination.': {
    hi: 'इस खोज और फ़िल्टर संयोजन से कोई दस्तावेज़ मेल नहीं खाता।',
    es: 'Ningún documento coincide con esta combinación de búsqueda y filtros.',
  },

  'Please fix the highlighted fields.': {
    hi: 'कृपया चिह्नित फ़ील्ड ठीक करें।',
    es: 'Corrige los campos resaltados.',
  },
  'Item not found': { hi: 'आइटम नहीं मिला', es: 'Artículo no encontrado' },
  'Client not found': { hi: 'ग्राहक नहीं मिला', es: 'Cliente no encontrado' },
  'Document not found': { hi: 'दस्तावेज़ नहीं मिला', es: 'Documento no encontrado' },
  'It may have been deleted.': { hi: 'संभव है कि इसे हटा दिया गया हो।', es: 'Puede que se haya eliminado.' },
  'Back to catalog': { hi: 'कैटलॉग पर वापस जाएँ', es: 'Volver al catálogo' },
  'Back to clients': { hi: 'ग्राहकों पर वापस जाएँ', es: 'Volver a clientes' },
  'Back to documents': { hi: 'दस्तावेज़ों पर वापस जाएँ', es: 'Volver a documentos' },
  'Back to document': { hi: 'दस्तावेज़ पर वापस जाएँ', es: 'Volver al documento' },
  'Back to settings': { hi: 'सेटिंग्स पर वापस जाएँ', es: 'Volver a configuración' },
  'Save item': { hi: 'आइटम सहेजें', es: 'Guardar artículo' },
  'Save client': { hi: 'ग्राहक सहेजें', es: 'Guardar cliente' },
  'Save profile': { hi: 'प्रोफ़ाइल सहेजें', es: 'Guardar perfil' },
  'Save draft': { hi: 'ड्राफ़्ट सहेजें', es: 'Guardar borrador' },
  'New catalog item': { hi: 'नया कैटलॉग आइटम', es: 'Nuevo artículo del catálogo' },
  'Edit catalog item': { hi: 'कैटलॉग आइटम संपादित करें', es: 'Editar artículo del catálogo' },
  'New client': { hi: 'नया ग्राहक', es: 'Nuevo cliente' },
  'Edit client': { hi: 'ग्राहक संपादित करें', es: 'Editar cliente' },
  'Edit draft': { hi: 'ड्राफ़्ट संपादित करें', es: 'Editar borrador' },
  'New invoice': { hi: 'नया चालान', es: 'Nueva factura' },
  'New estimate': { hi: 'नया अनुमान', es: 'Nuevo presupuesto' },
  'Consulting hour, logo design...': {
    hi: 'परामर्श का घंटा, लोगो डिज़ाइन...',
    es: 'Hora de consultoría, diseño de logotipo...',
  },
  optional: { hi: 'वैकल्पिक', es: 'opcional' },
  'Copied into a document when you insert this item.': {
    hi: 'यह आइटम डालने पर दस्तावेज़ में कॉपी हो जाता है।',
    es: 'Se copia en el documento cuando insertas este artículo.',
  },
  'Deleting an item is safe: existing documents hold their own copy of the description and price.': {
    hi: 'आइटम हटाना सुरक्षित है: मौजूदा दस्तावेज़ों में विवरण और मूल्य की अपनी प्रति रहती है।',
    es: 'Eliminar un artículo es seguro: los documentos existentes conservan su propia copia de la descripción y el precio.',
  },
  'Delete item': { hi: 'आइटम हटाएँ', es: 'Eliminar artículo' },
  'Delete this catalog item?': { hi: 'यह कैटलॉग आइटम हटाएँ?', es: '¿Eliminar este artículo del catálogo?' },
  'Documents that already use it keep their own copy of the price.': {
    hi: 'जो दस्तावेज़ पहले से इसका उपयोग करते हैं, उनमें मूल्य की अपनी प्रति बनी रहती है।',
    es: 'Los documentos que ya lo usan conservan su propia copia del precio.',
  },

  'That backup was not imported': { hi: 'वह बैकअप आयात नहीं हुआ', es: 'Esa copia de seguridad no se importó' },
  'Your saved data could not be read': {
    hi: 'आपका सहेजा गया डेटा पढ़ा नहीं जा सका',
    es: 'No se pudieron leer tus datos guardados',
  },
  'Nothing has been changed or deleted': {
    hi: 'कुछ भी बदला या हटाया नहीं गया है',
    es: 'No se ha cambiado ni eliminado nada',
  },
  'The stored snapshot did not pass validation.': {
    hi: 'संग्रहित स्नैपशॉट सत्यापन में सफल नहीं हुआ।',
    es: 'La instantánea guardada no superó la validación.',
  },
  'What you can do': { hi: 'आप क्या कर सकते हैं', es: 'Qué puedes hacer' },
  'Try loading again in case this was temporary. If you have a backup file, restore it here. Starting fresh replaces the unreadable snapshot with an empty book and cannot be undone.': {
    hi: 'यदि यह समस्या अस्थायी थी तो फिर से लोड करें। बैकअप फ़ाइल हो तो उसे यहाँ पुनर्स्थापित करें। नए सिरे से शुरू करने पर अपठनीय स्नैपशॉट खाली बही से बदल जाएगा और इसे वापस नहीं किया जा सकता।',
    es: 'Intenta cargar de nuevo por si el problema era temporal. Si tienes una copia de seguridad, restáurala aquí. Empezar de cero sustituye la instantánea ilegible por un libro vacío y no se puede deshacer.',
  },
  'Try again': { hi: 'फिर से प्रयास करें', es: 'Intentar de nuevo' },
  'Start with an empty book': { hi: 'खाली बही से शुरू करें', es: 'Empezar con un libro vacío' },
  'Restore this backup?': { hi: 'यह बैकअप पुनर्स्थापित करें?', es: '¿Restaurar esta copia de seguridad?' },
  'The unreadable snapshot on this device is replaced by the contents of this file.': {
    hi: 'इस डिवाइस का अपठनीय स्नैपशॉट इस फ़ाइल की सामग्री से बदल दिया जाएगा।',
    es: 'La instantánea ilegible de este dispositivo se sustituirá por el contenido de este archivo.',
  },
  'Start with an empty book?': { hi: 'खाली बही से शुरू करें?', es: '¿Empezar con un libro vacío?' },
  'The unreadable snapshot is replaced with an empty book. If you have a backup file, restore it instead.': {
    hi: 'अपठनीय स्नैपशॉट खाली बही से बदल जाएगा। यदि आपके पास बैकअप फ़ाइल है तो इसके बजाय उसे पुनर्स्थापित करें।',
    es: 'La instantánea ilegible se sustituirá por un libro vacío. Si tienes una copia de seguridad, restáurala en su lugar.',
  },
  'Delete and start fresh': { hi: 'हटाकर नए सिरे से शुरू करें', es: 'Eliminar y empezar de cero' },
  'Backup created': { hi: 'बैकअप बनाया गया', es: 'Copia de seguridad creada' },
  Cancelled: { hi: 'रद्द किया गया', es: 'Cancelado' },
  'Backup restored': { hi: 'बैकअप पुनर्स्थापित किया गया', es: 'Copia de seguridad restaurada' },
  'Your book now matches the imported file.': {
    hi: 'आपकी बही अब आयात की गई फ़ाइल से मेल खाती है।',
    es: 'Tu libro ahora coincide con el archivo importado.',
  },
  'Not saved': { hi: 'सहेजा नहीं गया', es: 'No guardado' },
  'The saved data on this device could not be read': {
    hi: 'इस डिवाइस का सहेजा गया डेटा पढ़ा नहीं जा सका',
    es: 'No se pudieron leer los datos guardados en este dispositivo',
  },
  'Catalog items': { hi: 'कैटलॉग आइटम', es: 'Artículos del catálogo' },
  'Choose a Ledgerly backup file. It is checked first and shown to you before anything is replaced. A file that fails the check is rejected and your current data stays exactly as it is.': {
    hi: 'Ledgerly बैकअप फ़ाइल चुनें। कुछ भी बदलने से पहले उसकी जाँच करके आपको दिखाई जाएगी। जाँच में विफल फ़ाइल अस्वीकार कर दी जाती है और आपका मौजूदा डेटा बिल्कुल वैसा ही रहता है।',
    es: 'Elige una copia de seguridad de Ledgerly. Se comprobará y se te mostrará antes de sustituir nada. Si el archivo no supera la comprobación, se rechazará y tus datos actuales permanecerán intactos.',
  },
  'What a backup contains': { hi: 'बैकअप में क्या होता है', es: 'Qué contiene una copia de seguridad' },
  'Your business profile, clients, catalog and every document with its frozen snapshots. It does not contain any password or key, because Ledgerly has no account system. Treat the file as sensitive: it holds your client details and amounts in plain text.': {
    hi: 'आपकी व्यवसाय प्रोफ़ाइल, ग्राहक, कैटलॉग और हर दस्तावेज़ के स्थिर स्नैपशॉट। इसमें कोई पासवर्ड या कुंजी नहीं होती, क्योंकि Ledgerly में खाता प्रणाली नहीं है। फ़ाइल को संवेदनशील मानें: इसमें ग्राहक विवरण और राशियाँ सादे टेक्स्ट में होती हैं।',
    es: 'Incluye tu perfil de empresa, clientes, catálogo y cada documento con sus instantáneas inmutables. No contiene contraseñas ni claves, porque Ledgerly no usa cuentas. Trata el archivo como información sensible: contiene los datos de tus clientes y los importes en texto sin cifrar.',
  },
  'Replace everything with this backup?': {
    hi: 'सब कुछ इस बैकअप से बदलें?',
    es: '¿Sustituir todo por esta copia de seguridad?',
  },
  'Your current book on this device is replaced. This cannot be undone, so export a backup of the current data first if you need it.': {
    hi: 'इस डिवाइस की मौजूदा बही बदल दी जाएगी। इसे वापस नहीं किया जा सकता, इसलिए आवश्यकता हो तो पहले मौजूदा डेटा का बैकअप निर्यात करें।',
    es: 'Se sustituirá el libro actual de este dispositivo. No se puede deshacer, así que exporta antes una copia de seguridad de los datos actuales si la necesitas.',
  },
  'Replace my data': { hi: 'मेरा डेटा बदलें', es: 'Sustituir mis datos' },
  'Keep my data': { hi: 'मेरा डेटा रखें', es: 'Conservar mis datos' },
  none: { hi: 'कोई नहीं', es: 'ninguna' },

  'Open settings': { hi: 'सेटिंग्स खोलें', es: 'Abrir configuración' },
  'Your last change was not saved': {
    hi: 'आपका पिछला बदलाव सहेजा नहीं गया',
    es: 'Tu último cambio no se guardó',
  },
  'You are looking at sample data': {
    hi: 'आप नमूना डेटा देख रहे हैं',
    es: 'Estás viendo datos de ejemplo',
  },
  'Alder Studio and its clients are invented examples. Reset to an empty book in Settings when you are ready.': {
    hi: 'Alder Studio और उसके ग्राहक काल्पनिक उदाहरण हैं। तैयार होने पर सेटिंग्स में जाकर खाली बही पर रीसेट करें।',
    es: 'Alder Studio y sus clientes son ejemplos ficticios. Cuando estés listo, restablece un libro vacío en Configuración.',
  },
  'Go to Settings': { hi: 'सेटिंग्स पर जाएँ', es: 'Ir a Configuración' },
  'Currency shown': { hi: 'दिखाई गई मुद्रा', es: 'Moneda mostrada' },
  'Nothing is currently owed to you': {
    hi: 'अभी आपको कोई भुगतान देय नहीं है',
    es: 'Actualmente no se te adeuda nada',
  },
  'Opens a blank invoice editor': {
    hi: 'खाली चालान संपादक खोलता है',
    es: 'Abre un editor de facturas vacío',
  },
  'Opens a blank estimate editor': {
    hi: 'खाली अनुमान संपादक खोलता है',
    es: 'Abre un editor de presupuestos vacío',
  },
  'Last 6 months': { hi: 'पिछले 6 महीने', es: 'Últimos 6 meses' },
  'PAID (ALL TIME)': { hi: 'भुगतान किया गया (सभी समय)', es: 'PAGADO (HISTÓRICO)' },
  Drafts: { hi: 'ड्राफ़्ट', es: 'Borradores' },
  'Open quotes': { hi: 'खुले अनुमान', es: 'Presupuestos abiertos' },
  'Totals are kept separate per currency. Ledgerly never adds different currencies together, because it has no exchange rates.': {
    hi: 'हर मुद्रा का कुल अलग रखा जाता है। Ledgerly अलग-अलग मुद्राओं को नहीं जोड़ता, क्योंकि इसमें विनिमय दरें नहीं हैं।',
    es: 'Los totales se mantienen separados por moneda. Ledgerly nunca suma monedas distintas porque no dispone de tipos de cambio.',
  },
  'Recent documents': { hi: 'हाल के दस्तावेज़', es: 'Documentos recientes' },
  'See all': { hi: 'सभी देखें', es: 'Ver todos' },
  'Nothing here yet. Create your first invoice or estimate with the buttons above.': {
    hi: 'अभी यहाँ कुछ नहीं है। ऊपर दिए बटनों से अपना पहला चालान या अनुमान बनाएँ।',
    es: 'Aún no hay nada aquí. Crea tu primera factura o presupuesto con los botones de arriba.',
  },

  'Changes here apply to new documents only. Documents you already issued keep the details they were issued with.': {
    hi: 'यहाँ किए बदलाव केवल नए दस्तावेज़ों पर लागू होते हैं। पहले से जारी दस्तावेज़ अपने जारी किए गए विवरण बनाए रखते हैं।',
    es: 'Los cambios realizados aquí solo se aplican a documentos nuevos. Los documentos ya emitidos conservan los datos con los que se emitieron.',
  },
  'Business or person': { hi: 'व्यवसाय या व्यक्ति', es: 'Empresa o persona' },
  'Shown on the document': { hi: 'दस्तावेज़ पर दिखाया जाएगा', es: 'Se muestra en el documento' },
  'Private notes': { hi: 'निजी टिप्पणियाँ', es: 'Notas privadas' },
  'Only for you. Never printed on a document.': {
    hi: 'केवल आपके लिए। दस्तावेज़ पर कभी प्रिंट नहीं होगा।',
    es: 'Solo para ti. Nunca se imprime en un documento.',
  },
  'Archiving hides a client from the document picker without touching their history.': {
    hi: 'संग्रहित करने पर ग्राहक दस्तावेज़ चयन सूची से छिप जाता है, लेकिन उसका इतिहास नहीं बदलता।',
    es: 'Archivar oculta al cliente del selector de documentos sin modificar su historial.',
  },
  'Restore client': { hi: 'ग्राहक पुनर्स्थापित करें', es: 'Restaurar cliente' },
  'Archive client': { hi: 'ग्राहक संग्रहित करें', es: 'Archivar cliente' },
  'Disabled because documents reference this client. Archive instead.': {
    hi: 'अक्षम है क्योंकि दस्तावेज़ इस ग्राहक को संदर्भित करते हैं। इसके बजाय संग्रहित करें।',
    es: 'Desactivado porque hay documentos que hacen referencia a este cliente. Archívalo en su lugar.',
  },
  'Delete this client?': { hi: 'यह ग्राहक हटाएँ?', es: '¿Eliminar este cliente?' },
  'This cannot be undone. No document references them, so nothing else changes.': {
    hi: 'इसे वापस नहीं किया जा सकता। कोई दस्तावेज़ इस ग्राहक को संदर्भित नहीं करता, इसलिए और कुछ नहीं बदलेगा।',
    es: 'No se puede deshacer. Ningún documento hace referencia a este cliente, por lo que nada más cambiará.',
  },

  'Business profile saved': { hi: 'व्यवसाय प्रोफ़ाइल सहेजी गई', es: 'Perfil de empresa guardado' },
  'New documents will use these details. Issued documents keep theirs.': {
    hi: 'नए दस्तावेज़ इन विवरणों का उपयोग करेंगे। जारी दस्तावेज़ अपने विवरण बनाए रखेंगे।',
    es: 'Los documentos nuevos usarán estos datos. Los documentos emitidos conservarán los suyos.',
  },
  'Reset to an empty book': { hi: 'खाली बही पर रीसेट करें', es: 'Restablecer un libro vacío' },
  'All sample clients, catalog items and documents were removed.': {
    hi: 'सभी नमूना ग्राहक, कैटलॉग आइटम और दस्तावेज़ हटा दिए गए।',
    es: 'Se eliminaron todos los clientes, artículos del catálogo y documentos de ejemplo.',
  },
  'Sample data restored': { hi: 'नमूना डेटा पुनर्स्थापित किया गया', es: 'Datos de ejemplo restaurados' },
  'Alder Studio and its invented clients are back.': {
    hi: 'Alder Studio और उसके काल्पनिक ग्राहक वापस आ गए हैं।',
    es: 'Alder Studio y sus clientes ficticios han vuelto.',
  },
  'Ledgerly 1.0.0 · everything is stored on this device': {
    hi: 'Ledgerly 1.0.0 · सब कुछ इसी डिवाइस पर संग्रहीत है',
    es: 'Ledgerly 1.0.0 · todo se guarda en este dispositivo',
  },
  'Sample data is active': { hi: 'नमूना डेटा सक्रिय है', es: 'Los datos de ejemplo están activos' },
  'Alder Studio, its clients and all documents below are invented examples shipped with the template. Reset to an empty book before you start real work.': {
    hi: 'Alder Studio, उसके ग्राहक और नीचे दिए सभी दस्तावेज़ टेम्पलेट के साथ दिए गए काल्पनिक उदाहरण हैं। वास्तविक काम शुरू करने से पहले खाली बही पर रीसेट करें।',
    es: 'Alder Studio, sus clientes y todos los documentos siguientes son ejemplos ficticios incluidos con la plantilla. Restablece un libro vacío antes de empezar a trabajar con datos reales.',
  },
  'Business profile': { hi: 'व्यवसाय प्रोफ़ाइल', es: 'Perfil de empresa' },
  'Printed at the top of every document you issue from now on.': {
    hi: 'अब से जारी किए जाने वाले हर दस्तावेज़ के शीर्ष पर प्रिंट होगा।',
    es: 'Se imprimirá en la parte superior de cada documento que emitas a partir de ahora.',
  },
  'Business name': { hi: 'व्यवसाय का नाम', es: 'Nombre de la empresa' },
  'Default currency': { hi: 'डिफ़ॉल्ट मुद्रा', es: 'Moneda predeterminada' },
  'Default currency for new documents': {
    hi: 'नए दस्तावेज़ों की डिफ़ॉल्ट मुद्रा',
    es: 'Moneda predeterminada para documentos nuevos',
  },
  'Only the starting value for a new document. Each document keeps its own currency.': {
    hi: 'यह केवल नए दस्तावेज़ का प्रारंभिक मान है। हर दस्तावेज़ अपनी मुद्रा बनाए रखता है।',
    es: 'Es solo el valor inicial de un documento nuevo. Cada documento conserva su propia moneda.',
  },
  'A number is allocated once, when you issue a document, and is never reused. If you raise these values they will never move backwards below a number you already issued.': {
    hi: 'दस्तावेज़ जारी करते समय नंबर एक बार आवंटित होता है और फिर कभी उपयोग नहीं होता। इन मानों को बढ़ाने पर वे पहले से जारी नंबर से नीचे वापस नहीं जाएँगे।',
    es: 'El número se asigna una sola vez al emitir un documento y nunca se reutiliza. Si aumentas estos valores, nunca retrocederán por debajo de un número ya emitido.',
  },
  'Invoice prefix': { hi: 'चालान उपसर्ग', es: 'Prefijo de factura' },
  'Next invoice number': { hi: 'अगला चालान नंबर', es: 'Siguiente número de factura' },
  'Estimate prefix': { hi: 'अनुमान उपसर्ग', es: 'Prefijo de presupuesto' },
  'Next estimate number': { hi: 'अगला अनुमान नंबर', es: 'Siguiente número de presupuesto' },
  '"System" follows your device appearance setting.': {
    hi: '"सिस्टम" आपके डिवाइस की दिखावट सेटिंग का अनुसरण करता है।',
    es: '"Sistema" sigue la configuración de apariencia de tu dispositivo.',
  },
  'Download or upload a JSON backup': {
    hi: 'JSON बैकअप डाउनलोड या अपलोड करें',
    es: 'Descargar o subir una copia de seguridad JSON',
  },
  'Export, share or import a JSON backup': {
    hi: 'JSON बैकअप निर्यात, साझा या आयात करें',
    es: 'Exportar, compartir o importar una copia de seguridad JSON',
  },
  'Sample data': { hi: 'नमूना डेटा', es: 'Datos de ejemplo' },
  'You are currently using the bundled demo book.': {
    hi: 'आप अभी शामिल की गई डेमो बही का उपयोग कर रहे हैं।',
    es: 'Actualmente usas el libro de demostración incluido.',
  },
  'You are using your own data. Restoring the sample book will replace it.': {
    hi: 'आप अपने डेटा का उपयोग कर रहे हैं। नमूना बही पुनर्स्थापित करने पर यह बदल जाएगा।',
    es: 'Estás usando tus propios datos. Restaurar el libro de ejemplo los sustituirá.',
  },
  'Restore sample data': { hi: 'नमूना डेटा पुनर्स्थापित करें', es: 'Restaurar datos de ejemplo' },
  'About storage': { hi: 'संग्रहण के बारे में', es: 'Acerca del almacenamiento' },
  'Ledgerly keeps one local snapshot on this device. There is no account, no server and no sync. The data is not encrypted, so it is protected only by your device lock and the operating system sandbox. Export a backup regularly, and remember that uninstalling the app or clearing site data removes everything.': {
    hi: 'Ledgerly इस डिवाइस पर एक स्थानीय स्नैपशॉट रखता है। कोई खाता, सर्वर या सिंक नहीं है। डेटा एन्क्रिप्टेड नहीं है, इसलिए यह केवल आपके डिवाइस लॉक और ऑपरेटिंग सिस्टम सैंडबॉक्स से सुरक्षित है। नियमित रूप से बैकअप निर्यात करें और याद रखें कि ऐप अनइंस्टॉल करने या साइट डेटा साफ़ करने से सब कुछ हट जाता है।',
    es: 'Ledgerly conserva una instantánea local en este dispositivo. No hay cuenta, servidor ni sincronización. Los datos no están cifrados, por lo que solo los protegen el bloqueo del dispositivo y el entorno aislado del sistema operativo. Exporta una copia de seguridad periódicamente y recuerda que desinstalar la aplicación o borrar los datos del sitio elimina todo.',
  },
  'Reset to an empty book?': { hi: 'खाली बही पर रीसेट करें?', es: '¿Restablecer un libro vacío?' },
  'Every client, catalog item and document on this device is deleted, including anything you created yourself. Export a backup first if you are not sure.': {
    hi: 'इस डिवाइस का हर ग्राहक, कैटलॉग आइटम और दस्तावेज़ हट जाएगा, जिसमें आपके द्वारा बनाया गया डेटा भी शामिल है। यदि निश्चित न हों तो पहले बैकअप निर्यात करें।',
    es: 'Se eliminarán todos los clientes, artículos del catálogo y documentos de este dispositivo, incluido todo lo que hayas creado. Si no estás seguro, exporta antes una copia de seguridad.',
  },
  'Delete everything': { hi: 'सब कुछ हटाएँ', es: 'Eliminar todo' },
  'Restore the sample data?': { hi: 'नमूना डेटा पुनर्स्थापित करें?', es: '¿Restaurar los datos de ejemplo?' },
  'This replaces everything currently on this device with the bundled demo book.': {
    hi: 'यह इस डिवाइस की मौजूदा सारी सामग्री को शामिल की गई डेमो बही से बदल देगा।',
    es: 'Esto sustituirá todo lo que hay actualmente en este dispositivo por el libro de demostración incluido.',
  },

  'Already issued': { hi: 'पहले ही जारी', es: 'Ya emitido' },
  'No new number was used.': { hi: 'कोई नया नंबर उपयोग नहीं हुआ।', es: 'No se usó ningún número nuevo.' },
  'Marked as paid': { hi: 'भुगतान किया गया चिह्नित', es: 'Marcado como pagado' },
  Reopened: { hi: 'फिर से खोला गया', es: 'Reabierto' },
  'This invoice counts as outstanding again.': {
    hi: 'यह चालान फिर से बकाया में गिना जाएगा।',
    es: 'Esta factura vuelve a contar como pendiente.',
  },
  Voided: { hi: 'रद्द किया गया', es: 'Anulado' },
  'The document is kept for your records but excluded from totals.': {
    hi: 'दस्तावेज़ आपके रिकॉर्ड के लिए रखा गया है, लेकिन कुल राशियों में शामिल नहीं है।',
    es: 'El documento se conserva para tus registros, pero se excluye de los totales.',
  },
  Done: { hi: 'पूर्ण', es: 'Hecho' },
  'Draft (not numbered yet)': { hi: 'ड्राफ़्ट (अभी नंबर नहीं दिया गया)', es: 'Borrador (aún sin numerar)' },
  'Until then this document has no number and can still be edited.': {
    hi: 'तब तक इस दस्तावेज़ का कोई नंबर नहीं होगा और इसे संपादित किया जा सकता है।',
    es: 'Hasta entonces, este documento no tendrá número y todavía podrá editarse.',
  },
  'Amounts were copied from the accepted estimate.': {
    hi: 'राशियाँ स्वीकृत अनुमान से कॉपी की गई थीं।',
    es: 'Los importes se copiaron del presupuesto aceptado.',
  },
  'Open the estimate': { hi: 'अनुमान खोलें', es: 'Abrir el presupuesto' },
  'a draft invoice': { hi: 'एक ड्राफ़्ट चालान', es: 'una factura en borrador' },
  'Converting again will simply reopen that invoice, never create a second one.': {
    hi: 'दोबारा बदलने पर वही चालान फिर खुलेगा; दूसरा चालान कभी नहीं बनेगा।',
    es: 'Volver a convertirlo solo reabrirá esa factura; nunca creará una segunda.',
  },
  'Open the invoice': { hi: 'चालान खोलें', es: 'Abrir la factura' },
  'These client and business details are a snapshot taken when the document was issued. Editing the client record or your profile later will not change this document.': {
    hi: 'ये ग्राहक और व्यवसाय विवरण दस्तावेज़ जारी होने के समय लिया गया स्नैपशॉट हैं। बाद में ग्राहक रिकॉर्ड या प्रोफ़ाइल संपादित करने से यह दस्तावेज़ नहीं बदलेगा।',
    es: 'Estos datos del cliente y de la empresa son una instantánea tomada al emitir el documento. Editar después el registro del cliente o tu perfil no modificará este documento.',
  },
  Print: { hi: 'प्रिंट करें', es: 'Imprimir' },
  Issue: { hi: 'जारी करें', es: 'Emitir' },
  'Mark as paid': { hi: 'भुगतान किया गया चिह्नित करें', es: 'Marcar como pagada' },
  Reopen: { hi: 'फिर से खोलें', es: 'Reabrir' },
  'Convert to invoice': { hi: 'चालान में बदलें', es: 'Convertir en factura' },
  'Duplicate as draft': { hi: 'ड्राफ़्ट के रूप में प्रतिलिपि बनाएँ', es: 'Duplicar como borrador' },
  'Issued documents cannot be edited. Duplicate this one into a new draft if the amounts need to change.': {
    hi: 'जारी दस्तावेज़ संपादित नहीं किए जा सकते। राशियाँ बदलनी हों तो इसकी प्रतिलिपि नए ड्राफ़्ट के रूप में बनाएँ।',
    es: 'Los documentos emitidos no se pueden editar. Duplícalo como un borrador nuevo si necesitas cambiar los importes.',
  },
  'Mark this invoice as paid?': {
    hi: 'इस चालान को भुगतान किया गया चिह्नित करें?',
    es: '¿Marcar esta factura como pagada?',
  },
  'It will stop counting towards your outstanding total. You can reopen it later.': {
    hi: 'यह आपके बकाया कुल में गिना जाना बंद हो जाएगा। आप इसे बाद में फिर खोल सकते हैं।',
    es: 'Dejará de contar en el total pendiente. Puedes reabrirla más adelante.',
  },
  'Void this document?': { hi: 'यह दस्तावेज़ रद्द करें?', es: '¿Anular este documento?' },
  'It stays in your records for the audit trail but is excluded from all totals. This cannot be undone.': {
    hi: 'यह ऑडिट रिकॉर्ड के लिए रहेगा, लेकिन सभी कुल राशियों से बाहर होगा। इसे वापस नहीं किया जा सकता।',
    es: 'Permanecerá en tus registros para la pista de auditoría, pero se excluirá de todos los totales. No se puede deshacer.',
  },
  'Delete this draft?': { hi: 'यह ड्राफ़्ट हटाएँ?', es: '¿Eliminar este borrador?' },
  'Drafts are deleted permanently. Issued documents can only be voided.': {
    hi: 'ड्राफ़्ट स्थायी रूप से हटते हैं। जारी दस्तावेज़ केवल रद्द किए जा सकते हैं।',
    es: 'Los borradores se eliminan permanentemente. Los documentos emitidos solo se pueden anular.',
  },
  'Convert this estimate to an invoice?': {
    hi: 'इस अनुमान को चालान में बदलें?',
    es: '¿Convertir este presupuesto en una factura?',
  },
  'A new draft invoice is created with the quoted lines and rates. Running this twice will reopen the same invoice rather than create a second one.': {
    hi: 'उद्धृत मदों और दरों के साथ नया ड्राफ़्ट चालान बनाया जाएगा। इसे दोबारा चलाने पर दूसरा चालान बनने के बजाय वही चालान फिर खुलेगा।',
    es: 'Se creará una nueva factura en borrador con las partidas y tarifas presupuestadas. Si lo haces dos veces, se reabrirá la misma factura en lugar de crear otra.',
  },
  Convert: { hi: 'बदलें', es: 'Convertir' },

  'This document is locked': { hi: 'यह दस्तावेज़ लॉक है', es: 'Este documento está bloqueado' },
  'Issued, paid and void documents keep their original amounts. Duplicate it into a new draft to make changes.': {
    hi: 'जारी, भुगतान किए गए और रद्द दस्तावेज़ अपनी मूल राशियाँ बनाए रखते हैं। बदलाव के लिए इसकी प्रतिलिपि नए ड्राफ़्ट में बनाएँ।',
    es: 'Los documentos emitidos, pagados y anulados conservan sus importes originales. Duplícalo como un borrador nuevo para hacer cambios.',
  },
  'Saves this document as a draft. It is not numbered until you issue it.': {
    hi: 'इस दस्तावेज़ को ड्राफ़्ट के रूप में सहेजता है। जारी करने तक इसे नंबर नहीं मिलता।',
    es: 'Guarda este documento como borrador. No se numera hasta que lo emites.',
  },
  'Drafts stay unnumbered. The number is allocated once, at the moment you issue the document.': {
    hi: 'ड्राफ़्ट बिना नंबर के रहते हैं। दस्तावेज़ जारी करते समय नंबर एक बार आवंटित होता है।',
    es: 'Los borradores permanecen sin numerar. El número se asigna una sola vez, al emitir el documento.',
  },
  'Document type': { hi: 'दस्तावेज़ का प्रकार', es: 'Tipo de documento' },
  'Client *': { hi: 'ग्राहक *', es: 'Cliente *' },
  'Choose a client': { hi: 'ग्राहक चुनें', es: 'Elegir un cliente' },
  'Document currency': { hi: 'दस्तावेज़ की मुद्रा', es: 'Moneda del documento' },
  'One currency per document. Dashboard totals stay separate per currency.': {
    hi: 'हर दस्तावेज़ में एक मुद्रा। डैशबोर्ड के कुल हर मुद्रा के लिए अलग रहते हैं।',
    es: 'Una moneda por documento. Los totales del panel se mantienen separados por moneda.',
  },
  'Add line': { hi: 'लाइन जोड़ें', es: 'Añadir partida' },
  'What are you billing for?': { hi: 'आप किसका बिल बना रहे हैं?', es: '¿Qué estás facturando?' },
  'Up to 3 decimals': { hi: 'अधिकतम 3 दशमलव स्थान', es: 'Hasta 3 decimales' },
  'Discount and tax': { hi: 'छूट और कर', es: 'Descuento e impuesto' },
  'The discount is applied to the subtotal first, then the tax rate is applied to the discounted amount. Both are plain percentages you configure yourself; Ledgerly does not model any national tax scheme.': {
    hi: 'पहले उप-योग पर छूट लागू होती है, फिर छूट के बाद की राशि पर कर दर लागू होती है। दोनों साधारण प्रतिशत हैं जिन्हें आप स्वयं सेट करते हैं; Ledgerly किसी राष्ट्रीय कर व्यवस्था का मॉडल नहीं बनाता।',
    es: 'Primero se aplica el descuento al subtotal y después la tasa de impuesto al importe descontado. Ambos son porcentajes simples que configuras tú; Ledgerly no modela ningún régimen fiscal nacional.',
  },
  'Notes and layout': { hi: 'टिप्पणियाँ और लेआउट', es: 'Notas y diseño' },
  'Payment terms, thank-you note, scope reminders...': {
    hi: 'भुगतान शर्तें, धन्यवाद संदेश, कार्य-सीमा अनुस्मारक...',
    es: 'Condiciones de pago, nota de agradecimiento, recordatorios del alcance...',
  },
  'No active clients': { hi: 'कोई सक्रिय ग्राहक नहीं', es: 'No hay clientes activos' },
  'Add a client first, then come back to this document.': {
    hi: 'पहले ग्राहक जोड़ें, फिर इस दस्तावेज़ पर वापस आएँ।',
    es: 'Añade primero un cliente y después vuelve a este documento.',
  },
  'Insert from catalog': { hi: 'कैटलॉग से डालें', es: 'Insertar desde el catálogo' },
  'Save your common services in the catalog to reuse them here.': {
    hi: 'अपनी सामान्य सेवाएँ कैटलॉग में सहेजें ताकि यहाँ फिर उपयोग कर सकें।',
    es: 'Guarda tus servicios habituales en el catálogo para reutilizarlos aquí.',
  },
  'Discard your changes?': { hi: 'अपने बदलाव छोड़ें?', es: '¿Descartar los cambios?' },
  'Anything you typed since the last save will be lost.': {
    hi: 'पिछली बार सहेजने के बाद टाइप की गई हर चीज़ खो जाएगी।',
    es: 'Se perderá todo lo que hayas escrito desde el último guardado.',
  },
  Discard: { hi: 'छोड़ें', es: 'Descartar' },
  'Keep editing': { hi: 'संपादन जारी रखें', es: 'Seguir editando' },

  'Dismiss message': { hi: 'संदेश बंद करें', es: 'Cerrar mensaje' },
  'Dismiss dialog': { hi: 'संवाद बंद करें', es: 'Cerrar diálogo' },
  'Loading your books...': { hi: 'आपकी बहियाँ लोड हो रही हैं...', es: 'Cargando tus libros...' },
  'Close picker': { hi: 'चयन सूची बंद करें', es: 'Cerrar selector' },
  'Revenue chart: no activity in the last months.': {
    hi: 'राजस्व चार्ट: पिछले महीनों में कोई गतिविधि नहीं।',
    es: 'Gráfico de ingresos: no hubo actividad en los últimos meses.',
  },
  Outstanding: { hi: 'बकाया', es: 'Pendiente' },

  'That page does not exist': { hi: 'यह पेज मौजूद नहीं है', es: 'Esta página no existe' },
  'The link you followed does not match any screen in Ledgerly.': {
    hi: 'आपके द्वारा खोला गया लिंक Ledgerly की किसी स्क्रीन से मेल नहीं खाता।',
    es: 'El enlace que seguiste no corresponde a ninguna pantalla de Ledgerly.',
  },
  'Go to the overview': { hi: 'अवलोकन पर जाएँ', es: 'Ir al resumen' },
  'Ledgerly - Offline Quotes & Invoices': {
    hi: 'Ledgerly - ऑफ़लाइन अनुमान और चालान',
    es: 'Ledgerly - Presupuestos y facturas sin conexión',
  },
  'Ledgerly keeps your quotes and invoices on your own device. No account, no server, no sync.': {
    hi: 'Ledgerly आपके अनुमान और चालान आपके अपने डिवाइस पर रखता है। कोई खाता, सर्वर या सिंक नहीं।',
    es: 'Ledgerly guarda tus presupuestos y facturas en tu propio dispositivo. Sin cuenta, sin servidor y sin sincronización.',
  },

  'PDF created and shared.': { hi: 'PDF बनाया और साझा किया गया।', es: 'El PDF se creó y se compartió.' },
  'Sent to the print dialog.': { hi: 'प्रिंट संवाद पर भेजा गया।', es: 'Enviado al diálogo de impresión.' },
  'Export PDF': { hi: 'PDF निर्यात करें', es: 'Exportar PDF' },
  'Creates a PDF file and opens the system share sheet.': {
    hi: 'PDF फ़ाइल बनाकर सिस्टम शेयर शीट खोलता है।',
    es: 'Crea un archivo PDF y abre el panel del sistema para compartir.',
  },
  'Opens the system print dialog.': {
    hi: 'सिस्टम प्रिंट संवाद खोलता है।',
    es: 'Abre el diálogo de impresión del sistema.',
  },
  'Printing is not available in this environment.': {
    hi: 'इस परिवेश में प्रिंट उपलब्ध नहीं है।',
    es: 'La impresión no está disponible en este entorno.',
  },
  'The browser blocked the print preview.': {
    hi: 'ब्राउज़र ने प्रिंट पूर्वावलोकन रोक दिया।',
    es: 'El navegador bloqueó la vista previa de impresión.',
  },
  'Opened your browser print dialog. Choose "Save as PDF" to get a file.': {
    hi: 'ब्राउज़र का प्रिंट संवाद खोला गया। फ़ाइल पाने के लिए "PDF के रूप में सहेजें" चुनें।',
    es: 'Se abrió el diálogo de impresión del navegador. Elige "Guardar como PDF" para obtener un archivo.',
  },
  'The print preview did not open. Try your browser print command instead.': {
    hi: 'प्रिंट पूर्वावलोकन नहीं खुला। इसके बजाय ब्राउज़र का प्रिंट कमांड आज़माएँ।',
    es: 'La vista previa de impresión no se abrió. Prueba el comando de impresión del navegador.',
  },
  'Print / Save as PDF': { hi: 'प्रिंट / PDF के रूप में सहेजें', es: 'Imprimir / Guardar como PDF' },
  'Opens your browser print dialog. Choose "Save as PDF" to download a file.': {
    hi: 'ब्राउज़र का प्रिंट संवाद खोलता है। फ़ाइल डाउनलोड करने के लिए "PDF के रूप में सहेजें" चुनें।',
    es: 'Abre el diálogo de impresión del navegador. Elige "Guardar como PDF" para descargar un archivo.',
  },
  'Opens your browser print dialog.': {
    hi: 'ब्राउज़र का प्रिंट संवाद खोलता है।',
    es: 'Abre el diálogo de impresión del navegador.',
  },
  'Shared via the system share sheet.': {
    hi: 'सिस्टम शेयर शीट से साझा किया गया।',
    es: 'Compartido mediante el panel del sistema.',
  },
  'No file was returned by the picker.': {
    hi: 'चयन सूची से कोई फ़ाइल नहीं मिली।',
    es: 'El selector no devolvió ningún archivo.',
  },
  'Export & share': { hi: 'निर्यात और साझा करें', es: 'Exportar y compartir' },
  'Writes a JSON backup and opens the system share sheet so you can save it to Files, Drive or email.': {
    hi: 'JSON बैकअप बनाकर सिस्टम शेयर शीट खोलता है ताकि आप उसे Files, Drive या ईमेल में सहेज सकें।',
    es: 'Crea una copia de seguridad JSON y abre el panel del sistema para que puedas guardarla en Archivos, Drive o enviarla por correo.',
  },
  'Import from a file': { hi: 'फ़ाइल से आयात करें', es: 'Importar desde un archivo' },
  'Downloads are not available in this environment.': {
    hi: 'इस परिवेश में डाउनलोड उपलब्ध नहीं हैं।',
    es: 'Las descargas no están disponibles en este entorno.',
  },
  'File upload is not available in this environment.': {
    hi: 'इस परिवेश में फ़ाइल अपलोड उपलब्ध नहीं है।',
    es: 'La carga de archivos no está disponible en este entorno.',
  },
  'Download backup': { hi: 'बैकअप डाउनलोड करें', es: 'Descargar copia de seguridad' },
  'Downloads a JSON backup through your browser.': {
    hi: 'ब्राउज़र के माध्यम से JSON बैकअप डाउनलोड करता है।',
    es: 'Descarga una copia de seguridad JSON mediante el navegador.',
  },
  'Upload a backup file': { hi: 'बैकअप फ़ाइल अपलोड करें', es: 'Subir una copia de seguridad' },
  'Something went wrong.': { hi: 'कुछ गड़बड़ हो गई।', es: 'Algo salió mal.' },
  Qty: { hi: 'मात्रा', es: 'Cant.' },
} as const satisfies Readonly<Record<string, Translation>>;

export const MESSAGES = MESSAGE_CATALOGUE;

export type MessageKey = keyof typeof MESSAGE_CATALOGUE;

export const MESSAGE_KEYS = Object.freeze(Object.keys(MESSAGE_CATALOGUE) as MessageKey[]);

export function getMessageKeys(): readonly MessageKey[] {
  return MESSAGE_KEYS;
}

type TargetLanguage = Exclude<Language, 'en'>;

const lookup = (language: TargetLanguage, text: string): string | undefined =>
  (MESSAGE_CATALOGUE as Readonly<Record<string, Translation>>)[text]?.[language];

const keepOrTranslate = (language: TargetLanguage, text: string): string => lookup(language, text) ?? text;

const localizePlaceholder = (language: TargetLanguage, text: string): string =>
  text === 'draft' || text === 'Draft' || text === 'a draft invoice' ? keepOrTranslate(language, text) : text;

type RegexMatch = RegExpExecArray & {
  readonly 0: string;
  readonly 1: string;
  readonly 2: string;
  readonly 3: string;
  readonly 4: string;
  readonly 5: string;
  readonly 6: string;
  readonly 7: string;
};

const localizeDate = (language: TargetLanguage, text: string): string => {
  const match = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})$/.exec(
    text,
  ) as RegexMatch | null;
  if (!match) return text;
  return `${match[2]} ${keepOrTranslate(language, match[1])} ${match[3]}`;
};

const localizeKind = (language: TargetLanguage, kind: string): string => keepOrTranslate(language, kind);

const one = (value: string): boolean => Number(value) === 1;

type DynamicRule = Readonly<{
  pattern: RegExp;
  render: (language: TargetLanguage, match: RegexMatch) => string;
}>;

const DYNAMIC_RULES: readonly DynamicRule[] = [
  {
    pattern: /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})$/,
    render: (language, match) => localizeDate(language, match[0]),
  },
  {
    pattern:
      /^Saved services and products you can drop into a document\. Prices are shown in your default currency \(([A-Z]{3})\) and are copied into a document, so editing an item never changes a document you already created\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `सहेजी गई सेवाएँ और उत्पाद जिन्हें आप दस्तावेज़ में जोड़ सकते हैं। मूल्य आपकी डिफ़ॉल्ट मुद्रा (${match[1]}) में दिखते हैं और दस्तावेज़ में कॉपी होते हैं, इसलिए किसी आइटम को संपादित करने से पहले से बनाया दस्तावेज़ कभी नहीं बदलता।`
        : `Servicios y productos guardados que puedes añadir a un documento. Los precios se muestran en tu moneda predeterminada (${match[1]}) y se copian al documento, por lo que editar un artículo nunca modifica un documento ya creado.`,
  },
  {
    pattern: /^All \((\d+)\)$/,
    render: (language, match) => (language === 'hi' ? `सभी (${match[1]})` : `Todos (${match[1]})`),
  },
  {
    pattern: /^Showing (\d+) of (\d+) clients?$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[2]} में से ${match[1]} ग्राहक दिखाए जा रहे हैं`
        : `Mostrando ${match[1]} de ${match[2]} ${one(match[2]) ? 'cliente' : 'clientes'}`,
  },
  {
    pattern: /^Showing (\d+) of (\d+) match(?:es)?(?: · (\d+) total)?$/,
    render: (language, match) => {
      const base =
        language === 'hi'
          ? `${match[2]} में से ${match[1]} मिलान दिखाए जा रहे हैं`
          : `Mostrando ${match[1]} de ${match[2]} ${one(match[2]) ? 'coincidencia' : 'coincidencias'}`;
      if (!match[3]) return base;
      return language === 'hi' ? `${base} · कुल ${match[3]}` : `${base} · ${match[3]} en total`;
    },
  },
  {
    pattern: /^Show (\d+) more$/,
    render: (language, match) => (language === 'hi' ? `और ${match[1]} दिखाएँ` : `Mostrar ${match[1]} más`),
  },
  {
    pattern: /^(\d+) more clients are not shown yet$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]} और ग्राहक अभी नहीं दिखाए गए हैं`
        : `Aún no se muestran ${match[1]} clientes más`,
  },
  {
    pattern: /^(\d+) more documents are not shown yet$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]} और दस्तावेज़ अभी नहीं दिखाए गए हैं`
        : `Aún no se muestran ${match[1]} documentos más`,
  },
  {
    pattern: /^Used by (\d+) documents?$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]} दस्तावेज़ में उपयोग किया गया`
        : `Usado en ${match[1]} ${one(match[1]) ? 'documento' : 'documentos'}`,
  },
  {
    pattern: /^Delete is unavailable while (\d+) documents? reference this client\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `हटाना उपलब्ध नहीं है क्योंकि ${match[1]} दस्तावेज़ इस ग्राहक को संदर्भित करते हैं।`
        : `No se puede eliminar mientras ${match[1]} ${one(match[1]) ? 'documento haga' : 'documentos hagan'} referencia a este cliente.`,
  },
  {
    pattern: /^This client is used by (\d+) documents?\. Archive it instead\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `यह ग्राहक ${match[1]} दस्तावेज़ में उपयोग होता है। इसके बजाय इसे संग्रहित करें।`
        : `Este cliente se usa en ${match[1]} ${one(match[1]) ? 'documento' : 'documentos'}. Archívalo en su lugar.`,
  },
  {
    pattern: /^(\d+) saved items?$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]} सहेजे गए आइटम`
        : `${match[1]} ${one(match[1]) ? 'artículo guardado' : 'artículos guardados'}`,
  },
  {
    pattern: /^(\d+) clients, (\d+) catalog items, (\d+) documents$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]} ग्राहक, ${match[2]} कैटलॉग आइटम, ${match[3]} दस्तावेज़`
        : `${match[1]} ${one(match[1]) ? 'cliente' : 'clientes'}, ${match[2]} ${
            one(match[2]) ? 'artículo del catálogo' : 'artículos del catálogo'
          }, ${match[3]} ${one(match[3]) ? 'documento' : 'documentos'}`,
  },
  {
    pattern: /^(\d+) documents?$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]} दस्तावेज़`
        : `${match[1]} ${one(match[1]) ? 'documento' : 'documentos'}`,
  },
  {
    pattern: /^(.+), archived, (\d+) documents?$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]}, संग्रहित, ${match[2]} दस्तावेज़`
        : `${match[1]}, archivado, ${match[2]} ${one(match[2]) ? 'documento' : 'documentos'}`,
  },
  {
    pattern: /^(.+), (\d+) documents?$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]}, ${match[2]} दस्तावेज़`
        : `${match[1]}, ${match[2]} ${one(match[2]) ? 'documento' : 'documentos'}`,
  },
  {
    pattern: /^Draft (invoice|estimate)$/,
    render: (language, match) =>
      language === 'hi'
        ? `ड्राफ़्ट ${localizeKind(language, match[1])}`
        : `${match[1] === 'invoice' ? 'Factura' : 'Presupuesto'} en borrador`,
  },
  {
    pattern: /^OUTSTANDING ([A-Z]{3})$/,
    render: (language, match) => (language === 'hi' ? `बकाया ${match[1]}` : `PENDIENTE ${match[1]}`),
  },
  {
    pattern: /^(\d+) unpaid invoices?(?: · (.+) overdue)?$/,
    render: (language, match) => {
      const base =
        language === 'hi'
          ? `${match[1]} अवैतनिक चालान`
          : `${match[1]} ${one(match[1]) ? 'factura impagada' : 'facturas impagadas'}`;
      if (!match[2]) return base;
      return language === 'hi' ? `${base} · ${match[2]} अतिदेय` : `${base} · ${match[2]} vencido`;
    },
  },
  {
    pattern: /^Paid versus still outstanding, by issue month, in ([A-Z]{3})\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `जारी करने के महीने के अनुसार भुगतान किया गया और अभी बकाया, ${match[1]} में।`
        : `Pagado frente a aún pendiente, por mes de emisión, en ${match[1]}.`,
  },
  {
    pattern: /^Ledgerly ([0-9][A-Za-z0-9.-]*) · everything is stored on this device$/,
    render: (language, match) =>
      language === 'hi'
        ? `Ledgerly ${match[1]} · सब कुछ इसी डिवाइस पर संग्रहीत है`
        : `Ledgerly ${match[1]} · todo se guarda en este dispositivo`,
  },
  {
    pattern: /^Number (.+) has been allocated and the details are now frozen\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `नंबर ${match[1]} आवंटित कर दिया गया है और विवरण अब स्थिर हैं।`
        : `Se ha asignado el número ${match[1]} y los datos han quedado fijados.`,
  },
  {
    pattern: /^([A-Z]{3}) · overdue since (.+)$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]} · ${localizeDate(language, match[2])} से अतिदेय`
        : `${match[1]} · vencido desde el ${localizeDate(language, match[2])}`,
  },
  {
    pattern: /^(.+) · ((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4})$/,
    render: (language, match) => `${match[1]} · ${localizeDate(language, match[2])}`,
  },
  {
    pattern: /^· overdue since (.+)$/,
    render: (language, match) =>
      language === 'hi'
        ? `· ${localizeDate(language, match[1])} से अतिदेय`
        : `· vencido desde el ${localizeDate(language, match[1])}`,
  },
  {
    pattern: /^Issuing will allocate (.+)$/,
    render: (language, match) =>
      language === 'hi' ? `जारी करने पर ${match[1]} आवंटित होगा` : `Al emitirlo se asignará ${match[1]}`,
  },
  {
    pattern: /^This will become (.+)$/,
    render: (language, match) =>
      language === 'hi' ? `यह ${match[1]} बनेगा` : `Esto se convertirá en ${match[1]}`,
  },
  {
    pattern: /^Created from estimate (.+)$/,
    render: (language, match) =>
      language === 'hi'
        ? `अनुमान ${localizePlaceholder(language, match[1])} से बनाया गया`
        : `Creado a partir del presupuesto ${localizePlaceholder(language, match[1])}`,
  },
  {
    pattern: /^Already converted to (.+)$/,
    render: (language, match) =>
      language === 'hi'
        ? `पहले ही ${localizePlaceholder(language, match[1])} में बदला गया`
        : `Ya se convirtió en ${localizePlaceholder(language, match[1])}`,
  },
  {
    pattern: /^Client: (.+)\. Tap to change\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `ग्राहक: ${match[1]}। बदलने के लिए टैप करें।`
        : `Cliente: ${match[1]}. Toca para cambiarlo.`,
  },
  {
    pattern: /^LINE (\d+)$/,
    render: (language, match) => (language === 'hi' ? `लाइन ${match[1]}` : `PARTIDA ${match[1]}`),
  },
  {
    pattern: /^Fill line (\d+) from the service catalog$/,
    render: (language, match) =>
      language === 'hi'
        ? `लाइन ${match[1]} को सेवा कैटलॉग से भरें`
        : `Rellenar la partida ${match[1]} desde el catálogo de servicios`,
  },
  {
    pattern: /^Remove line (\d+)$/,
    render: (language, match) =>
      language === 'hi' ? `लाइन ${match[1]} हटाएँ` : `Eliminar la partida ${match[1]}`,
  },
  {
    pattern: /^Line amount: (.+)$/,
    render: (language, match) => (language === 'hi' ? `लाइन राशि: ${match[1]}` : `Importe de la partida: ${match[1]}`),
  },
  {
    pattern: /^Discount \((.+)\)$/,
    render: (language, match) => (language === 'hi' ? `छूट (${match[1]})` : `Descuento (${match[1]})`),
  },
  {
    pattern: /^Tax \((.+)\)$/,
    render: (language, match) => (language === 'hi' ? `कर (${match[1]})` : `Impuesto (${match[1]})`),
  },
  {
    pattern: /^Issue this (invoice|estimate)\?$/,
    render: (language, match) =>
      language === 'hi'
        ? `यह ${localizeKind(language, match[1])} जारी करें?`
        : `¿Emitir ${match[1] === 'invoice' ? 'esta factura' : 'este presupuesto'}?`,
  },
  {
    pattern: /^It will be numbered (.+) and the client, business and amounts will be frozen\. This cannot be undone\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `इसे नंबर ${match[1]} दिया जाएगा और ग्राहक, व्यवसाय व राशियाँ स्थिर हो जाएँगी। इसे वापस नहीं किया जा सकता।`
        : `Se numerará como ${match[1]} y los datos del cliente, la empresa y los importes quedarán fijados. No se puede deshacer.`,
  },
  {
    pattern: /^(.+), (.+) at (.+), amount (.+)$/,
    render: (language, match) =>
      language === 'hi'
        ? `${match[1]}, ${match[2]} × ${match[3]}, राशि ${match[4]}`
        : `${match[1]}, ${match[2]} a ${match[3]}, importe ${match[4]}`,
  },
  {
    pattern: /^(invoice|estimate) (.+?) for (.+), (draft|issued|paid|overdue|void)$/,
    render: (language, match) =>
      language === 'hi'
        ? `${localizeKind(language, match[1])} ${localizePlaceholder(language, match[2])}: ${match[3]}, ${keepOrTranslate(
            language,
            match[4],
          )}`
        : `${localizeKind(language, match[1])} ${localizePlaceholder(language, match[2])} para ${match[3]}, ${keepOrTranslate(
            language,
            match[4],
          )}`,
  },
  {
    pattern: /^(invoice|estimate) (.+?) for (.+)$/,
    render: (language, match) =>
      language === 'hi'
        ? `${localizeKind(language, match[1])} ${localizePlaceholder(language, match[2])}: ${match[3]}`
        : `${localizeKind(language, match[1])} ${localizePlaceholder(language, match[2])} para ${match[3]}`,
  },
  {
    pattern: /^(.+?) The file is plain JSON at schema version ([^,]+), so you can read it, store it anywhere and import it back later\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `${keepOrTranslate(language, match[1])} फ़ाइल स्कीमा संस्करण ${match[2]} में सादा JSON है, इसलिए आप इसे पढ़ सकते हैं, कहीं भी रख सकते हैं और बाद में फिर आयात कर सकते हैं।`
        : `${keepOrTranslate(language, match[1])} El archivo es JSON sin cifrar con la versión de esquema ${match[2]}, por lo que puedes leerlo, guardarlo donde quieras e importarlo de nuevo más adelante.`,
  },
  {
    pattern: /^(.+) Nothing on this device has been changed\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `${keepOrTranslate(language, match[1])} इस डिवाइस पर कुछ भी नहीं बदला गया है।`
        : `${keepOrTranslate(language, match[1])} No se ha cambiado nada en este dispositivo.`,
  },
  {
    pattern: /^(.+) Your current data is untouched\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `${keepOrTranslate(language, match[1])} आपका मौजूदा डेटा सुरक्षित है।`
        : `${keepOrTranslate(language, match[1])} Tus datos actuales permanecen intactos.`,
  },
  {
    pattern: /^(.+) Restoring a backup below will replace it\.$/,
    render: (language, match) =>
      language === 'hi'
        ? `${keepOrTranslate(language, match[1])} नीचे बैकअप पुनर्स्थापित करने पर यह बदल जाएगा।`
        : `${keepOrTranslate(language, match[1])} Restaurar una copia de seguridad a continuación lo sustituirá.`,
  },
  {
    pattern: /^PDF saved to (.+)$/,
    render: (language, match) =>
      language === 'hi' ? `PDF यहाँ सहेजा गया: ${match[1]}` : `PDF guardado en ${match[1]}`,
  },
  {
    pattern: /^Saved to app storage: (.+)$/,
    render: (language, match) =>
      language === 'hi' ? `ऐप संग्रहण में सहेजा गया: ${match[1]}` : `Guardado en el almacenamiento de la aplicación: ${match[1]}`,
  },
  {
    pattern: /^Downloaded (.+)\.$/,
    render: (language, match) =>
      language === 'hi' ? `${match[1]} डाउनलोड किया गया।` : `Se descargó ${match[1]}.`,
  },
  {
    pattern: /^Revenue chart\. (.+)$/,
    render: (language, match) => {
      const segments = match[1].split('. ').map((segment) => {
        const values = /^([^:]+): (.+) paid, (.+) outstanding$/.exec(segment) as RegexMatch | null;
        if (!values) return segment;
        const month = keepOrTranslate(language, values[1]);
        return language === 'hi'
          ? `${month}: ${values[2]} भुगतान किया गया, ${values[3]} बकाया`
          : `${month}: ${values[2]} pagado, ${values[3]} pendiente`;
      });
      return language === 'hi' ? `राजस्व चार्ट। ${segments.join('। ')}` : `Gráfico de ingresos. ${segments.join('. ')}`;
    },
  },
  {
    pattern: /^(Invoice|Estimate) (.+) · (.+) · Issued (.+) · (Due|Valid until) (.+) · Total (.+)$/,
    render: (language, match) =>
      language === 'hi'
        ? `${keepOrTranslate(language, match[1])} ${localizePlaceholder(language, match[2])} · ${match[3]} · ${localizeDate(
            language,
            match[4],
          )} को जारी · ${keepOrTranslate(language, match[5])} ${localizeDate(language, match[6])} · कुल ${match[7]}`
        : `${keepOrTranslate(language, match[1])} ${localizePlaceholder(language, match[2])} · ${
            match[3]
          } · Emitido el ${localizeDate(language, match[4])} · ${keepOrTranslate(language, match[5])} ${localizeDate(
            language,
            match[6],
          )} · Total ${match[7]}`,
  },
  {
    pattern: /^(Invoice|Estimate) (.+) - (.+)$/,
    render: (language, match) =>
      `${keepOrTranslate(language, match[1])} ${localizePlaceholder(language, match[2])} - ${match[3]}`,
  },
  {
    pattern: /^Issued (.+)$/,
    render: (language, match) =>
      language === 'hi'
        ? `${localizeDate(language, match[1])} को जारी`
        : `Emitido el ${localizeDate(language, match[1])}`,
  },
  {
    pattern: /^Due (.+)$/,
    render: (language, match) =>
      language === 'hi' ? `देय ${localizeDate(language, match[1])}` : `Vence el ${localizeDate(language, match[1])}`,
  },
  {
    pattern: /^Valid until (.+)$/,
    render: (language, match) =>
      language === 'hi'
        ? `${localizeDate(language, match[1])} तक मान्य`
        : `Válido hasta el ${localizeDate(language, match[1])}`,
  },
  {
    pattern: /^Status: (Draft|Issued|Paid|Overdue|Void)$/,
    render: (language, match) =>
      `${keepOrTranslate(language, 'Status')}: ${keepOrTranslate(language, match[1])}`,
  },
  {
    pattern: /^(.+): (.+)$/,
    render: (language, match) => `${translate(language, match[1])}: ${match[2]}`,
  },
] as const;

export function translate(language: Language, text: string): string {
  if (language === 'en') return text;

  const exact = lookup(language, text);
  if (exact !== undefined) return exact;

  for (const rule of DYNAMIC_RULES) {
    const match = rule.pattern.exec(text) as RegexMatch | null;
    if (match) return rule.render(language, match);
  }

  return text;
}

export function composeAccessibilityLabel(
  language: Language,
  label: string,
  value: string,
  localizeValue = false,
): string {
  return `${translate(language, label)}: ${localizeValue ? translate(language, value) : value}`;
}
