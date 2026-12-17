/* Artistry Estimates — app UI */
(function () {
  "use strict";
  var APP_VERSION = "v1.15";
  var SETTINGS_KEY = "ae-settings";
  var SUITE_CONN_KEY = "artistry-suite-connection";
  var ESTIMATES_KEY = "ae-estimates";
  var CLIENTS_KEY = "ae-clients";
  var QUEUE_KEY = "ae-sheet-queue";
  var FOLDERS = ["driveways", "pooldecks", "walkways", "patios", "extensions"];
  /* Folder icons and the open-folder state live at the top so they are always set before any
     click handler (e.g. the Folders button on the start screen) can call renderFolders(). */
  var openFolder = null;
  var FOLDER_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></svg>';
  var TRASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>';
  var P = window.AEProposal;

  /* ---------------- UI text (app only; proposals stay in English) ---------------- */
  var UI = {
    en: {
      home: "Home", hub: "Hub", muteAria: "Mute sounds", unmuteAria: "Turn sounds on",
      estimateMaker: "Estimate Maker", folders: "Folders", settings: "Settings",
      client: "Client", clientName: "Client Name", clientPh: "e.g. John Smith",
      street: "Street", streetPh: "e.g. 123 Green Ave", streetHint: "Number and street only. This is what goes in the file name.",
      city: "City", cityPh: "e.g. Palm Beach Gardens",
      state: "State", statePh: "FL",
      zip: "Zip", zipPh: "e.g. 33410",
      phone: "Phone", phonePh: "e.g. (561) 555-1234",
      clientEmail: "Email", emailPh: "e.g. jane@email.com",
      contactHint: "Fill in whatever you have. Missing or corrected info is added to that client's row when you hit Save.",
      emailWarn: "That email doesn't look quite right. You can still save.",
      zipWarn: "Zip should be 5 digits (or 9 with a dash).",
      phoneWarn: "That phone number looks short. You can still save.",
      descTitle: "Page 1 Description", descPh: "Paste the project description from Artistry Templates",
      paste: "Paste", clearText: "Clear text", pasteFailed: "Couldn't read the clipboard. Long-press the box and choose Paste.",
      money: "Price", totalCost: "Total Project Cost", totalPh: "e.g. 15,000",
      permit: "Permit", permitNo: "No Permit", permitYes: "Permit",
      permitFee: "Permit Fee (optional)", feePh: "e.g. 1,000",
      feeHint: "Leave blank and the proposal uses the no-permit breakdown and schedule.",
      project: "Project", choose: "Choose…",
      area: "Area", areaHint: "Tap every area on this job. The pages are added in the order you tap.", driveway: "Driveway", patio: "Patio", poolDeck: "Pool Deck", walkway: "Walkway",
      jobType: "Job Type", install: "Install", expand: "Expand", repair: "Repair", powerwash: "Power Wash / Seal",
      material: "Material", paver: "Paver", travertine: "Travertine", marble: "Marble", porcelain: "Porcelain",
      quotedMaterial: "Quoted Material",
      summary: "Proposal Summary", saveTitle: "Save", saveTo: "Save to folder", save: "Save Estimate",
      newEstimate: "New Estimate", closeProject: "Close Project", confirmClose: "You have unsaved changes. Close without saving?", closeNoSave: "Close Without Saving",
      clientEmailCard: "Client Email", copy: "Copy", copied: "Copied!", copyFailedShort: "Copy failed",
      driveTitle: "Google Drive saving", driveD: "Saves each estimate PDF to Artistry Suite › Artistry Estimates in Google Drive. Uses the same private key as the client list.",
      driveUrl: "Contracts connection URL", driveTest: "Test Drive connection", driveTesting: "Testing…", driveOk: "Connected to Google Drive saving.",
      driveBadKey: "The private key was not accepted. Check the Private key above.", driveBadUrl: "Could not connect. Check the URL.", driveNeedUrl: "Paste the Contracts connection URL first.",
      driveNeedKey: "Add the Private key under Client list connection first.",
      driveFolderLbl: "Drive client folder", driveFolderHint: "Artistry Suite › Artistry Estimates › category › this folder. You can change the name.",
      driveSaving: "Saving to Drive…", driveSaved: "Saved to Drive ✓", driveOpen: "Open in Drive", driveReplaced: "(updated)",
      driveFailed: "Drive upload failed", driveRetry: "Retry", driveWaiting: "Will save to Drive when online", driveNotReady: "Drive: complete the estimate (total, job type, area) to save the PDF.",
      driveAuth: "Drive upload failed: the private key was not accepted.",
      openFromDrive: "Open from Drive", driveSearchPh: "Search by client or street", driveLoading: "Loading from Drive…",
      driveNoProjects: "No project files in Drive yet. Save an estimate to create one.", driveNoMatch: "No matches.",
      driveListFail: "Could not load the list from Drive. Check the connection and try again.", driveNeedsUpdate: "The Drive script needs its update (new version) before project files can be opened.",
      driveOnDevice: "On this device", driveSavedAt: "Saved {when}", driveOpenedFrom: "Opened from Drive", driveOpenFail: "Could not open this project file.",
      driveProjectSaved: "Project file saved", driveProjectFailed: "Project file not saved",
      conflictMsg: "This estimate was changed on another device.", conflictWhen: "Drive copy saved {when}",
      conflictOverwrite: "Overwrite", conflictLoad: "Load newer", driveConflict: "Changed on another device", driveReview: "Review",
      driveConflictKept: "Not saved to Drive. The newer Drive copy was kept.",
      pickGuardMsg: "Save current project first before opening a new one?", pickGuardSave: "Save & Continue", pickGuardDiscard: "Don't Save", pickGuardCancel: "Cancel",
      saved: "Saved to {folder}", needName: "Add the client's name first.",
      savedSheet: "Saved to sheet", willSync: "Will sync when online", syncPending: "Waiting to sync to the sheet…",
      exportTitle: "Export", format: "Format", pages: "Pages", full: "Full", partial: "Partial (pages 1–3)", partial4: "Partial (pages 1–4)",
      exportBtn: "Create & Share", previewBtn: "Preview Pages 1–3", previewBtn4: "Preview Pages 1–4", printBtn: "Print",
      preparingPrint: "Preparing the proposal for printing…", printFailed: "Something went wrong preparing the print. Try again.", share: "Share", download: "Download",
      fileWillBe: "File: {name}", filesWillBe: "{n} JPEG files: {name} - Page 1.jpg …",
      working: "Working…", buildingPdf: "Building the PDF…", buildingJpeg: "Making the JPEG images…", buildingPreview: "Building the preview…",
      exported: "Ready: {name}", exportedN: "Ready: {n} JPEG images", exportFailed: "Something went wrong making the file. Try again.",
      needTotal: "Type the Total Project Cost.", needJob: "Choose a Job Type.", needArea: "Choose the Area for an install.",
      feeTooBig: "The permit fee has to be less than the total.",
      permitNoFee: "Permit is on but no fee is typed, so the no-permit breakdown and schedule are used.",
      descMismatch: "Heads up: the description mentions {found}, but the Total box says {total}.",
      descFit: "Description fits on page 1 at {size} pt.", descShrunk: "Description shrunk to {size} pt to fit page 1.",
      descOverflow: "The description is too long for page 1. Only the first {drawn} of {lines} lines fit. Shorten it.",
      descEmpty: "The description box is empty, so page 1 will be blank.",
      sumProposal: "Proposal", sumDescLines: "Your pasted description",
      sumCost: "Cost Breakdown", sumDeposit: "Deposit Schedule", sumNoPage4: "Pick a Job Type (and Area) to choose page 4",
      sumNo45: "No material page for this job", sumClosing: "Why Seal, Our Work in the Area, Why Choose Us, Gallery, Terms (2 pages)",
      sumPages: "Full proposal: {n} pages · Partial: {p} pages",
      photosTitle: "Project Images", photosHint: "Optional. Import the AR images, one per area, up to 4. They become page 2 of the proposal, photos only.",
      importImages: "Import Images", photosCount: "{n} of {max} images", photosFull: "Maximum of {max} images. Remove one to add another.",
      photosTooMany: "Only {n} added (maximum {max}).", photosBad: "Some files could not be read as images.",
      photosWorking: "Preparing images…", photoRemove: "Remove image {n}", photoAlt: "Image {n}",
      photosSaveFail: "Saved, but the images could not be stored on this device.", photosLoadFail: "The saved images could not be loaded.",
      sumPhotos: "Project Images", sumPhotosOne: "1 image, photos only", sumPhotosMany: "{n} images, photos only",
      dep5050: "50 / 50", dep403030: "40 / 30 / 30", depPermit: "with permit fee", depNoPermit: "no permit",
      depStone: "(travertine/marble is always 50/50)",
      pg_4: "Repair", pg_5: "Pressure Washing & Sealing", pg_6: "Patio / Walkway Installation", pg_7: "Pool Deck Installation",
      pg_8: "Driveway Installation", pg_9: "Expansion", pg_10: "Travertine / Marble (Atlantic Stone)", pg_11: "Paver Styles (Tremron)",
      allFolders: "All folders",
      f_driveways: "Driveways", f_pooldecks: "Pool Decks", f_walkways: "Walkways", f_patios: "Patios", f_extensions: "Extensions",
      count0: "No estimates", count1: "1 estimate", countN: "{n} estimates",
      emptyFolder: "No saved estimates in this folder yet.", deleteAria: "Delete estimate",
      confirmDelete: "Delete the saved estimate for {name}? This can't be undone.", deleted: "Estimate deleted",
      editing: "Editing saved estimate: {name}", noName: "(no name)",
      language: "Language", languageD: "Changes the app's buttons and menus. Proposals stay in English.",
      appearance: "Appearance", dark: "Dark", light: "Light", sound: "Sound", on: "On", off: "Off",
      defaultPermit: "Default permit", defaultPermitD: "Pre-selected on every new estimate.",
      defaultExport: "Default export", defaultExportD: "Pre-selected when you export.",
      backup: "Backup & Restore", backupBtn: "Back Up Saved Estimates", restoreBtn: "Restore From File",
      backupCount: "Saved on this phone: {n}.", backupNone: "There are no saved estimates to back up yet.",
      pickClient: "Pick client from list", pickSearchPh: "Search by name or street", close: "Close",
      pickNeedSetup: "The client list isn't connected yet. Go to Settings > Client list connection and enter the URL and key. You can keep typing the client by hand until then.",
      goSettings: "Open Settings", pickLoading: "Loading clients…", pickNone: "No clients match.", pickEmpty: "The list is empty.",
      pickFresh: "{n} clients · updated just now", pickCached: "Offline or unreachable. Showing the saved list ({n} clients, saved {when}).",
      pickFailNoCache: "Couldn't reach the client list and nothing is saved on this phone yet.",
      picked: "Filled in {name}",
      sheetTitle: "Client list connection", sheetD: "Lets you pick clients from your Artistry Suite Data sheet.",
      sheetShared: "Shared with other Artistry apps on this device",
      sheetUrl: "Connection URL", sheetKey: "Private key", sheetKeyPh: "Paste your key", testConn: "Test connection",
      testing: "Testing…", testNeed: "Enter the URL and the key first.", testOk: "Connected. Found {n} clients.",
      testBadKey: "The URL answered but rejected the key. Check the key.", testFail: "Couldn't connect. Check the URL, your internet, and that the script is deployed for Anyone.",
      backupDone: "Backup file created", restoreDone: "Restored: {n}", restoreBad: "That file isn't an Artistry Estimates backup.",
      updateReady: "New version ready, tap to refresh"
    },
    es: {
      home: "Inicio", hub: "Central", muteAria: "Silenciar sonidos", unmuteAria: "Activar sonidos",
      estimateMaker: "Crear Estimado", folders: "Carpetas", settings: "Ajustes",
      client: "Cliente", clientName: "Nombre del Cliente", clientPh: "ej. John Smith",
      street: "Calle", streetPh: "ej. 123 Green Ave", streetHint: "Solo número y calle. Esto es lo que va en el nombre del archivo.",
      city: "Ciudad", cityPh: "ej. Palm Beach Gardens",
      state: "Estado", statePh: "FL",
      zip: "Código postal", zipPh: "ej. 33410",
      phone: "Teléfono", phonePh: "ej. (561) 555-1234",
      clientEmail: "Correo", emailPh: "ej. jane@email.com",
      contactHint: "Complete lo que tenga. Lo que falte o se corrija se agrega a la fila de ese cliente al pulsar Guardar.",
      emailWarn: "Ese correo no se ve bien. Aun así puede guardar.",
      zipWarn: "El código postal debe tener 5 dígitos (o 9 con un guion).",
      phoneWarn: "Ese teléfono se ve corto. Aun así puede guardar.",
      descTitle: "Descripción de la Página 1", descPh: "Pegue la descripción del proyecto de Artistry Templates",
      paste: "Pegar", clearText: "Borrar texto", pasteFailed: "No se pudo leer el portapapeles. Mantenga presionado el cuadro y elija Pegar.",
      money: "Precio", totalCost: "Costo Total del Proyecto", totalPh: "ej. 15,000",
      permit: "Permiso", permitNo: "Sin Permiso", permitYes: "Con Permiso",
      permitFee: "Costo del Permiso (opcional)", feePh: "ej. 1,000",
      feeHint: "Si lo deja en blanco, la propuesta usa el desglose y el calendario sin permiso.",
      project: "Proyecto", choose: "Elegir…",
      area: "Área", areaHint: "Toque cada área de este trabajo. Las páginas se agregan en el orden en que las toque.", driveway: "Entrada", patio: "Patio", poolDeck: "Piscina", walkway: "Camino",
      jobType: "Tipo de Trabajo", install: "Instalar", expand: "Ampliar", repair: "Reparar", powerwash: "Lavado / Sellado",
      material: "Material", paver: "Adoquín", travertine: "Travertino", marble: "Mármol", porcelain: "Porcelanato",
      quotedMaterial: "Material Cotizado",
      summary: "Resumen de la Propuesta", saveTitle: "Guardar", saveTo: "Guardar en carpeta", save: "Guardar Estimado",
      newEstimate: "Nuevo Estimado", closeProject: "Cerrar Proyecto", confirmClose: "Tiene cambios sin guardar. ¿Cerrar sin guardar?", closeNoSave: "Cerrar Sin Guardar",
      clientEmailCard: "Correo del Cliente", copy: "Copiar", copied: "¡Copiado!", copyFailedShort: "No se pudo copiar",
      driveTitle: "Guardar en Google Drive", driveD: "Guarda cada estimado en PDF en Artistry Suite › Artistry Estimates en Google Drive. Usa la misma clave privada que la lista de clientes.",
      driveUrl: "URL de conexión de Contratos", driveTest: "Probar conexión con Drive", driveTesting: "Probando…", driveOk: "Conectado para guardar en Google Drive.",
      driveBadKey: "La clave privada no fue aceptada. Revise la Clave privada de arriba.", driveBadUrl: "No se pudo conectar. Revise la URL.", driveNeedUrl: "Primero pegue la URL de conexión de Contratos.",
      driveNeedKey: "Primero agregue la Clave privada en Conexión de la lista de clientes.",
      driveFolderLbl: "Carpeta del cliente en Drive", driveFolderHint: "Artistry Suite › Artistry Estimates › categoría › esta carpeta. Puede cambiar el nombre.",
      driveSaving: "Guardando en Drive…", driveSaved: "Guardado en Drive ✓", driveOpen: "Abrir en Drive", driveReplaced: "(actualizado)",
      driveFailed: "Falló la subida a Drive", driveRetry: "Reintentar", driveWaiting: "Se guardará en Drive cuando haya conexión", driveNotReady: "Drive: complete el estimado (total, tipo de trabajo, área) para guardar el PDF.",
      driveAuth: "Falló la subida a Drive: la clave privada no fue aceptada.",
      openFromDrive: "Abrir desde Drive", driveSearchPh: "Buscar por cliente o calle", driveLoading: "Cargando desde Drive…",
      driveNoProjects: "Todavía no hay archivos de proyecto en Drive. Guarde un estimado para crear uno.", driveNoMatch: "Sin resultados.",
      driveListFail: "No se pudo cargar la lista desde Drive. Revise la conexión e intente de nuevo.", driveNeedsUpdate: "El script de Drive necesita su actualización (nueva versión) antes de poder abrir archivos de proyecto.",
      driveOnDevice: "En este dispositivo", driveSavedAt: "Guardado {when}", driveOpenedFrom: "Abierto desde Drive", driveOpenFail: "No se pudo abrir este archivo de proyecto.",
      driveProjectSaved: "Archivo de proyecto guardado", driveProjectFailed: "Archivo de proyecto no guardado",
      conflictMsg: "Este estimado fue modificado en otro dispositivo.", conflictWhen: "Copia en Drive guardada {when}",
      conflictOverwrite: "Sobrescribir", conflictLoad: "Cargar el más reciente", driveConflict: "Modificado en otro dispositivo", driveReview: "Revisar",
      driveConflictKept: "No se guardó en Drive. Se conservó la copia más reciente de Drive.",
      pickGuardMsg: "¿Guardar el proyecto actual antes de abrir uno nuevo?", pickGuardSave: "Guardar y Continuar", pickGuardDiscard: "No Guardar", pickGuardCancel: "Cancelar",
      saved: "Guardado en {folder}", needName: "Primero escriba el nombre del cliente.",
      savedSheet: "Guardado en la hoja", willSync: "Se sincronizará cuando haya conexión", syncPending: "Esperando para sincronizar con la hoja…",
      exportTitle: "Exportar", format: "Formato", pages: "Páginas", full: "Completa", partial: "Parcial (páginas 1–3)", partial4: "Parcial (páginas 1–4)",
      exportBtn: "Crear y Compartir", previewBtn: "Vista Previa Páginas 1–3", previewBtn4: "Vista Previa Páginas 1–4", printBtn: "Imprimir",
      preparingPrint: "Preparando la propuesta para imprimir…", printFailed: "Algo salió mal al preparar la impresión. Intente de nuevo.", share: "Compartir", download: "Descargar",
      fileWillBe: "Archivo: {name}", filesWillBe: "{n} archivos JPEG: {name} - Page 1.jpg …",
      working: "Trabajando…", buildingPdf: "Creando el PDF…", buildingJpeg: "Creando las imágenes JPEG…", buildingPreview: "Creando la vista previa…",
      exported: "Listo: {name}", exportedN: "Listo: {n} imágenes JPEG", exportFailed: "Algo salió mal al crear el archivo. Intente de nuevo.",
      needTotal: "Escriba el Costo Total del Proyecto.", needJob: "Elija el Tipo de Trabajo.", needArea: "Elija el Área para una instalación.",
      feeTooBig: "El costo del permiso debe ser menor que el total.",
      permitNoFee: "El permiso está activado pero no hay costo, así que se usa el desglose y calendario sin permiso.",
      descMismatch: "Atención: la descripción menciona {found}, pero el Total dice {total}.",
      descFit: "La descripción cabe en la página 1 a {size} pt.", descShrunk: "La descripción se redujo a {size} pt para caber en la página 1.",
      descOverflow: "La descripción es muy larga para la página 1. Solo caben {drawn} de {lines} líneas. Acórtela.",
      descEmpty: "La descripción está vacía, así que la página 1 quedará en blanco.",
      sumProposal: "Propuesta", sumDescLines: "Su descripción pegada",
      sumCost: "Desglose de Costos", sumDeposit: "Calendario de Depósitos", sumNoPage4: "Elija Tipo de Trabajo (y Área) para la página 4",
      sumNo45: "Sin página de material para este trabajo", sumClosing: "Por qué sellar, Nuestro trabajo, Por qué elegirnos, Galería, Términos (2 páginas)",
      sumPages: "Propuesta completa: {n} páginas · Parcial: {p} páginas",
      photosTitle: "Imágenes del proyecto", photosHint: "Opcional. Importe las imágenes de AR, una por área, hasta 4. Forman la página 2 de la propuesta, solo fotos.",
      importImages: "Importar imágenes", photosCount: "{n} de {max} imágenes", photosFull: "Máximo {max} imágenes. Quite una para agregar otra.",
      photosTooMany: "Solo se agregaron {n} (máximo {max}).", photosBad: "Algunos archivos no se pudieron leer como imágenes.",
      photosWorking: "Preparando imágenes…", photoRemove: "Quitar imagen {n}", photoAlt: "Imagen {n}",
      photosSaveFail: "Guardado, pero las imágenes no se pudieron guardar en este dispositivo.", photosLoadFail: "No se pudieron cargar las imágenes guardadas.",
      sumPhotos: "Imágenes del proyecto", sumPhotosOne: "1 imagen, solo fotos", sumPhotosMany: "{n} imágenes, solo fotos",
      dep5050: "50 / 50", dep403030: "40 / 30 / 30", depPermit: "con costo de permiso", depNoPermit: "sin permiso",
      depStone: "(travertino/mármol siempre es 50/50)",
      pg_4: "Reparación", pg_5: "Lavado a Presión y Sellado", pg_6: "Instalación de Patio / Camino", pg_7: "Instalación de Piscina",
      pg_8: "Instalación de Entrada", pg_9: "Ampliación", pg_10: "Travertino / Mármol (Atlantic Stone)", pg_11: "Estilos de Adoquín (Tremron)",
      allFolders: "Todas las carpetas",
      f_driveways: "Entradas", f_pooldecks: "Piscinas", f_walkways: "Caminos", f_patios: "Patios", f_extensions: "Ampliaciones",
      count0: "Sin estimados", count1: "1 estimado", countN: "{n} estimados",
      emptyFolder: "Todavía no hay estimados en esta carpeta.", deleteAria: "Borrar estimado",
      confirmDelete: "¿Borrar el estimado de {name}? No se puede deshacer.", deleted: "Estimado borrado",
      editing: "Editando estimado guardado: {name}", noName: "(sin nombre)",
      language: "Idioma", languageD: "Cambia los botones y menús de la app. Las propuestas siguen en inglés.",
      appearance: "Apariencia", dark: "Oscuro", light: "Claro", sound: "Sonido", on: "Sí", off: "No",
      defaultPermit: "Permiso predeterminado", defaultPermitD: "Se preselecciona en cada estimado nuevo.",
      defaultExport: "Exportación predeterminada", defaultExportD: "Se preselecciona al exportar.",
      backup: "Copia de Seguridad", backupBtn: "Respaldar Estimados", restoreBtn: "Restaurar Desde Archivo",
      backupCount: "Guardados en este teléfono: {n}.", backupNone: "Todavía no hay estimados para respaldar.",
      pickClient: "Elegir cliente de la lista", pickSearchPh: "Buscar por nombre o calle", close: "Cerrar",
      pickNeedSetup: "La lista de clientes aún no está conectada. Vaya a Ajustes > Conexión de lista de clientes e ingrese la URL y la clave. Mientras tanto puede escribir el cliente a mano.",
      goSettings: "Abrir Ajustes", pickLoading: "Cargando clientes…", pickNone: "Ningún cliente coincide.", pickEmpty: "La lista está vacía.",
      pickFresh: "{n} clientes · actualizado ahora", pickCached: "Sin conexión. Mostrando la lista guardada ({n} clientes, guardada {when}).",
      pickFailNoCache: "No se pudo conectar y todavía no hay lista guardada en este teléfono.",
      picked: "Se llenó {name}",
      sheetTitle: "Conexión de lista de clientes", sheetD: "Permite elegir clientes de su hoja Artistry Suite Data.",
      sheetShared: "Compartido con otras apps de Artistry en este dispositivo",
      sheetUrl: "URL de conexión", sheetKey: "Clave privada", sheetKeyPh: "Pegue su clave", testConn: "Probar conexión",
      testing: "Probando…", testNeed: "Primero ingrese la URL y la clave.", testOk: "Conectado. Se encontraron {n} clientes.",
      testBadKey: "La URL respondió pero rechazó la clave. Revise la clave.", testFail: "No se pudo conectar. Revise la URL, el internet y que el script esté publicado para Cualquiera.",
      backupDone: "Copia de seguridad creada", restoreDone: "Restaurados: {n}", restoreBad: "Ese archivo no es una copia de Artistry Estimates.",
      updateReady: "Nueva versión lista, toque para actualizar"
    }
  };

  function fmt(s, vars) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; }); }
  var settings = { lang: "en", theme: "dark", sound: "on", defaultPermit: "no", defaultExport: "full", sheetUrl: "", sheetKey: "", driveUrl: "" };
  try {
    var ss = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (ss && typeof ss === "object") for (var k in settings) if (ss[k]) settings[k] = ss[k];
  } catch (e) {}
  function readSharedConnection() {
    try {
      var c = JSON.parse(localStorage.getItem(SUITE_CONN_KEY) || "null");
      if (c && typeof c === "object" && (c.url || c.key)) {
        if (c.url) settings.sheetUrl = String(c.url);
        if (c.key) settings.sheetKey = String(c.key);
        return true;
      }
    } catch (e) {}
    return false;
  }
  function writeSharedConnection() {
    try {
      localStorage.setItem(SUITE_CONN_KEY, JSON.stringify({ url: settings.sheetUrl || "", key: settings.sheetKey || "" }));
    } catch (e) {}
  }
  function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }
  function saveConnection() { saveSettings(); writeSharedConnection(); }
  if (!readSharedConnection() && settings.sheetUrl && settings.sheetKey) writeSharedConnection();
  // Translate. If a key is missing in the current language, use English; if it is missing there too, never show the raw key:
  // use the English text stored on the matching element (data-i18n-fb), otherwise an empty string.
  function lookupText(key) {
    var tb = UI[settings.lang] || UI.en;
    if (tb[key] != null) return tb[key];
    if (UI.en[key] != null) return UI.en[key];
    return null;
  }
  function fallbackFromDom(key) {
    var sel = '[data-i18n="' + key + '"][data-i18n-fb], [data-i18n-ph="' + key + '"][data-i18n-ph-fb], [data-i18n-aria="' + key + '"][data-i18n-aria-fb]';
    var el = null;
    try { el = document.querySelector(sel); } catch (e) { return null; }
    if (!el) return null;
    return el.getAttribute("data-i18n-fb") || el.getAttribute("data-i18n-ph-fb") || el.getAttribute("data-i18n-aria-fb") || null;
  }
  function t(key, vars) {
    var v = lookupText(key);
    if (v == null) v = fallbackFromDom(key);
    if (v == null) v = "";
    return fmt(v, vars);
  }
  function folderName(id) { return t("f_" + id); }

  function loadEstimates() {
    try { var l = JSON.parse(localStorage.getItem(ESTIMATES_KEY) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function storeEstimates(list) { try { localStorage.setItem(ESTIMATES_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }

  var $ = function (id) { return document.getElementById(id); };
  var startEl = $("start"), appEl = $("app"), muteBtn = $("mute-btn"), toastEl = $("toast");
  var views = { form: $("view-form"), folders: $("view-folders"), settings: $("view-settings") };
  var F = {
    client: $("client"), street: $("street"), city: $("city"), state: $("state"), zip: $("zip"), phone: $("phone"), email: $("email"), desc: $("desc"), total: $("total"), permit: $("permit"), fee: $("fee"),
    job: $("job"), material: $("material"), quoted: $("quoted"), saveTo: $("save-to")
  };

  /* ---------------- sound: click on buttons, coin on Save. No startup sound. ---------------- */
  var audioCtx = null, buffers = { click: null, coin: null };
  function getCtx() { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; if (!audioCtx) audioCtx = new C(); return audioCtx; }
  function decode(ctx, data) {
    return new Promise(function (res, rej) {
      var done = false;
      function ok(b) { if (!done) { done = true; res(b); } }
      function no(e) { if (!done) { done = true; rej(e); } }
      try { var r = ctx.decodeAudioData(data, ok, no); if (r && r.then) r.then(ok, no); } catch (e) { no(e); }
    });
  }
  var soundsLoaded = false;
  function loadSounds() {
    if (soundsLoaded) return; soundsLoaded = true;
    var ctx = getCtx(); if (!ctx) return;
    ["click", "coin"].forEach(function (n) {
      fetch("./sounds/" + n + ".mp3").then(function (r) { return r.arrayBuffer(); })
        .then(function (d) { return decode(ctx, d); }).then(function (b) { buffers[n] = b; }).catch(function () {});
    });
  }
  function muted() { return settings.sound === "off"; }
  function playSound(name) {
    if (muted()) return;
    var ctx = getCtx(); if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    var b = buffers[name];
    if (!b) { loadSounds(); return; }
    var s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination);
    try { s.start(0); } catch (e) {}
  }
  document.addEventListener("pointerdown", function once() { loadSounds(); var c = getCtx(); if (c && c.state === "suspended") c.resume(); }, { once: true });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var snd = b.getAttribute("data-sound"); if (snd === "none") return;
    playSound(snd || "click");
  });
  function updateMuteUi() {
    muteBtn.classList.toggle("is-muted", muted());
    muteBtn.setAttribute("aria-pressed", muted() ? "true" : "false");
    muteBtn.setAttribute("aria-label", muted() ? t("unmuteAria") : t("muteAria"));
  }
  muteBtn.addEventListener("click", function () {
    settings.sound = muted() ? "on" : "off"; saveSettings(); updateMuteUi(); renderSettings(); playSound("click");
  });

  /* ---------------- toast / busy ---------------- */
  var toastTimer = null;
  function toast(msg, warn) {
    toastEl.textContent = msg; toastEl.classList.toggle("warn", !!warn); toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }
  function busy(on, msg) { $("busy").classList.toggle("hidden", !on); $("busy-text").textContent = msg || t("working"); }

  /* ---------------- navigation (same feel as Artistry Templates) ---------------- */
  var started = false, currentView = null;
  function showView(name, push) {
    for (var v in views) views[v].classList.toggle("hidden", v !== name);
    currentView = name;
    if (name === "folders") renderFolders();
    if (name === "settings") renderSettings();
    if (name === "form") render();
    window.scrollTo(0, 0);
    if (push !== false) { try { history.pushState({ view: name }, ""); } catch (e) {} }
  }
  function enterFromStart(name) {
    var first = !started; started = true;
    loadSounds(); playSound("click");
    showView(name);
    startEl.classList.toggle("quick", !first);
    document.body.classList.add("is-ready"); document.body.classList.remove("on-start");
    appEl.removeAttribute("aria-hidden"); startEl.setAttribute("aria-hidden", "true");
    startEl.classList.add("fade-out");
    setTimeout(function () { if (startEl.classList.contains("fade-out")) startEl.style.visibility = "hidden"; }, first ? 1500 : 500);
  }
  function goHome(fromPop) {
    startEl.style.visibility = ""; startEl.classList.add("quick"); startEl.removeAttribute("aria-hidden");
    void startEl.offsetWidth;
    startEl.classList.remove("fade-out"); document.body.classList.add("on-start");
    appEl.setAttribute("aria-hidden", "true"); currentView = null;
    if (!fromPop) { try { history.pushState({ view: "start" }, ""); } catch (e) {} }
  }
  $("go-form").addEventListener("click", function () { enterFromStart("form"); });
  $("go-folders").addEventListener("click", function () { openFolder = null; enterFromStart("folders"); });
  $("go-settings").addEventListener("click", function () { enterFromStart("settings"); });
  $("home-btn").addEventListener("click", function () { goHome(false); });
  $("hub-btn").addEventListener("click", function () {
    setTimeout(function () { location.assign("https://artistry-suite.github.io/"); }, 80);
  });
  try { history.replaceState({ view: "start" }, ""); } catch (e) {}
  window.addEventListener("popstate", function (e) {
    var v = e.state && e.state.view; if (!started) return;
    if (!v || v === "start") goHome(true);
    else {
      if (!startEl.classList.contains("fade-out")) { startEl.classList.add("fade-out"); document.body.classList.remove("on-start"); appEl.removeAttribute("aria-hidden"); }
      showView(v, false);
    }
  });

  /* ---------------- estimate state ---------------- */
  var editingId = null, saveToManual = false, pickedClient = null, sheetBaseline = null;
  var exportFormat = "pdf", exportMode = settings.defaultExport || "full";
  var lastFiles = null, lastDescInfo = null;

  function escapeHtml(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function formatMoneyInput(el) {
    var raw = String(el.value || "").trim(); if (!raw) return;
    var n = P.toNumber(raw); if (!(n > 0)) return;
    el.value = n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }
  /* ---------------- project areas (multi-select chips, v1.8) ---------------- */
  var selectedAreas = [];
  function recordAreas(rec) {
    // Fallback keeps working if an older cached proposal.js (without areasOf) is served with this app.js.
    if (P && typeof P.areasOf === "function") return P.areasOf(rec || {});
    rec = rec || {};
    var raw = Array.isArray(rec.areas) ? rec.areas : (rec.area ? [rec.area] : []);
    var known = { "driveway": 1, "patio": 1, "pool deck": 1, "walkway": 1 };
    var out = [];
    raw.forEach(function (a) {
      var k = String(a || "").trim().toLowerCase();
      if (known[k] && out.indexOf(k) < 0) out.push(k);
    });
    return out;
  }
  function areaName(a) { return t({ "driveway": "driveway", "patio": "patio", "pool deck": "poolDeck", "walkway": "walkway" }[a]) || ""; }
  function renderAreaChips() {
    document.querySelectorAll("#area-chips .area-chip").forEach(function (b) {
      var i = selectedAreas.indexOf(b.dataset.area), on = i >= 0;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.classList.toggle("on", on);
      var ord = b.querySelector(".area-order");
      if (ord) ord.textContent = on && selectedAreas.length > 1 ? String(i + 1) : "";
    });
  }
  function setSelectedAreas(list) { selectedAreas = recordAreas({ areas: list || [] }); renderAreaChips(); }
  var areaChipsEl = $("area-chips");
  if (areaChipsEl) areaChipsEl.addEventListener("click", function (e) {
    var b = e.target.closest(".area-chip"); if (!b) return;
    var a = b.dataset.area, i = selectedAreas.indexOf(a);
    if (i >= 0) selectedAreas.splice(i, 1); else selectedAreas.push(a);
    $("area-chips").classList.remove("need");
    clearResult(); renderAreaChips(); render();
  });

  /* ---------------- project images (v1.12) ----------------
     Up to 4 images (the AR photo + top-down view, one per area) become a new page 2 of the proposal.
     They are shrunk on import (long side 1600 px, JPEG 0.8). They are stored on this device in IndexedDB
     (localStorage as a fallback) next to the saved estimate, and are never sent to the Google Sheet. */
  var MAX_PHOTOS = (P && P.MAX_PHOTOS) || 4, PHOTO_LONG = 1600, PHOTO_Q = 0.8;
  var photos = [], photosDirty = false, photosLocked = false, photoSeq = 0;
  var photoSection = $("photos-section"), photoInput = $("photo-input"), photoBtn = $("photo-import-btn"), photoGrid = $("photo-grid"), photoCountEl = $("photo-count");
  // Only on when this page, this script and proposal.js all know about project images.
  var photosOn = !!(photoSection && photoInput && photoBtn && photoGrid && P && P.supportsPhotos === true);
  if (photosOn) photoSection.classList.remove("hidden");

  var PhotoStore = (function () {
    var DB = "ae-photos", ST = "photos", LS = "ae-photos-", dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise(function (res, rej) {
        if (!window.indexedDB) { rej(new Error("no indexedDB")); return; }
        var r = indexedDB.open(DB, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore(ST, { keyPath: "id" }); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error || new Error("open failed")); };
        r.onblocked = function () { rej(new Error("blocked")); };
      });
      dbp.catch(function () { dbp = null; });
      return dbp;
    }
    function run(mode, fn) {
      return open().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction(ST, mode), req = fn(tx.objectStore(ST));
          tx.oncomplete = function () { res(req ? req.result : undefined); };
          tx.onerror = tx.onabort = function () { rej(tx.error || new Error("transaction failed")); };
        });
      });
    }
    function blobToData(b) {
      return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; r.readAsDataURL(b); });
    }
    function dataToBlob(d) {
      var m = /^data:([^;,]*)(;base64)?,(.*)$/.exec(d) || [], bin = atob(m[3] || ""), a = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
      return new Blob([a], { type: m[1] || "image/jpeg" });
    }
    function lsDel(id) { try { localStorage.removeItem(LS + id); } catch (e) {} }
    function put(id, list) {
      if (!list.length) return del(id);
      var slim = list.map(function (p) { return { w: p.w, h: p.h, blob: p.blob }; });
      return run("readwrite", function (st) { return st.put({ id: id, photos: slim, updated: Date.now() }); })
        .then(function () { lsDel(id); return "idb"; })
        .catch(function () {
          // IndexedDB unavailable or full: try localStorage (data URLs).
          return Promise.all(slim.map(function (p) { return blobToData(p.blob).then(function (d) { return { w: p.w, h: p.h, data: d }; }); }))
            .then(function (arr) { localStorage.setItem(LS + id, JSON.stringify(arr)); return "ls"; });
        });
    }
    function get(id) {
      return run("readonly", function (st) { return st.get(id); }).catch(function () { return null; }).then(function (rec) {
        if (rec && rec.photos && rec.photos.length) return rec.photos;
        try {
          var raw = localStorage.getItem(LS + id);
          if (raw) return JSON.parse(raw).map(function (p) { return { w: p.w, h: p.h, blob: dataToBlob(p.data) }; });
        } catch (e) {}
        return [];
      });
    }
    function del(id) {
      lsDel(id);
      return run("readwrite", function (st) { return st["delete"](id); }).catch(function () {});
    }
    return { put: put, get: get, del: del };
  })();

  function revokePhotos() { photos.forEach(function (p) { if (p.url) { try { URL.revokeObjectURL(p.url); } catch (e) {} } }); }
  function makePhoto(w, h, blob) { return { id: "ph" + (++photoSeq), w: w, h: h, blob: blob, url: URL.createObjectURL(blob) }; }
  function setPhotos(list) {
    revokePhotos();
    photos = (list || []).slice(0, MAX_PHOTOS).map(function (p) { return makePhoto(p.w, p.h, p.blob); });
    photosDirty = false;
    renderPhotos();
  }
  function renderPhotos() {
    if (!photosOn) return;
    photoGrid.innerHTML = photos.map(function (p, i) {
      return '<div class="ph" data-ph="' + p.id + '"><img src="' + p.url + '" alt="' + escapeHtml(t("photoAlt", { n: i + 1 })) + '">' +
        '<span class="ph-n">' + (i + 1) + '</span><button type="button" class="ph-x" data-ph-remove="' + p.id + '" aria-label="' + escapeHtml(t("photoRemove", { n: i + 1 })) + '">×</button></div>';
    }).join("");
    photoCountEl.textContent = photos.length ? t("photosCount", { n: photos.length, max: MAX_PHOTOS }) : "";
    photoBtn.disabled = photos.length >= MAX_PHOTOS;
  }
  function loadImageFile(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); res(img); };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error("not an image")); };
      img.src = url;
    });
  }
  // Downscale (long side PHOTO_LONG) and re-encode as JPEG. Transparent PNG areas become white.
  function shrinkImage(file) {
    return loadImageFile(file).then(function (img) {
      var sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
      if (!(sw > 0 && sh > 0)) throw new Error("empty image");
      var k = Math.min(1, PHOTO_LONG / Math.max(sw, sh));
      var w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      var ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
      return new Promise(function (res, rej) {
        c.toBlob(function (b) { c.width = c.height = 0; b ? res({ w: w, h: h, blob: b }) : rej(new Error("encode failed")); }, "image/jpeg", PHOTO_Q);
      });
    });
  }
  function importPhotoFiles(files) {
    var room = MAX_PHOTOS - photos.length;
    if (room <= 0) { toast(t("photosFull", { max: MAX_PHOTOS }), true); return Promise.resolve(); }
    var take = files.slice(0, room), skipped = files.length - take.length, bad = 0, added = [];
    busy(true, t("photosWorking"));
    // One at a time keeps memory low on a phone and keeps the import order.
    return take.reduce(function (chain, f) {
      return chain.then(function () { return shrinkImage(f).then(function (r) { added.push(r); }, function () { bad++; }); });
    }, Promise.resolve()).then(function () {
      busy(false);
      added.forEach(function (r) { if (photos.length < MAX_PHOTOS) photos.push(makePhoto(r.w, r.h, r.blob)); });
      if (added.length) { photosDirty = true; photosLocked = false; clearResult(); }
      renderPhotos(); render();
      if (bad) toast(t("photosBad"), true);
      else if (skipped > 0) toast(t("photosTooMany", { n: take.length, max: MAX_PHOTOS }), true);
    }, function () { busy(false); });
  }
  if (photosOn) {
    photoBtn.addEventListener("click", function () {
      if (photos.length >= MAX_PHOTOS) { toast(t("photosFull", { max: MAX_PHOTOS }), true); return; }
      photoInput.value = ""; photoInput.click();
    });
    photoInput.addEventListener("change", function () {
      var files = Array.prototype.slice.call(photoInput.files || []); photoInput.value = "";
      if (files.length) importPhotoFiles(files);
    });
    photoGrid.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ph-remove]"); if (!b) return;
      var i = -1; photos.forEach(function (p, k) { if (p.id === b.dataset.phRemove) i = k; });
      if (i < 0) return;
      var gone = photos.splice(i, 1)[0]; if (gone.url) { try { URL.revokeObjectURL(gone.url); } catch (er) {} }
      photosDirty = true; clearResult(); renderPhotos(); render();
    });
  }
  function savePhotos(id) {
    if (!photosOn || photosLocked) return;
    var list = photos.slice();
    PhotoStore.put(id, list).then(function () {
      if (list.length) { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} }
      if (photos.length === list.length && editingId === id) photosDirty = false;
    }, function () { toast(t("photosSaveFail"), true); });
  }

  function current() {
    return {
      client: F.client.value.trim(), street: F.street.value.trim(),
      city: (F.city.value || "").trim(), state: (F.state.value || "").trim().toUpperCase(),
      zip: (F.zip.value || "").trim(), phone: (F.phone.value || "").trim(), email: (F.email.value || "").trim(),
      desc: F.desc.value,
      total: P.toNumber(F.total.value), permit: F.permit.value, permitFee: F.permit.value === "yes" ? P.toNumber(F.fee.value) : 0,
      areas: selectedAreas.slice(), area: selectedAreas[0] || "", job: F.job.value, material: F.material.value, quoted: F.quoted.value, folder: F.saveTo.value,
      photos: photosOn ? photos.slice() : []
    };
  }
  function autoFolder() {
    if (F.job.value === "expand") return "extensions";
    return { "driveway": "driveways", "patio": "patios", "pool deck": "pooldecks", "walkway": "walkways" }[selectedAreas[0]] || "";
  }
  function renderSaveTo() {
    var cur = F.saveTo.value;
    if (!saveToManual) cur = autoFolder() || "driveways";
    F.saveTo.innerHTML = "";
    FOLDERS.forEach(function (id) { var o = document.createElement("option"); o.value = id; o.textContent = folderName(id); F.saveTo.appendChild(o); });
    F.saveTo.value = cur || "driveways";
  }
  function moneyStr(c) { return P.money(c).replace("$ ", "$"); }
  function descMismatch(est) {
    var m = String(est.desc || "").match(/\$\s?\d[\d,]*(\.\d{1,2})?/g);
    if (!m || !(est.total > 0)) return null;
    var tc = P.cents(est.total);
    var amounts = m.map(function (s) { return { s: s.replace(/\s/g, ""), c: P.cents(s) }; });
    if (amounts.some(function (a) { return a.c === tc; })) return null;
    var biggest = amounts.reduce(function (a, b) { return b.c > a.c ? b : a; });
    return t("descMismatch", { found: biggest.s, total: moneyStr(tc) });
  }

  function render() {
    var est = current();
    $("fee-wrap").classList.toggle("hidden", F.permit.value !== "yes");
    renderSaveTo();
    var p = P.plan(est);
    var h = "";
    var needs = [];
    if (p.errors.indexOf("total") >= 0) needs.push(t("needTotal"));
    if (p.errors.indexOf("job") >= 0) needs.push(t("needJob"));
    if (p.errors.indexOf("area") >= 0) needs.push(t("needArea"));
    if (p.errors.indexOf("feeTooBig") >= 0) needs.push(t("feeTooBig"));
    if (p.warnings.indexOf("permitNoFee") >= 0) needs.push(t("permitNoFee"));
    needs.forEach(function (n) { h += '<div class="need">' + escapeHtml(n) + "</div>"; });
    function pg(n, title, sub, extra) {
      h += '<div class="pg"><div class="n">' + n + '</div><div class="x"><div>' + escapeHtml(title) + "</div>" +
        (sub ? '<div class="sub">' + escapeHtml(sub) + "</div>" : "") + (extra || "") + "</div></div>";
    }
    var o = p.hasPhotos ? 1 : 0;   // v1.12: every page after page 1 moves down one when there are project images
    pg(1, t("sumProposal"), t("sumDescLines"));
    if (p.hasPhotos) pg(2, t("sumPhotos"), t(p.photoCount === 1 ? "sumPhotosOne" : "sumPhotosMany", { n: p.photoCount }));
    var tot = p.totalCents > 0;
    var costTbl = "";
    if (tot) {
      costTbl = '<table class="mini">' + p.costRows.map(function (r) { return "<tr><td>" + escapeHtml(r.label) + '</td><td class="a">' + moneyStr(r.cents) + "</td></tr>"; }).join("") +
        '<tr class="tot"><td>TOTAL PROJECT COST</td><td class="a">' + moneyStr(p.totalCents) + "</td></tr></table>";
    }
    pg(2 + o, t("sumCost"), p.costTabName, costTbl);
    var depTbl = "";
    if (tot && p.errors.indexOf("feeTooBig") < 0) {
      depTbl = '<table class="mini">' + p.depositRows.map(function (r) {
        return '<tr class="' + (r.kind === "shade" ? "tot" : "") + '"><td>' + escapeHtml(r.label) + '</td><td class="a">' + moneyStr(r.cents) + "</td></tr>";
      }).join("") + "</table>";
    }
    var depSub = (p.fifty ? t("dep5050") : t("dep403030")) + " · " + (p.hasPermit ? t("depPermit") : t("depNoPermit")) + (p.stone && p.totalCents > 1000000 ? " " + t("depStone") : "");
    pg(3 + o, t("sumDeposit"), depSub, depTbl);
    // Proposal page numbers: 1–3 fixed, then the page-4 slot (one or more material pages),
    // then the optional brand page (shown as "4.5" when the page-4 slot holds at most one page),
    // then six closing pages.
    var mats = p.page4s || (p.page4 ? [p.page4] : []);
    if (!mats.length) pg(4 + o, t("sumNoPage4"), "");
    mats.forEach(function (master, i) { pg(4 + o + i, t("pg_" + master), ""); });
    var afterMats = 4 + o + Math.max(mats.length, 1);
    if (p.page45) pg(mats.length > 1 ? afterMats : (4 + o) + ".5", t("pg_" + p.page45), "");
    else if (mats.length <= 1) pg((4 + o) + ".5", "—", t("sumNo45"));
    var closingStart = afterMats + (p.page45 ? 1 : 0);
    pg(closingStart + "–" + (closingStart + 5), t("sumClosing"), "");
    h += '<div class="pg"><div class="x sub">' + escapeHtml(t("sumPages", { n: p.fullPages.length, p: p.partialPages.length })) + "</div></div>";
    $("summary").innerHTML = h;
    // Partial / Preview labels follow the page count (1–3, or 1–4 when there are project images).
    var partialBtn = document.querySelector('[data-export="mode"][data-value="partial"]');
    if (partialBtn) partialBtn.textContent = t(p.hasPhotos ? "partial4" : "partial");
    var prevBtn = $("preview-btn");
    if (prevBtn) prevBtn.textContent = t(p.hasPhotos ? "previewBtn4" : "previewBtn");

    var mm = descMismatch(est);
    $("desc-warn").textContent = mm || ""; $("desc-warn").classList.toggle("hidden", !mm);
    renderContactWarn();
    renderDescFit();
    renderExportName();
    syncExportButtons();
    renderEmailCard();
  }
  function renderDescFit() {
    var el = $("desc-fit");
    el.classList.remove("warn", "bad");
    if (!F.desc.value.trim()) { el.textContent = ""; return; }
    if (!lastDescInfo || lastDescInfo.text !== F.desc.value) { el.textContent = ""; return; }
    var d = lastDescInfo.info;
    if (!d.fits) { el.textContent = t("descOverflow", { drawn: d.drawnLines, lines: d.lines }); el.classList.add("bad"); }
    else if (d.size < 11) { el.textContent = t("descShrunk", { size: d.size }); el.classList.add("warn"); }
    else el.textContent = t("descFit", { size: d.size });
  }
  function renderExportName() {
    var est = current(), partial = exportMode === "partial";
    var base = P.fileBase(est, partial);
    var txt;
    if (exportFormat === "pdf") txt = t("fileWillBe", { name: base + ".pdf" });
    else if (partial) txt = t("fileWillBe", { name: base + ".jpg" });
    else txt = t("filesWillBe", { n: P.plan(est).fullPages.length, name: base });
    $("export-name").textContent = txt;
  }
  function syncExportButtons() {
    document.querySelectorAll("[data-export]").forEach(function (b) {
      var on = (b.dataset.export === "format" ? exportFormat : exportMode) === b.dataset.value;
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  ["client", "street", "city", "state", "zip", "phone", "email", "desc", "total", "fee"].forEach(function (k) { F[k].addEventListener("input", function () { clearResult(); render(); }); });
  ["permit", "job", "material", "quoted"].forEach(function (k) { F[k].addEventListener("change", function () { playSound("click"); clearResult(); render(); }); });
  F.total.addEventListener("blur", function () { formatMoneyInput(F.total); render(); });
  F.fee.addEventListener("blur", function () { formatMoneyInput(F.fee); render(); });
  F.saveTo.addEventListener("change", function () { saveToManual = true; playSound("click"); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-export]"); if (!b) return;
    if (b.dataset.export === "format") exportFormat = b.dataset.value; else exportMode = b.dataset.value;
    clearResult(); renderExportName(); syncExportButtons();
  });
  $("paste-btn").addEventListener("click", function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) { toast(t("pasteFailed"), true); F.desc.focus(); return; }
    navigator.clipboard.readText().then(function (txt) { if (txt) { F.desc.value = txt; render(); } }, function () { toast(t("pasteFailed"), true); F.desc.focus(); });
  });
  $("clear-desc-btn").addEventListener("click", function () { F.desc.value = ""; render(); });

  function resetForm() {
    editingId = null; saveToManual = false; pickedClient = null; sheetBaseline = null; closePicker();
    driveFolderManual = false; if (driveFolderInput) driveFolderInput.value = ""; renderDriveBox(); renderDriveStatus(null);
    ["client", "street", "city", "state", "zip", "phone", "email", "desc", "total", "fee"].forEach(function (k) { F[k].value = ""; });
    setSyncStatus("");
    ["job", "material", "quoted"].forEach(function (k) { F[k].value = ""; });
    setSelectedAreas([]);
    photosLocked = false; setPhotos([]);
    F.permit.value = settings.defaultPermit === "yes" ? "yes" : "no";
    exportMode = settings.defaultExport || "full"; exportFormat = "pdf";
    lastDescInfo = null; clearResult(); $("preview").innerHTML = ""; $("preview").classList.add("hidden");
    renderEditing(); render();
  }
  function renderEditing() {
    var b = $("editing-banner");
    if (!editingId) { b.classList.add("hidden"); return; }
    b.textContent = t("editing", { name: F.client.value.trim() || t("noName") }); b.classList.remove("hidden");
  }
  var newBtn = $("new-btn");
  if (newBtn) newBtn.addEventListener("click", function () { resetForm(); window.scrollTo(0, 0); });

  /* ---------------- v1.13: client email copy card (Export section, under the file-name line) ---------------- */
  var emailCard = $("email-copy-card"), emailVal = $("email-copy-value"), emailCopyBtn = $("email-copy-btn");
  function renderEmailCard() {
    if (!emailCard || !emailVal) return;
    var v = (F.email.value || "").trim();
    emailCard.classList.toggle("hidden", !v);
    if (emailVal.textContent !== v) emailVal.textContent = v;
  }
  function copyTextToClipboard(text) {
    function legacy() {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.top = "0"; ta.style.left = "0"; ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        try { ta.setSelectionRange(0, ta.value.length); } catch (e) {}
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error("copy failed"));
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(legacy);
    return legacy();
  }
  var emailCopyTimer = null;
  if (emailCopyBtn) emailCopyBtn.addEventListener("click", function () {
    var v = (F.email.value || "").trim(); if (!v) return;
    copyTextToClipboard(v).then(function () {
      emailCopyBtn.textContent = t("copied"); emailCopyBtn.classList.add("copied"); playSound("click");
    }, function () {
      emailCopyBtn.textContent = t("copyFailedShort"); emailCopyBtn.classList.remove("copied");
    }).then(function () {
      if (emailCopyTimer) clearTimeout(emailCopyTimer);
      emailCopyTimer = setTimeout(function () { emailCopyBtn.textContent = t("copy"); emailCopyBtn.classList.remove("copied"); emailCopyTimer = null; }, 1800);
    });
  });

  /* ---------------- v1.13: Close Project ----------------
     Clears the form, unlinks the saved estimate being edited (so a later Save creates a new record instead of
     overwriting it) and goes back to the home screen. Asks first only when the form has unsaved changes. */
  var closeBtn = $("close-project-btn");
  // Only when this page has the button (an older cached page does not).
  if (closeBtn) closeBtn.classList.remove("hidden");
  function hasUnsavedChanges() {
    if (editingId) {
      var rec = loadEstimates().filter(function (x) { return x.id === editingId; })[0];
      if (!rec) return true;
      return !formMatchesRecord(rec);
    }
    return !formIsBlankDefault();
  }
  // Clears the form and unlinks the open estimate. Used by Close Project and by the client-picker guard.
  function closeProject() {
    resetForm();
  }
  function finishClose() { closeProject(); goHome(false); window.scrollTo(0, 0); }
  var closeGuard = $("close-guard");
  function hideCloseGuard() { if (closeGuard) closeGuard.classList.add("hidden"); }
  if (closeGuard) {
    var cgOk = $("close-guard-ok"), cgCancel = $("close-guard-cancel");
    if (cgOk) cgOk.addEventListener("click", function () { hideCloseGuard(); finishClose(); });
    if (cgCancel) cgCancel.addEventListener("click", function () { hideCloseGuard(); });
    closeGuard.addEventListener("click", function (e) { if (e.target === closeGuard) hideCloseGuard(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !closeGuard.classList.contains("hidden")) hideCloseGuard(); });
  }
  if (closeBtn) closeBtn.addEventListener("click", function () {
    if (hasUnsavedChanges()) {
      if (closeGuard) { closeGuard.classList.remove("hidden"); var c = $("close-guard-cancel"); if (c) { try { c.focus({ preventScroll: true }); } catch (e) {} } return; }
      if (!window.confirm(t("confirmClose"))) return;
    }
    finishClose();
  });

  function saveEstimate() {
    var est = current();
    if (!est.client) { playSound("click"); toast(t("needName"), true); F.client.classList.add("need"); F.client.focus(); return false; }
    F.client.classList.remove("need");
    renderContactWarn();
    var list = loadEstimates(), now = new Date().toISOString();
    var rec = {
      id: editingId || ("e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      client: est.client, street: est.street, city: est.city, state: est.state, zip: est.zip, phone: est.phone, email: est.email,
      desc: est.desc, total: F.total.value.trim(), permit: est.permit,
      permitFee: F.fee.value.trim(), clientId: pickedClient ? pickedClient.id : "",
      areas: est.areas.slice(), area: est.area, job: est.job, material: est.material, quoted: est.quoted,
      folder: F.saveTo.value || "driveways", manualFolder: saveToManual, updated: now,
      sheetSnapshot: sheetBaseline || null,
      photoCount: photosOn ? photos.length : 0,
      driveFolder: driveFolderValue()
    };
    var idx = -1;
    list.forEach(function (x, i) { if (x.id === rec.id) idx = i; });
    if (idx >= 0) {
      rec.created = list[idx].created || now;
      if (!rec.clientId) rec.clientId = list[idx].clientId || "";
      if (!rec.sheetSnapshot) rec.sheetSnapshot = list[idx].sheetSnapshot || null;
      if (!photosOn || photosLocked) rec.photoCount = list[idx].photoCount || 0;
      if (list[idx].driveProject) rec.driveProject = list[idx].driveProject;
      list[idx] = rec;
    } else { rec.created = now; list.push(rec); }
    if (!storeEstimates(list)) { toast("Storage full", true); return false; }
    editingId = rec.id; renderEditing();
    savePhotos(rec.id);
    playSound("coin");
    toast(t("saved", { folder: folderName(rec.folder) }));
    syncEstimateToSheet(rec);
    driveAfterSave(rec);
    return true;
  }
  $("save-btn").addEventListener("click", function () { saveEstimate(); });
  F.client.addEventListener("input", function () { F.client.classList.remove("need"); if (editingId) renderEditing(); });
  F.state.addEventListener("input", function () {
    var v = F.state.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
    if (F.state.value !== v) F.state.value = v;
  });

  function openEstimate(id) {
    var e = loadEstimates().filter(function (x) { return x.id === id; })[0]; if (!e) return;
    editingId = e.id;
    pickedClient = e.clientId ? { id: e.clientId, name: e.client } : null;
    sheetBaseline = e.sheetSnapshot || (e.clientId ? snapshotFromCache(e.clientId) : null) || null;
    closePicker();
    fillContact({ name: e.client, street: e.street, city: e.city, state: e.state, zip: e.zip, phone: e.phone, email: e.email });
    F.desc.value = e.desc || "";
    F.total.value = e.total || ""; F.permit.value = e.permit === "yes" ? "yes" : "no"; F.fee.value = e.permitFee || "";
    setSelectedAreas(recordAreas(e)); F.job.value = e.job || ""; F.material.value = e.material || ""; F.quoted.value = e.quoted || "";
    saveToManual = !!e.manualFolder; renderSaveTo(); F.saveTo.value = e.folder || "driveways"; saveToManual = true;
    exportMode = settings.defaultExport || "full";
    lastDescInfo = null; clearResult(); $("preview").innerHTML = ""; $("preview").classList.add("hidden");
    photosLocked = false; setPhotos([]);
    if (photosOn && e.photoCount > 0) {
      var openId = e.id;
      PhotoStore.get(openId).then(function (list) {
        if (editingId !== openId || photosDirty) return;
        if (!list.length) photosLocked = true;
        setPhotos(list); clearResult(); render();
      }).catch(function () { photosLocked = true; toast(t("photosLoadFail"), true); });
    }
    driveFolderManual = !!e.driveFolder; if (driveFolderInput && e.driveFolder) driveFolderInput.value = e.driveFolder;
    renderDriveBox(); renderDriveStatus(e.id);
    renderEditing(); showView("form");
  }

  /* ---------------- export ---------------- */
  function validateForExport(est) {
    var p = P.plan(est);
    if (p.ok) return p;
    var e = p.errors[0];
    var msg = { total: "needTotal", job: "needJob", area: "needArea", feeTooBig: "feeTooBig" }[e];
    toast(t(msg), true);
    var field = { total: F.total, job: F.job, area: $("area-chips"), feeTooBig: F.fee }[e];
    if (field) { field.classList.add("need"); field.focus(); setTimeout(function () { field.classList.remove("need"); }, 2500); }
    return null;
  }
  function clearResult() { lastFiles = null; $("export-result").classList.add("hidden"); }
  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; a.rel = "noopener"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
  }
  function toFiles(list) {
    try { return list.map(function (f) { return new File([f.blob], f.name, { type: f.blob.type }); }); } catch (e) { return null; }
  }
  function canShareFiles(files) { try { return !!(files && navigator.share && navigator.canShare && navigator.canShare({ files: files })); } catch (e) { return false; } }
  function shareFiles(list) {
    var files = toFiles(list);
    if (!canShareFiles(files)) return Promise.resolve(false);
    return navigator.share({ files: files, title: list.length === 1 ? list[0].name : "Artistry Pavers Proposal" })
      .then(function () { return true; }, function (err) { if (err && err.name === "AbortError") return true; return false; });
  }
  function downloadFiles(list) {
    if (list.length === 1) { downloadBlob(list[0].blob, list[0].name); return Promise.resolve(); }
    var base = list[0].name.replace(/ - Page \d+\.jpg$/, "");
    return Promise.all(list.map(function (f) { return f.blob.arrayBuffer(); })).then(function (bufs) {
      var entries = {};
      list.forEach(function (f, i) { entries[f.name] = [new Uint8Array(bufs[i]), { level: 0 }]; });
      var zipped = window.fflate.zipSync(entries);
      downloadBlob(new Blob([zipped], { type: "application/zip" }), base + ".zip");
    });
  }
  function deliver(list) {
    return shareFiles(list).then(function (shared) { if (!shared && !canShareFiles(toFiles(list))) return downloadFiles(list); });
  }
  $("export-btn").addEventListener("click", function () {
    var est = current();
    if (!validateForExport(est)) return;
    var partial = exportMode === "partial";
    busy(true, exportFormat === "pdf" ? t("buildingPdf") : t("buildingJpeg"));
    var job = exportFormat === "pdf"
      ? P.buildPdf(est, { partial: partial }).then(function (r) {
          return { files: [{ name: r.name + ".pdf", blob: new Blob([r.bytes], { type: "application/pdf" }) }], desc: r.desc };
        })
      : P.buildJpegs(est, { partial: partial });
    job.then(function (r) {
      busy(false);
      lastFiles = r.files; lastDescInfo = { text: F.desc.value, info: r.desc };
      renderDescFit();
      $("export-result-text").textContent = r.files.length === 1 ? t("exported", { name: r.files[0].name }) : t("exportedN", { n: r.files.length });
      $("export-result").classList.remove("hidden");
      $("share-again").classList.toggle("hidden", !canShareFiles(toFiles(r.files)));
      window.__aeLastExport = r.files;
      return deliver(r.files);
    }).catch(function (err) {
      busy(false); console.error(err); toast(t("exportFailed"), true);
    });
  });
  /* ---------------- print (v1.10) ----------------
     Prints the proposal PDF, not the app screen.
     - Browsers with a built-in PDF viewer (desktop Chrome/Edge): load the PDF in a hidden iframe and call print().
     - Android Chrome has no PDF viewer and no reliable PDF print(), so the PDF pages are drawn with pdf.js
       into #print-pages and the page is printed with print CSS that shows only those pages. */
  function isAndroid() { return /Android/i.test(navigator.userAgent || ""); }
  function hasPdfViewer() { return navigator.pdfViewerEnabled === true && !isAndroid(); }
  function canvasToJpeg(c) {
    return new Promise(function (resolve) {
      if (c.toBlob) c.toBlob(function (b) { resolve(b); }, "image/jpeg", 0.9);
      else resolve(null);
    });
  }
  function printViaFrame(blob) {
    return new Promise(function (resolve, reject) {
      var old = document.getElementById("print-frame"); if (old && old.parentNode) old.parentNode.removeChild(old);
      var url = URL.createObjectURL(blob);
      var f = document.createElement("iframe");
      f.id = "print-frame"; f.setAttribute("aria-hidden", "true");
      // Real size, parked off-screen: some PDF viewers do not load or print inside a 1px invisible frame.
      f.style.cssText = "position:fixed;left:-10000px;top:0;width:816px;height:1056px;border:0;";
      var done = false;
      f.onload = function () {
        if (done) return; done = true;
        setTimeout(function () {
          try { f.contentWindow.focus(); f.contentWindow.print(); resolve("iframe"); }
          catch (e) { reject(e); }
        }, 300);
      };
      f.onerror = function () { if (!done) { done = true; reject(new Error("frame")); } };
      f.src = url;
      document.body.appendChild(f);
      // If the frame never loads the PDF, give up so the image print path can take over.
      setTimeout(function () { if (!done) { done = true; reject(new Error("frame-timeout")); } }, 4000);
      setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
    });
  }
  function printViaImages(bytes) {
    var box = $("print-pages");
    return P.renderCanvases(bytes, 2).then(function (canvases) {
      return Promise.all(canvases.map(function (c) {
        return canvasToJpeg(c).then(function (blob) {
          return { url: blob ? URL.createObjectURL(blob) : c.toDataURL("image/jpeg", 0.9), w: c.width, h: c.height };
        });
      }));
    }).then(function (pages) {
      box.innerHTML = "";
      var imgs = pages.map(function (pg) {
        var img = document.createElement("img");
        img.src = pg.url; img.alt = "";
        img.className = pg.w > pg.h ? "landscape" : "portrait";
        box.appendChild(img);
        return img;
      });
      return Promise.all(imgs.map(function (img) {
        if (img.complete && img.naturalWidth) return Promise.resolve();
        if (img.decode) return img.decode().catch(function () {});
        return new Promise(function (res) { img.onload = res; img.onerror = res; });
      })).then(function () {
        document.body.classList.add("printing-proposal");
        var cleanup = function () {
          document.body.classList.remove("printing-proposal");
          window.removeEventListener("afterprint", cleanup);
        };
        window.addEventListener("afterprint", cleanup);
        window.print();
        // Some Android versions never fire afterprint; clean up when the app is back in front.
        setTimeout(function () {
          document.addEventListener("visibilitychange", function back() {
            if (document.visibilityState === "visible") { cleanup(); document.removeEventListener("visibilitychange", back); }
          });
        }, 1500);
        return "images";
      });
    });
  }
  var printBtn = $("print-btn");
  if (printBtn) printBtn.addEventListener("click", function () {
    var est = current();
    if (!validateForExport(est)) return;
    var partial = exportMode === "partial";
    busy(true, t("preparingPrint"));
    P.buildPdf(est, { partial: partial }).then(function (r) {
      lastDescInfo = { text: F.desc.value, info: r.desc }; renderDescFit();
      var blob = new Blob([r.bytes], { type: "application/pdf" });
      window.__aeLastPrint = { name: r.name + ".pdf", pages: r.pages, path: null };
      busy(false);
      if (hasPdfViewer()) {
        return printViaFrame(blob).catch(function () { return printViaImages(r.bytes); });
      }
      return printViaImages(r.bytes);
    }).then(function (path) {
      if (window.__aeLastPrint) window.__aeLastPrint.path = path;
    }).catch(function (err) {
      busy(false); console.error(err); toast(t("printFailed"), true);
    });
  });

  $("share-again").addEventListener("click", function () { if (lastFiles) shareFiles(lastFiles); });
  $("download-again").addEventListener("click", function () { if (lastFiles) downloadFiles(lastFiles); });
  $("preview-btn").addEventListener("click", function () {
    var est = current();
    if (!validateForExport(est)) return;
    busy(true, t("buildingPreview"));
    P.buildPdf(est, { partial: true }).then(function (r) {
      lastDescInfo = { text: F.desc.value, info: r.desc }; renderDescFit();
      return P.renderCanvases(r.bytes, 1.5);
    }).then(function (canvases) {
      var box = $("preview"); box.innerHTML = "";
      canvases.forEach(function (c) { box.appendChild(c); });
      box.classList.remove("hidden"); busy(false);
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    }).catch(function (err) { busy(false); console.error(err); toast(t("exportFailed"), true); });
  });

  /* ---------------- folders ---------------- */
  function countText(n) { return n === 0 ? t("count0") : n === 1 ? t("count1") : t("countN", { n: n }); }
  function jobLabel(e) {
    var parts = [];
    if (e.job) parts.push(t({ install: "install", expand: "expand", repair: "repair", powerwash: "powerwash" }[e.job]));
    var eAreas = recordAreas(e);
    if (eAreas.length) parts.push(eAreas.map(areaName).filter(Boolean).join(", "));
    if (e.quoted) parts.push({ tremron: "Tremron", oldcastle: "Old Castle", atlantic: "Atlantic Stone", gem: "Gem" }[e.quoted]);
    return parts.join(" · ");
  }
  function renderFolders() {
    var list = loadEstimates();
    $("folders-home").classList.toggle("hidden", !!openFolder);
    $("folder-open").classList.toggle("hidden", !openFolder);
    if (!openFolder) {
      $("folder-grid").innerHTML = FOLDERS.map(function (id) {
        var n = list.filter(function (e) { return e.folder === id; }).length;
        return '<button type="button" class="folder" data-folder="' + id + '">' + FOLDER_ICON + "<span>" + escapeHtml(folderName(id)) + '</span><span class="count">' + escapeHtml(countText(n)) + "</span></button>";
      }).join("");
      return;
    }
    $("folder-title").textContent = folderName(openFolder);
    var items = list.filter(function (e) { return e.folder === openFolder; });
    items.sort(function (a, b) { return String(b.updated || "").localeCompare(String(a.updated || "")); });
    if (!items.length) { $("folder-list").innerHTML = '<p class="empty">' + escapeHtml(t("emptyFolder")) + "</p>"; return; }
    $("folder-list").innerHTML = items.map(function (e) {
      var amt = P.toNumber(e.total) > 0 ? moneyStr(P.cents(e.total)) : "";
      var d = e.updated ? new Date(e.updated) : null;
      var when = d ? d.toLocaleDateString(settings.lang === "es" ? "es-US" : "en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
      return '<div class="proj"><button type="button" class="open" data-open="' + e.id + '"><div class="name"><span>' + escapeHtml(e.client || t("noName")) +
        '</span><span class="amt">' + amt + '</span></div><div class="desc">' + escapeHtml(e.street || "") + '</div><div class="meta2">' + escapeHtml(jobLabel(e)) +
        (when ? " · " + when : "") + '</div></button><button type="button" class="del" data-del="' + e.id + '" aria-label="' + escapeHtml(t("deleteAria")) + '">' + TRASH + "</button></div>";
    }).join("");
  }
  $("view-folders").addEventListener("click", function (e) {
    var f = e.target.closest("[data-folder]"); if (f) { openFolder = f.dataset.folder; renderFolders(); return; }
    var o = e.target.closest("[data-open]"); if (o) { openEstimate(o.dataset.open); return; }
    var d = e.target.closest("[data-del]");
    if (d) {
      var list = loadEstimates(), rec = list.filter(function (x) { return x.id === d.dataset.del; })[0]; if (!rec) return;
      if (!window.confirm(t("confirmDelete", { name: rec.client || t("noName") }))) return;
      storeEstimates(list.filter(function (x) { return x.id !== rec.id; }));
      if (photosOn) PhotoStore.del(rec.id);
      if (editingId === rec.id) editingId = null;
      renderFolders(); toast(t("deleted"));
    }
  });
  $("folder-back").addEventListener("click", function () { openFolder = null; renderFolders(); });



  /* ---------------- email + sheet write-back ---------------- */
  function looksLikeEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || "").trim()); }
  function looksLikeZip(s) { return /^\d{5}(-\d{4})?$/.test(String(s || "").trim()); }
  function phoneDigits(s) { return String(s || "").replace(/\D/g, ""); }
  function looksLikePhone(s) {
    var d = phoneDigits(s);
    return d.length === 10 || (d.length === 11 && d.charAt(0) === "1");
  }
  function renderContactWarn() {
    var el = $("contact-warn"); if (!el) return;
    var msgs = [];
    if ((F.email.value || "").trim() && !looksLikeEmail(F.email.value)) msgs.push(t("emailWarn"));
    if ((F.zip.value || "").trim() && !looksLikeZip(F.zip.value)) msgs.push(t("zipWarn"));
    if ((F.phone.value || "").trim() && !looksLikePhone(F.phone.value)) msgs.push(t("phoneWarn"));
    el.textContent = msgs.join(" ");
    el.classList.toggle("hidden", !msgs.length);
  }
  function fillContact(src) {
    src = src || {};
    F.client.value = src.name || src.client || "";
    F.street.value = src.street || "";
    F.city.value = src.city || "";
    F.state.value = (src.state || "").toUpperCase();
    F.zip.value = src.zip || "";
    F.phone.value = src.phone || "";
    F.email.value = src.email || "";
  }
  function contactSnapshot(src) {
    src = src || {};
    return {
      name: String(src.name || src.client || "").trim(),
      street: String(src.street || "").trim(),
      city: String(src.city || "").trim(),
      state: String(src.state || "").trim().toUpperCase(),
      zip: String(src.zip || "").trim(),
      phone: String(src.phone || "").trim(),
      email: String(src.email || "").trim()
    };
  }
  function snapshotFromCache(id) {
    if (!id) return null;
    var c = loadCache();
    if (!c) return null;
    for (var i = 0; i < c.clients.length; i++) if (c.clients[i].id === id) return contactSnapshot(c.clients[i]);
    return null;
  }
  function findCachedRow(id) {
    var c = loadCache();
    if (!c || !id) return null;
    for (var i = 0; i < c.clients.length; i++) if (c.clients[i].id === id) return c.clients[i];
    return null;
  }
  function setSyncStatus(msg, kind) {
    var el = $("sheet-sync"); if (!el) return;
    el.textContent = msg || "";
    el.className = "hint" + (kind ? " " + kind : "");
  }
  function todayNY() {
    return new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  }
  function jobLabelForSheet(job) {
    return { install: "Install", expand: "Expand", repair: "Repair", powerwash: "Power Wash/Seal" }[job] || "";
  }
  function normKey(name, street) {
    return String(name || "").trim().toLowerCase().replace(/\s+/g, " ") + "\t" + String(street || "").trim().toLowerCase().replace(/\s+/g, " ");
  }
  function findClientMatch(list, name, street) {
    if (!list) return null;
    var key = normKey(name, street);
    for (var i = 0; i < list.length; i++) {
      if (normKey(list[i].name, list[i].street) === key) return list[i];
    }
    return null;
  }
  function loadQueue() {
    try { var q = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); return Array.isArray(q) ? q : []; } catch (e) { return []; }
  }
  function storeQueue(q) { try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch (e) {} }
  function queueWrite(estimateId, client) {
    var q = loadQueue().filter(function (x) { return x.estimateId !== estimateId; });
    q.push({ estimateId: estimateId, client: client, queued: new Date().toISOString() });
    storeQueue(q);
  }
  function patchSavedEstimate(estimateId, fields) {
    var list = loadEstimates(), changed = false;
    list.forEach(function (x) {
      if (x.id !== estimateId) return;
      Object.keys(fields).forEach(function (k) { x[k] = fields[k]; });
      changed = true;
    });
    if (changed) storeEstimates(list);
    if (editingId === estimateId && fields.clientId) {
      pickedClient = pickedClient || { id: fields.clientId, name: F.client.value.trim() };
      pickedClient.id = fields.clientId;
    }
  }
  function patchClientCache(row) {
    if (!row || !row.id) return;
    var c = loadCache();
    var list = c ? c.clients.slice() : [];
    var i = -1;
    list.forEach(function (x, n) { if (x.id === row.id) i = n; });
    var next = i >= 0 ? Object.assign({}, list[i], row) : Object.assign({ phone: "", email: "", city: "", state: "", zip: "" }, row);
    if (i >= 0) list[i] = next; else list.push(next);
    saveCache(list);
    pickList = list;
  }
  function sheetUpsert(client) {
    var u;
    try { u = new URL(settings.sheetUrl.trim()); } catch (e) { return Promise.reject(new Error("bad-url")); }
    u.searchParams.set("action", "upsert");
    u.searchParams.set("key", settings.sheetKey.trim());
    u.searchParams.set("client", JSON.stringify(client));
    return fetch(u.toString(), { method: "GET", redirect: "follow", cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("http-" + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.ok !== true) throw new Error(j && j.error === "unauthorized" ? "unauthorized" : (j && j.error) || "bad-response");
      return j;
    });
  }
  function contactFromRec(rec) {
    return {
      name: rec.client || "", street: rec.street || "", city: rec.city || "",
      state: rec.state || "", zip: rec.zip || "", phone: rec.phone || "", email: rec.email || ""
    };
  }
  function buildSheetClient(rec, clientId, baseline) {
    var payload = {};
    var current = contactSnapshot(contactFromRec(rec));
    var fields = ["name", "street", "city", "state", "zip", "phone", "email"];
    payload.updatedBy = "Estimates";
    if (clientId) {
      payload.id = clientId;
      var base = contactSnapshot(baseline || {});
      fields.forEach(function (k) {
        if (current[k] && current[k] !== base[k]) payload[k] = current[k];
      });
    } else {
      payload.addedBy = "Estimates";
      fields.forEach(function (k) { if (current[k]) payload[k] = current[k]; });
    }
    var date = todayNY();
    if (date) payload.estimateDate = date;
    var total = P.toNumber(rec.total);
    if (String(rec.total || "").trim() !== "" && isFinite(total)) payload.estimateTotal = total;
    var job = jobLabelForSheet(rec.job);
    if (job) payload.jobType = job;
    return payload;
  }
  function resolveClient(rec) {
    function pack(id, row) { return { id: id || "", row: row || null }; }
    if (rec.clientId) {
      return fetchClients().then(function (list) {
        var row = null;
        list.forEach(function (c) { if (c.id === rec.clientId) row = c; });
        return pack(rec.clientId, row || findCachedRow(rec.clientId));
      }, function () { return pack(rec.clientId, findCachedRow(rec.clientId)); });
    }
    var fromCache = findClientMatch(loadCache() && loadCache().clients, rec.client, rec.street);
    return fetchClients().then(function (list) {
      var fresh = findClientMatch(list, rec.client, rec.street);
      var row = fresh || fromCache;
      return pack(row && row.id, row);
    }, function () { return pack(fromCache && fromCache.id, fromCache); });
  }
  function applySheetResult(estimateId, rec, result, payload) {
    var id = (result && result.id) || payload.id || rec.clientId || "";
    var snap = contactSnapshot(contactFromRec(rec));
    if (id) patchSavedEstimate(estimateId, { clientId: id, sheetSnapshot: snap });
    else patchSavedEstimate(estimateId, { sheetSnapshot: snap });
    if (editingId === estimateId) sheetBaseline = snap;
    patchClientCache({
      id: id,
      name: rec.client,
      street: rec.street || "",
      city: rec.city || "",
      state: rec.state || "",
      zip: rec.zip || "",
      phone: rec.phone || "",
      email: rec.email || (payload.email || "")
    });
    fetchClients().catch(function () {});
    setSyncStatus(t("savedSheet"));
  }
  function syncEstimateToSheet(rec) {
    if (!sheetConfigured()) { setSyncStatus(""); return; }
    setSyncStatus(t("syncPending"));
    resolveClient(rec).then(function (resolved) {
      var id = resolved && resolved.id || "";
      var baseline = (resolved && resolved.row) ? contactSnapshot(resolved.row) : (sheetBaseline || rec.sheetSnapshot || null);
      var payload = buildSheetClient(rec, id, baseline);
      return sheetUpsert(payload).then(function (result) {
        applySheetResult(rec.id, rec, result, payload);
      }, function () {
        queueWrite(rec.id, payload);
        setSyncStatus(t("willSync"), "warn");
      });
    }, function () {
      queueWrite(rec.id, buildSheetClient(rec, rec.clientId || "", sheetBaseline || rec.sheetSnapshot || null));
      setSyncStatus(t("willSync"), "warn");
    });
  }
  var flushing = false;
  function flushSheetQueue() {
    if (flushing || !sheetConfigured()) return;
    var q = loadQueue();
    if (!q.length) return;
    flushing = true;
    var run = function (i) {
      if (i >= q.length) { flushing = false; if (!loadQueue().length) setSyncStatus(t("savedSheet")); return; }
      var item = q[i];
      sheetUpsert(item.client).then(function (result) {
        var list = loadEstimates();
        var rec = list.filter(function (x) { return x.id === item.estimateId; })[0] || { id: item.estimateId, client: item.client.name || "", street: item.client.street || "", email: item.client.email || "" };
        applySheetResult(item.estimateId, rec, result, item.client);
        storeQueue(loadQueue().filter(function (x) { return x.estimateId !== item.estimateId; }));
        run(i + 1);
      }, function () { flushing = false; setSyncStatus(t("willSync"), "warn"); });
    };
    run(0);
  }

  /* ---------------- client list (Google Sheet via Apps Script) ---------------- */
  function sheetConfigured() { return !!(settings.sheetUrl && settings.sheetKey); }
  function loadCache() { try { var c = JSON.parse(localStorage.getItem(CLIENTS_KEY) || "null"); return c && Array.isArray(c.clients) ? c : null; } catch (e) { return null; } }
  function saveCache(clients) { try { localStorage.setItem(CLIENTS_KEY, JSON.stringify({ saved: new Date().toISOString(), clients: clients })); } catch (e) {} }
  function sheetRequest(action) {
    var u;
    try { u = new URL(settings.sheetUrl.trim()); } catch (e) { return Promise.reject(new Error("bad-url")); }
    u.searchParams.set("action", action); u.searchParams.set("key", settings.sheetKey.trim());
    return fetch(u.toString(), { method: "GET", redirect: "follow", cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("http-" + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.ok !== true) { var er = new Error(j && j.error === "unauthorized" ? "unauthorized" : "bad-response"); throw er; }
      return j;
    });
  }
  function fetchClients() {
    return sheetRequest("list").then(function (j) { var list = Array.isArray(j.clients) ? j.clients : []; saveCache(list); return list; });
  }
  var pickList = [];
  function whenText(iso) {
    var d = new Date(iso); if (isNaN(d)) return "";
    return d.toLocaleString(settings.lang === "es" ? "es-US" : "en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }
  function closePicker() { $("pick-panel").classList.add("hidden"); }
  function norm(s) { return String(s || "").toLowerCase(); }
  function newestFirst(list) { return (list || []).slice().reverse(); }
  function renderPickList() {
    var q = norm($("pick-search").value).trim();
    var items = newestFirst(pickList).filter(function (c) {
      if (!q) return true;
      return norm(c.name).indexOf(q) >= 0 || norm(c.street).indexOf(q) >= 0 || norm(c.city).indexOf(q) >= 0;
    });
    var box = $("pick-list");
    if (!items.length) { box.innerHTML = '<p class="empty">' + escapeHtml(pickList.length ? t("pickNone") : t("pickEmpty")) + "</p>"; return; }
    box.innerHTML = items.map(function (c) {
      var line2 = [c.street, [c.city, c.state, c.zip].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
      return '<button type="button" class="pick-item" data-pick="' + escapeHtml(c.id) + '"><span class="pn">' + escapeHtml(c.name) + '</span><span class="pa">' + escapeHtml(line2) + "</span></button>";
    }).join("");
  }
  function openPicker() {
    var panel = $("pick-panel"), status = $("pick-status");
    panel.classList.remove("hidden");
    $("pick-search").value = "";
    if (!sheetConfigured()) {
      $("pick-search").classList.add("hidden"); $("pick-close").classList.remove("hidden");
      status.className = "hint warn"; status.textContent = t("pickNeedSetup");
      $("pick-list").innerHTML = '<button type="button" class="ghost small" id="pick-settings">' + escapeHtml(t("goSettings")) + "</button>";
      return;
    }
    $("pick-search").classList.remove("hidden");
    var cache = loadCache();
    pickList = cache ? cache.clients : [];
    renderPickList();
    status.className = "hint"; status.textContent = t("pickLoading");
    fetchClients().then(function (list) {
      pickList = list; status.className = "hint"; status.textContent = t("pickFresh", { n: list.length }); renderPickList();
    }, function () {
      var c = loadCache();
      if (c) { status.className = "hint warn"; status.textContent = t("pickCached", { n: c.clients.length, when: whenText(c.saved) }); }
      else { status.className = "hint bad"; status.textContent = t("pickFailNoCache"); }
    });
    if (!$("pick-search").dataset.focused) { try { $("pick-search").focus({ preventScroll: true }); } catch (e) {} }
  }
  /* v1.13: picking a client while a project is open or has content asks first, so the new client never lands on
     (and a later Save never overwrites) the current estimate. The picked client starts a new, unlinked estimate. */
  function projectHasContent() {
    if (editingId || pickedClient) return true;
    return !formIsBlankDefault();
  }
  var pickGuard = $("pick-guard");
  function hidePickGuard() { if (pickGuard) pickGuard.classList.add("hidden"); }
  function showPickGuard() {
    if (!pickGuard) { openPicker(); return; }
    pickGuard.classList.remove("hidden");
    var c = $("pick-guard-cancel"); if (c) { try { c.focus({ preventScroll: true }); } catch (e) {} }
  }
  if (pickGuard) {
    var pgSave = $("pick-guard-save"), pgDiscard = $("pick-guard-discard"), pgCancel = $("pick-guard-cancel");
    if (pgSave) pgSave.addEventListener("click", function () {
      if (!saveEstimate()) { hidePickGuard(); return; }   // e.g. no client name: stay on the project
      hidePickGuard(); closeProject(); openPicker();
    });
    if (pgDiscard) pgDiscard.addEventListener("click", function () { hidePickGuard(); closeProject(); openPicker(); });
    if (pgCancel) pgCancel.addEventListener("click", function () { hidePickGuard(); });
    pickGuard.addEventListener("click", function (e) { if (e.target === pickGuard) hidePickGuard(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pickGuard.classList.contains("hidden")) hidePickGuard(); });
  }
  var pickBtnEl = $("pick-btn");
  if (pickBtnEl) pickBtnEl.addEventListener("click", function () {
    if (!$("pick-panel").classList.contains("hidden")) { closePicker(); return; }
    if (pickGuard && projectHasContent()) { showPickGuard(); return; }
    openPicker();
  });
  $("pick-close").addEventListener("click", closePicker);
  $("pick-search").addEventListener("input", renderPickList);
  $("pick-panel").addEventListener("click", function (e) {
    if (e.target.closest("#pick-settings")) { closePicker(); showView("settings"); return; }
    var b = e.target.closest("[data-pick]"); if (!b) return;
    var c = pickList.filter(function (x) { return x.id === b.dataset.pick; })[0]; if (!c) return;
    pickedClient = { id: c.id, name: c.name };
    sheetBaseline = contactSnapshot(c);
    fillContact(c);
    closePicker(); clearResult(); render(); toast(t("picked", { name: c.name }));
  });

  $("sheet-url").addEventListener("input", function () { settings.sheetUrl = this.value.trim(); saveConnection(); });
  $("sheet-key").addEventListener("input", function () { settings.sheetKey = this.value.trim(); saveConnection(); });
  $("sheet-test").addEventListener("click", function () {
    var st = $("sheet-status");
    settings.sheetUrl = $("sheet-url").value.trim(); settings.sheetKey = $("sheet-key").value.trim(); saveConnection();
    if (!sheetConfigured()) { st.className = "hint warn"; st.textContent = t("testNeed"); return; }
    st.className = "hint"; st.textContent = t("testing");
    fetchClients().then(function (list) { st.className = "hint"; st.textContent = t("testOk", { n: list.length }); flushSheetQueue(); },
      function (err) { st.className = "hint bad"; st.textContent = err && err.message === "unauthorized" ? t("testBadKey") : t("testFail"); });
  });

  /* ---------------- settings ---------------- */
  function renderSettings() {
    document.querySelectorAll("[data-setting]").forEach(function (b) {
      var on = settings[b.dataset.setting] === b.dataset.value;
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $("backup-count").textContent = t("backupCount", { n: countText(loadEstimates().length) });
    readSharedConnection();
    if (document.activeElement !== $("sheet-url")) $("sheet-url").value = settings.sheetUrl || "";
    if (document.activeElement !== $("sheet-key")) $("sheet-key").value = settings.sheetKey || "";
    syncDriveSettingsField();
    $("version-label").textContent = "Artistry Estimates · " + APP_VERSION;
  }
  $("view-settings").addEventListener("click", function (e) {
    var b = e.target.closest("[data-setting]"); if (!b) return;
    settings[b.dataset.setting] = b.dataset.value; saveSettings();
    if (b.dataset.setting === "theme") applyTheme();
    if (b.dataset.setting === "lang") applyLanguage();
    if (b.dataset.setting === "sound") updateMuteUi();
    if (b.dataset.setting === "defaultExport") exportMode = settings.defaultExport;
    if (b.dataset.setting === "defaultPermit" && !editingId && !F.fee.value) F.permit.value = settings.defaultPermit;
    renderSettings();
  });
  function backupName() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return "artistry-estimates-backup-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + ".json";
  }
  $("backup-btn").addEventListener("click", function () {
    var list = loadEstimates();
    if (!list.length) { toast(t("backupNone"), true); return; }
    var json = JSON.stringify({ app: "artistry-estimates", version: APP_VERSION, exported: new Date().toISOString(), estimates: list }, null, 2);
    var name = backupName(), blob = new Blob([json], { type: "application/json" });
    var files = toFiles([{ name: name, blob: blob }]);
    if (canShareFiles(files)) {
      navigator.share({ files: files, title: name }).then(function () { toast(t("backupDone")); }, function (err) {
        if (err && err.name === "AbortError") return; downloadBlob(blob, name); toast(t("backupDone"));
      });
    } else { downloadBlob(blob, name); toast(t("backupDone")); }
  });
  $("restore-btn").addEventListener("click", function () { $("restore-file").value = ""; $("restore-file").click(); });
  $("restore-file").addEventListener("change", function () {
    var file = this.files && this.files[0]; if (!file) return;
    var r = new FileReader();
    r.onload = function () {
      var data; try { data = JSON.parse(r.result); } catch (e) { toast(t("restoreBad"), true); return; }
      var incoming = data && data.app === "artistry-estimates" && Array.isArray(data.estimates) ? data.estimates : null;
      if (!incoming) { toast(t("restoreBad"), true); return; }
      var list = loadEstimates(), byId = {};
      list.forEach(function (x) { byId[x.id] = x; });
      var n = 0;
      incoming.forEach(function (x) {
        if (!x || !x.id) return;
        if (FOLDERS.indexOf(x.folder) < 0) x.folder = "driveways";
        var have = byId[x.id];
        if (!have || String(x.updated || "") >= String(have.updated || "")) { byId[x.id] = x; n++; }
      });
      storeEstimates(Object.keys(byId).map(function (k) { return byId[k]; }));
      renderSettings(); toast(t("restoreDone", { n: countText(n) }));
    };
    r.readAsText(file);
  });

  function applyTheme() {
    var light = settings.theme === "light";
    document.body.classList.toggle("light", light);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", light ? "#355e3b" : "#000000");
  }
  function applyLanguage() {
    if (driveStatusEl && driveShownId) setTimeout(function () { renderDriveStatus(driveShownId); renderDriveBox(); }, 0);
    document.documentElement.lang = settings.lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n"), v = lookupText(key);
      if (v == null) v = el.getAttribute("data-i18n-fb");
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-ph"), v = lookupText(key);
      if (v == null) v = el.getAttribute("data-i18n-ph-fb");
      if (v != null) el.setAttribute("placeholder", v);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria"), v = lookupText(key);
      if (v == null) v = el.getAttribute("data-i18n-aria-fb");
      if (v != null) el.setAttribute("aria-label", v);
    });
    updateMuteUi(); renderEditing(); render();
    if (currentView === "folders") renderFolders();
    var bar = document.getElementById("as-update-bar");
    if (bar) {
      var msg = t("updateReady");
      bar.textContent = msg;
      bar.setAttribute("aria-label", msg);
    }
  }

  /* ---------------- v1.14: save the estimate PDF to Google Drive (Artistry Contracts script) ----------------
     After a local save, the FULL proposal PDF (with project photos, when there are any) is built and uploaded in the
     background to Artistry Suite > Artistry Estimates > [Category] > [Last Name - Street]. The local save never waits
     for Drive. Offline or failed uploads are kept in IndexedDB and retried when the app is online again. */
  var DRIVE_QUEUE_KEY = "ae-drive-queue";
  var driveBox = $("drive-box"), driveFolderInput = $("drive-folder"), driveStatusEl = $("drive-status");
  var driveFolderManual = false, driveShownId = null;
  function driveConfigured() { return !!(settings.driveUrl && settings.sheetKey && P && typeof P.buildPdf === "function"); }
  function driveLastName(name) {
    var w = String(name || "").trim().split(/\s+/).filter(Boolean);
    return w.length ? w[w.length - 1] : "";
  }
  function driveAutoFolderName() {
    var last = driveLastName(F.client.value), street = F.street.value.trim();
    if (!last && !street) return "";
    return street && last ? last + " - " + street : (last || street);
  }
  function driveFolderValue() {
    if (!driveFolderInput) return "";
    var v = driveFolderInput.value.trim();
    return driveFolderManual ? v : "";
  }
  function renderDriveBox() {
    if ($("drive-settings")) $("drive-settings").classList.remove("hidden");
    if ($("drive-open-btn")) $("drive-open-btn").classList.toggle("hidden", !driveConfigured());
    if (!driveBox) return;
    var on = driveConfigured();
    driveBox.classList.toggle("hidden", !on);
    if (!on) return;
    if (driveFolderInput && !driveFolderManual && document.activeElement !== driveFolderInput) driveFolderInput.value = driveAutoFolderName();
  }
  function driveDateET(d) {
    try {
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d || new Date());
      var o = {}; parts.forEach(function (x) { o[x.type] = x.value; });
      return o.year + "-" + o.month + "-" + o.day;
    } catch (e) { var n = d || new Date(); return n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0"); }
  }
  /* queue: one entry per estimate (the newest save wins) */
  function loadDriveQueue() { try { var q = JSON.parse(localStorage.getItem(DRIVE_QUEUE_KEY) || "[]"); return Array.isArray(q) ? q : []; } catch (e) { return []; } }
  function storeDriveQueue(q) { try { localStorage.setItem(DRIVE_QUEUE_KEY, JSON.stringify(q)); } catch (e) {} }
  var DriveFiles = (function () {
    var dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise(function (res, rej) {
        if (!window.indexedDB) { rej(new Error("no indexedDB")); return; }
        var r = indexedDB.open("ae-drive", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("pdfs", { keyPath: "id" }); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error || new Error("open failed")); };
      });
      dbp.catch(function () { dbp = null; });
      return dbp;
    }
    function run(mode, fn) {
      return open().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction("pdfs", mode), req = fn(tx.objectStore("pdfs"));
          tx.oncomplete = function () { res(req ? req.result : undefined); };
          tx.onerror = tx.onabort = function () { rej(tx.error || new Error("transaction failed")); };
        });
      });
    }
    return {
      put: function (id, blob) { return run("readwrite", function (st) { return st.put({ id: id, blob: blob }); }); },
      get: function (id) { return run("readonly", function (st) { return st.get(id); }).then(function (r) { return r ? r.blob : null; }); },
      del: function (id) { return run("readwrite", function (st) { return st["delete"](id); }).catch(function () {}); }
    };
  })();
  function patchEstimate(id, fields) {
    var list = loadEstimates(), hit = false;
    list.forEach(function (x) { if (x.id === id) { Object.keys(fields).forEach(function (k) { x[k] = fields[k]; }); hit = true; } });
    if (hit) storeEstimates(list);
  }
  function driveState(id, st) { patchEstimate(id, { drive: st }); if (driveShownId === id) renderDriveStatus(id); }
  function renderDriveStatus(id) {
    if (!driveStatusEl) return;
    driveShownId = id || null;
    driveStatusEl.className = "hint drive-status";
    driveStatusEl.innerHTML = "";
    if (!driveConfigured() || !id) return;
    var rec = loadEstimates().filter(function (x) { return x.id === id; })[0];
    var d = rec && rec.drive;
    if (!d) return;
    var queued = loadDriveQueue().some(function (x) { return x.estimateId === id; });
    function retryBtn() { var b = document.createElement("button"); b.type = "button"; b.className = "drive-retry"; b.textContent = t("driveRetry"); b.addEventListener("click", function () { retryDrive(id); }); return b; }
    if (d.state === "saving") { driveStatusEl.textContent = t("driveSaving"); return; }
    if (d.state === "conflict") {
      driveStatusEl.classList.add("warn");
      driveStatusEl.textContent = t("driveConflict");
      var rb = document.createElement("button"); rb.type = "button"; rb.className = "drive-resolve"; rb.textContent = t("driveReview");
      rb.addEventListener("click", function () { showDriveConflict(id); });
      driveStatusEl.appendChild(rb);
      return;
    }
    if (d.state === "kept") { driveStatusEl.classList.add("warn"); driveStatusEl.textContent = t("driveConflictKept"); return; }
    if (d.state === "saved") {
      driveStatusEl.classList.add("ok");
      driveStatusEl.appendChild(document.createTextNode(t("driveSaved") + (d.replaced ? " " + t("driveReplaced") : "") + (d.project === "saved" ? " · " + t("driveProjectSaved") : "")));
      if (d.url && /^https:\/\/(drive|docs)\.google\.com\//.test(d.url)) {
        var a = document.createElement("a"); a.href = d.url; a.target = "_blank"; a.rel = "noopener"; a.textContent = t("driveOpen");
        driveStatusEl.appendChild(a);
      }
      if (d.path) driveStatusEl.title = d.path;
      return;
    }
    if (d.state === "notready") { driveStatusEl.classList.add("warn"); driveStatusEl.textContent = t("driveNotReady") + (d.project === "saved" ? " " + t("driveProjectSaved") + " ✓" : ""); return; }
    if (d.state === "waiting" || (queued && d.state !== "auth" && d.state !== "failed")) { driveStatusEl.classList.add("warn"); driveStatusEl.textContent = t("driveWaiting"); driveStatusEl.appendChild(retryBtn()); return; }
    driveStatusEl.classList.add("warn");
    driveStatusEl.textContent = d.state === "auth" ? t("driveAuth") : t("driveFailed");
    driveStatusEl.appendChild(retryBtn());
  }

  function drivePost(payload, ms) {
    var u;
    try { u = new URL(settings.driveUrl.trim()); } catch (e) { return Promise.reject(new Error("bad-url")); }
    payload.key = settings.sheetKey.trim();
    var ctl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 120000) : null;
    // text/plain JSON: no CORS preflight (same as Artistry Cam's Drive uploads).
    return fetch(u.toString(), { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "text/plain;charset=utf-8" }, redirect: "follow", cache: "no-store", credentials: "omit", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("http-" + r.status); return r.json(); })
      .then(function (j) {
        if (!j || j.ok !== true) { var er = new Error((j && j.error) || "bad-response"); er.server = true; er.body = j || null; throw er; }
        return j;
      }).finally(function () { if (timer) clearTimeout(timer); });
  }
  function blobToB64(blob) {
    return blob.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf), out = "", CH = 0x8000;
      for (var i = 0; i < bytes.length; i += CH) out += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
      return btoa(out);
    });
  }
  var DRIVE_PART_CHARS = 3 * 1024 * 1024; // base64 characters per request (multiple of 4)
  function driveUpload(blob, meta, action) {
    action = action || "uploadEstimate";
    return blobToB64(blob).then(function (b64) {
      if (b64.length <= DRIVE_PART_CHARS) {
        var one = Object.assign({}, meta, { action: action, data: b64 });
        return drivePost(one);
      }
      var n = Math.ceil(b64.length / DRIVE_PART_CHARS);
      var uploadId = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      var send = function (i) {
        var p = Object.assign({}, meta, { action: action, uploadId: uploadId, part: i, parts: n, data: b64.substr(i * DRIVE_PART_CHARS, DRIVE_PART_CHARS) });
        return drivePost(p, 180000).then(function (j) { return i < n - 1 ? send(i + 1) : j; });
      };
      return send(0);
    });
  }
  function driveEstimateFor(rec) {
    var est = {
      client: rec.client, street: rec.street, city: rec.city, state: rec.state, zip: rec.zip, phone: rec.phone, email: rec.email,
      desc: rec.desc, total: P.toNumber(rec.total), permit: rec.permit, permitFee: rec.permit === "yes" ? P.toNumber(rec.permitFee) : 0,
      areas: Array.isArray(rec.areas) ? rec.areas.slice() : (rec.area ? [rec.area] : []), area: rec.area, job: rec.job, material: rec.material, quoted: rec.quoted,
      folder: rec.folder, photos: []
    };
    var photosP = (photosOn && rec.photoCount > 0) ? PhotoStore.get(rec.id).catch(function () { return []; }) : Promise.resolve([]);
    return photosP.then(function (list) { est.photos = (list || []).map(function (p) { return { w: p.w, h: p.h, blob: p.blob }; }); return est; });
  }
  function driveMeta(rec, date) {
    var folder = rec.driveFolder || "";
    var meta = { estimateId: rec.id, client: rec.client, street: rec.street || "", category: rec.folder || "driveways", date: date };
    if (folder) {
      // The edited folder name is sent as lastName + street split at the first " - ", so the script joins them back.
      var i = folder.indexOf(" - ");
      if (i > 0) { meta.lastName = folder.slice(0, i); meta.street = folder.slice(i + 3); }
      else { meta.lastName = folder; meta.street = ""; }
    }
    return meta;
  }
  var driveBusy = {};
  /* Build (or reuse) the PDF for a queued save and upload it. Resolves true when saved to Drive. */
  function driveRun(item) {
    var id = item.estimateId;
    if (driveBusy[id]) return Promise.resolve(false);
    driveBusy[id] = true;
    driveState(id, Object.assign({}, item.prevDrive || {}, { state: "saving" }));
    var pdfResult = null;
    var blobP = item.pdfDone ? Promise.resolve(null) : DriveFiles.get(id).catch(function () { return null; }).then(function (b) {
      if (b && item.hasPdf) return b;
      var rec = loadEstimates().filter(function (x) { return x.id === id; })[0];
      if (!rec) return null;
      return driveEstimateFor(rec).then(function (est) {
        var p = P.plan(est);
        if (!p.ok) { var e = new Error("notready"); e.notready = true; throw e; }
        return P.buildPdf(est, { partial: false }).then(function (r) {
          var blob = new Blob([r.bytes], { type: "application/pdf" });
          return DriveFiles.put(id, blob).catch(function () {}).then(function () {
            storeDriveQueue(loadDriveQueue().map(function (x) { if (x.estimateId === id) x.hasPdf = true; return x; }));
            return blob;
          });
        });
      });
    });
    var pdfNotReady = false;
    // v1.15: the project file goes first, so a conflict is found before the PDF in Drive is replaced.
    return projectRun(id, item).then(function (pr) {
    item.projectResult = pr;
    return blobP.then(function (blob) {
      if (item.pdfDone) { pdfResult = item.pdfResult || null; return null; }
      if (!blob) throw new Error("no-estimate");
      return driveUpload(blob, item.meta);
    }, function (err) {
      // An incomplete estimate has no PDF, but its project file can still be saved.
      if (err && err.notready) { pdfNotReady = true; return null; }
      throw err;
    }).then(function (j) {
      if (j) {
        pdfResult = j;
        storeDriveQueue(loadDriveQueue().map(function (x) { if (x.estimateId === id) { x.pdfDone = true; x.pdfResult = j; } return x; }));
      }
      return item.projectResult;
    }).then(function (pr) {
      driveBusy[id] = false;
      storeDriveQueue(loadDriveQueue().filter(function (x) { return x.estimateId !== id; }));
      DriveFiles.del(id);
      var j = pdfResult || {};
      if (pdfNotReady && !pdfResult) { driveState(id, { state: "notready", project: pr }); return true; }
      driveState(id, { state: "saved", url: j.url || "", fileId: j.fileId || "", name: j.name || "", path: (j.path || []).join(" › "), replaced: !!j.replaced, at: new Date().toISOString(), project: pr });
      return true;
    });
    }, function (err) {
      driveBusy[id] = false;
      var msg = String(err && err.message || err);
      if (err && err.conflict) {
        driveState(id, { state: "conflict", driveSavedAt: err.driveSavedAt || "", fileId: err.fileId || "" });
        if (driveShownId === id && editingId === id) showDriveConflict(id);
        return false;
      }
      if (msg === "no-estimate") { storeDriveQueue(loadDriveQueue().filter(function (x) { return x.estimateId !== id; })); DriveFiles.del(id); return false; }
      if (msg === "no-estimate") { storeDriveQueue(loadDriveQueue().filter(function (x) { return x.estimateId !== id; })); DriveFiles.del(id); return false; }
      var permanent = err && err.server && /too_large|not_a_pdf|bad_/.test(msg);
      if (permanent) storeDriveQueue(loadDriveQueue().filter(function (x) { return x.estimateId !== id; }));
      driveState(id, { state: msg === "unauthorized" ? "auth" : (navigator.onLine === false ? "waiting" : "failed"), error: msg.slice(0, 120) });
      return false;
    });
  }
  function driveAfterSave(rec) {
    renderDriveBox();
    if (!driveConfigured()) { driveShownId = rec.id; if (driveStatusEl) driveStatusEl.innerHTML = ""; return; }
    // The PDF is dated by the day the estimate was first saved (Eastern time).
    var prev = loadDriveQueue().filter(function (x) { return x.estimateId === rec.id; })[0];
    var date = driveDateET(rec.created ? new Date(rec.created) : new Date());
    var item = { estimateId: rec.id, meta: driveMeta(rec, date), hasPdf: false, queued: new Date().toISOString(), prevDrive: rec.drive && rec.drive.state === "saved" ? { url: rec.drive.url } : null,
      projectSavedAt: new Date().toISOString(), projectForce: false };
    if (prev && prev.meta && prev.meta.date) item.meta.date = prev.meta.date;
    storeDriveQueue(loadDriveQueue().filter(function (x) { return x.estimateId !== rec.id; }).concat([item]));
    DriveFiles.del(rec.id);
    driveShownId = rec.id;
    if (navigator.onLine === false) { driveState(rec.id, { state: "waiting" }); return; }
    driveRun(item);
    renderDriveStatus(rec.id);
  }
  function retryDrive(id) {
    if (!driveConfigured()) return;
    var q = loadDriveQueue(), item = q.filter(function (x) { return x.estimateId === id; })[0];
    if (!item) {
      var rec = loadEstimates().filter(function (x) { return x.id === id; })[0];
      if (!rec) return;
      item = { estimateId: id, meta: driveMeta(rec, driveDateET(rec.created ? new Date(rec.created) : new Date())), hasPdf: false, queued: new Date().toISOString(), projectSavedAt: new Date().toISOString() };
      storeDriveQueue(q.concat([item]));
    }
    driveRun(item);
  }
  var driveFlushing = false;
  function flushDriveQueue() {
    if (driveFlushing || !driveConfigured() || navigator.onLine === false) return;
    var q = loadDriveQueue();
    if (!q.length) return;
    driveFlushing = true;
    var run = function (i) {
      if (i >= q.length) { driveFlushing = false; return; }
      var item = loadDriveQueue().filter(function (x) { return x.estimateId === q[i].estimateId; })[0];
      var st = (loadEstimates().filter(function (x) { return x.id === q[i].estimateId; })[0] || {}).drive;
      if (!item || (st && st.state === "conflict")) { run(i + 1); return; } // conflicts wait for the user's choice
      driveRun(item).then(function (ok) {
        var still = loadDriveQueue().some(function (x) { return x.estimateId === item.estimateId; });
        if (!ok && still && navigator.onLine === false) { driveFlushing = false; return; }
        run(i + 1);
      });
    };
    run(0);
  }
  if (driveFolderInput) {
    driveFolderInput.addEventListener("input", function () { driveFolderManual = driveFolderInput.value.trim() !== ""; });
  }
  ["client", "street"].forEach(function (k) { if (F[k]) F[k].addEventListener("input", renderDriveBox); });
  if ($("drive-url")) {
    $("drive-url").addEventListener("input", function () { settings.driveUrl = this.value.trim(); saveSettings(); renderDriveBox(); });
    $("drive-test").addEventListener("click", function () {
      settings.driveUrl = $("drive-url").value.trim(); saveSettings(); renderDriveBox();
      var st = $("drive-conn-status");
      if (!settings.driveUrl) { st.className = "hint warn"; st.textContent = t("driveNeedUrl"); return; }
      if (!settings.sheetKey) { st.className = "hint warn"; st.textContent = t("driveNeedKey"); return; }
      st.className = "hint"; st.textContent = t("driveTesting");
      var u;
      try { u = new URL(settings.driveUrl); } catch (e) { st.className = "hint warn"; st.textContent = t("driveBadUrl"); return; }
      u.searchParams.set("action", "ping"); u.searchParams.set("key", settings.sheetKey.trim());
      fetch(u.toString(), { method: "GET", redirect: "follow", cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.ok && j.service === "artistry-contracts") { st.className = "hint"; st.textContent = t("driveOk"); setProjectsSupported(Array.isArray(j.features) && j.features.indexOf("projects") >= 0); flushDriveQueue(); }
        else if (j && j.error === "unauthorized") { st.className = "hint warn"; st.textContent = t("driveBadKey"); }
        else { st.className = "hint warn"; st.textContent = t("driveBadUrl"); }
      }, function () { st.className = "hint warn"; st.textContent = t("driveBadUrl"); });
    });
  }
  function syncDriveSettingsField() {
    var el = $("drive-url");
    if (el && document.activeElement !== el) el.value = settings.driveUrl || "";
  }

  /* ---------------- v1.15: editable project file in Google Drive + Open from Drive ----------------
     Each save also writes "[Client folder] - Project File.json" into the same client folder: the estimate's data with its
     photos embedded, a format version, savedAt and savedBy. It travels in the same queue as the PDF. */
  var PROJECT_FORMAT = "artistry-estimates-project";
  function projectsSupported() {
    try { return localStorage.getItem("ae-drive-projects") === "yes"; } catch (e) { return false; }
  }
  function setProjectsSupported(v) { try { localStorage.setItem("ae-drive-projects", v ? "yes" : "no"); } catch (e) {} updateOpenFromDriveBtn(); }
  function driveDeviceLabel() {
    var ua = navigator.userAgent || "";
    if (/iPhone|Android.*Mobile/i.test(ua)) return "Phone";
    if (/iPad|Android/i.test(ua)) return "Tablet";
    return "PC";
  }
  function blobToDataUrl(b) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; r.readAsDataURL(b); });
  }
  function dataUrlToBlob(d) {
    var m = /^data:([^;,]*)(;base64)?,(.*)$/.exec(d) || [], bin = atob(m[3] || ""), a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return new Blob([a], { type: m[1] || "image/jpeg" });
  }
  function buildProjectBlob(id, item) {
    var rec = loadEstimates().filter(function (x) { return x.id === id; })[0];
    if (!rec) return Promise.resolve(null);
    var photosP = (photosOn && rec.photoCount > 0) ? PhotoStore.get(id).catch(function () { return []; }) : Promise.resolve([]);
    return photosP.then(function (list) {
      return Promise.all((list || []).map(function (p) { return blobToDataUrl(p.blob).then(function (d) { return { w: p.w, h: p.h, data: d }; }); }));
    }).then(function (ph) {
      var est = {};
      ["id", "client", "street", "city", "state", "zip", "phone", "email", "desc", "total", "permit", "permitFee", "clientId", "areas", "area", "job", "material", "quoted", "folder", "manualFolder", "created", "updated", "driveFolder"].forEach(function (k) {
        if (rec[k] !== undefined) est[k] = rec[k];
      });
      est.photoCount = ph.length;
      var doc = { format: PROJECT_FORMAT, version: 1, appVersion: APP_VERSION, estimateId: id, savedAt: item.projectSavedAt || new Date().toISOString(), savedBy: driveDeviceLabel(), estimate: est, photos: ph };
      return new Blob([JSON.stringify(doc)], { type: "application/json" });
    });
  }
  /* Saves the project file. Resolves "saved", "unsupported" or "skipped"; rejects on failure or conflict. */
  function projectRun(id, item) {
    if (!item || !item.projectSavedAt) return Promise.resolve("skipped"); // queued by v1.14
    var rec = loadEstimates().filter(function (x) { return x.id === id; })[0];
    if (!rec) return Promise.resolve("skipped");
    var link = rec.driveProject || {};
    var meta = Object.assign({}, driveMeta(rec, ""), { savedAt: item.projectSavedAt, savedBy: driveDeviceLabel(), baseSavedAt: link.savedAt || "", force: !!item.projectForce });
    delete meta.date;
    return buildProjectBlob(id, item).then(function (blob) {
      if (!blob) return "skipped";
      return driveUpload(blob, meta, "saveProject");
    }).then(function (j) {
      if (j === "skipped") return j;
      patchEstimate(id, { driveProject: { savedAt: j.savedAt || item.projectSavedAt, fileId: j.fileId || "", name: j.name || "", url: j.url || "" } });
      setProjectsSupported(true);
      return "saved";
    }, function (err) {
      var msg = String(err && err.message || err);
      if (msg === "unknown action") { setProjectsSupported(false); return "unsupported"; } // script not updated yet
      if (msg === "conflict") {
        var e = new Error("conflict"); e.conflict = true;
        e.driveSavedAt = err.body && err.body.driveSavedAt || ""; e.fileId = err.body && err.body.fileId || "";
        throw e;
      }
      throw err;
    });
  }

  /* conflict dialog */
  var conflictId = null;
  function showDriveConflict(id) {
    var box = $("drive-conflict"); if (!box) return;
    conflictId = id;
    var rec = loadEstimates().filter(function (x) { return x.id === id; })[0];
    var when = rec && rec.drive && rec.drive.driveSavedAt ? whenText(rec.drive.driveSavedAt) : "";
    if ($("drive-conflict-when")) $("drive-conflict-when").textContent = when ? t("conflictWhen", { when: when }) : "";
    box.classList.remove("hidden");
  }
  function hideDriveConflict() { var box = $("drive-conflict"); if (box) box.classList.add("hidden"); conflictId = null; }
  if ($("drive-conflict")) {
    $("drive-conflict-overwrite").addEventListener("click", function () {
      var id = conflictId; hideDriveConflict(); if (!id) return;
      var q = loadDriveQueue(), item = q.filter(function (x) { return x.estimateId === id; })[0];
      if (!item) return;
      item.projectForce = true;
      storeDriveQueue(q);
      driveRun(item);
    });
    $("drive-conflict-load").addEventListener("click", function () {
      var id = conflictId; hideDriveConflict(); if (!id) return;
      var rec = loadEstimates().filter(function (x) { return x.id === id; })[0];
      var fileId = rec && rec.drive && rec.drive.fileId;
      storeDriveQueue(loadDriveQueue().filter(function (x) { return x.estimateId !== id; }));
      DriveFiles.del(id);
      if (fileId) openProjectFromDrive({ fileId: fileId, estimateId: id });
    });
    $("drive-conflict-cancel").addEventListener("click", function () {
      var id = conflictId; hideDriveConflict(); if (!id) return;
      // Leave the Drive copy as it is; this device keeps its own copy on the phone/PC.
      storeDriveQueue(loadDriveQueue().filter(function (x) { return x.estimateId !== id; }));
      DriveFiles.del(id);
      driveState(id, { state: "kept" });
    });
    $("drive-conflict").addEventListener("click", function (e) { if (e.target === $("drive-conflict")) $("drive-conflict-cancel").click(); });
  }

  /* Open from Drive */
  var driveProjects = [];
  function updateOpenFromDriveBtn() {
    var b = $("drive-open-btn"); if (!b) return;
    b.classList.toggle("hidden", !(driveConfigured() && projectsSupported()));
  }
  function driveProjectsStatus(msg, warn) { var el = $("drive-projects-status"); if (el) { el.className = "hint" + (warn ? " warn" : ""); el.textContent = msg || ""; } }
  function renderDriveProjects() {
    var list = $("drive-projects-list"); if (!list) return;
    var q = norm(($("drive-projects-search") || {}).value || "").trim();
    var local = loadEstimates();
    var items = driveProjects.filter(function (p) {
      if (!q) return true;
      return norm(p.client).indexOf(q) >= 0 || norm(p.street).indexOf(q) >= 0 || norm(p.clientFolder).indexOf(q) >= 0 || norm(p.name).indexOf(q) >= 0;
    });
    if (!driveProjects.length) { list.innerHTML = ""; driveProjectsStatus(t("driveNoProjects")); return; }
    if (!items.length) { list.innerHTML = ""; driveProjectsStatus(t("driveNoMatch")); return; }
    driveProjectsStatus("");
    list.innerHTML = items.map(function (p) {
      var here = local.some(function (e) { return e.id === p.estimateId; });
      var when = p.savedAt || p.modified;
      var title = p.client || p.clientFolder || p.name;
      return '<button type="button" class="drive-proj" data-file="' + escapeHtml(p.fileId) + '"><span class="n"><span>' + escapeHtml(title) + '</span>' +
        (here ? '<span class="here">' + escapeHtml(t("driveOnDevice")) + '</span>' : '') + '</span><span class="m">' + escapeHtml(p.street || "") +
        (p.street ? " · " : "") + escapeHtml(p.category || "") + (when ? " · " + escapeHtml(t("driveSavedAt", { when: whenText(when) })) : "") + '</span></button>';
    }).join("");
  }
  function openDriveProjects() {
    var box = $("drive-projects"); if (!box) return;
    box.classList.remove("hidden");
    if ($("drive-projects-search")) $("drive-projects-search").value = "";
    $("drive-projects-list").innerHTML = "";
    driveProjectsStatus(t("driveLoading"));
    drivePost({ action: "listProjects" }, 60000).then(function (j) {
      driveProjects = Array.isArray(j.projects) ? j.projects : [];
      setProjectsSupported(true);
      renderDriveProjects();
    }, function (err) {
      driveProjects = [];
      var msg = String(err && err.message || err);
      if (msg === "unknown action") { setProjectsSupported(false); driveProjectsStatus(t("driveNeedsUpdate"), true); }
      else driveProjectsStatus(t("driveListFail"), true);
    });
  }
  function closeDriveProjects() { var box = $("drive-projects"); if (box) box.classList.add("hidden"); }
  function openProjectFromDrive(p) {
    driveProjectsStatus(t("driveLoading"));
    return drivePost({ action: "getProject", fileId: p.fileId }, 120000).then(function (j) {
      var bin = atob(j.data || ""), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var doc = JSON.parse(new TextDecoder("utf-8").decode(bytes));
      if (!doc || doc.format !== PROJECT_FORMAT || !doc.estimate || !doc.estimateId) throw new Error("bad-project");
      return loadProjectDoc(doc, j.fileId || p.fileId, j.name || "");
    }).then(function () {
      closeDriveProjects();
      toast(t("driveOpenedFrom"));
    }, function () { driveProjectsStatus(t("driveOpenFail"), true); toast(t("driveOpenFail"), true); });
  }
  /* Loads a project file into the form as that estimate. The local copy with the same ID is replaced, never duplicated. */
  function loadProjectDoc(doc, fileId, name) {
    var e = doc.estimate, id = String(doc.estimateId);
    var list = loadEstimates();
    var rec = {
      id: id, client: e.client || "", street: e.street || "", city: e.city || "", state: e.state || "", zip: e.zip || "", phone: e.phone || "", email: e.email || "",
      desc: e.desc || "", total: e.total || "", permit: e.permit === "yes" ? "yes" : "no", permitFee: e.permitFee || "", clientId: e.clientId || "",
      areas: Array.isArray(e.areas) ? e.areas.slice() : (e.area ? [e.area] : []), area: e.area || "", job: e.job || "", material: e.material || "", quoted: e.quoted || "",
      folder: e.folder || "driveways", manualFolder: !!e.manualFolder, created: e.created || doc.savedAt, updated: e.updated || doc.savedAt,
      driveFolder: e.driveFolder || "", photoCount: Array.isArray(doc.photos) ? doc.photos.length : 0,
      driveProject: { savedAt: doc.savedAt || "", fileId: fileId || "", name: name || "" }
    };
    var idx = -1;
    list.forEach(function (x, i) { if (x.id === id) idx = i; });
    if (idx >= 0) { if (list[idx].sheetSnapshot) rec.sheetSnapshot = list[idx].sheetSnapshot; if (!rec.clientId) rec.clientId = list[idx].clientId || ""; list[idx] = rec; }
    else list.push(rec);
    if (!storeEstimates(list)) { toast("Storage full", true); return Promise.reject(new Error("storage")); }
    var ph = (Array.isArray(doc.photos) ? doc.photos : []).map(function (x) { return { w: x.w, h: x.h, blob: dataUrlToBlob(x.data) }; });
    var photosP = photosOn ? (ph.length ? PhotoStore.put(id, ph) : PhotoStore.del(id)) : Promise.resolve();
    // A pending upload of this estimate from this device is replaced by the Drive copy that was just loaded.
    storeDriveQueue(loadDriveQueue().filter(function (x) { return x.estimateId !== id; }));
    return Promise.resolve(photosP).catch(function () {}).then(function () {
      openEstimate(id);
      patchEstimate(id, { drive: null });
      renderDriveStatus(null);
    });
  }
  if ($("drive-open-btn")) $("drive-open-btn").addEventListener("click", openDriveProjects);
  if ($("drive-projects")) {
    $("drive-projects-close").addEventListener("click", closeDriveProjects);
    $("drive-projects").addEventListener("click", function (e) {
      if (e.target === $("drive-projects")) { closeDriveProjects(); return; }
      var b = e.target.closest("[data-file]"); if (!b) return;
      var p = driveProjects.filter(function (x) { return x.fileId === b.dataset.file; })[0];
      if (p) openProjectFromDrive(p);
    });
    $("drive-projects-search").addEventListener("input", renderDriveProjects);
  }
  /* Ask the script whether it supports project files (ping lists features in A2 and later). */
  function checkDriveFeatures() {
    if (!driveConfigured()) { updateOpenFromDriveBtn(); return; }
    var u;
    try { u = new URL(settings.driveUrl.trim()); } catch (e) { return; }
    u.searchParams.set("action", "ping"); u.searchParams.set("key", settings.sheetKey.trim());
    fetch(u.toString(), { method: "GET", redirect: "follow", cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok) setProjectsSupported(Array.isArray(j.features) && j.features.indexOf("projects") >= 0);
    }, function () {}).then(updateOpenFromDriveBtn);
  }

  $("start-version").textContent = APP_VERSION;
  applyTheme(); resetForm(); applyLanguage(); updateMuteUi();
  window.addEventListener("online", flushSheetQueue);
  setTimeout(flushSheetQueue, 1600);
  window.addEventListener("online", function () { flushDriveQueue(); });
  setTimeout(flushDriveQueue, 2200);
  setTimeout(checkDriveFeatures, 1800);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") flushDriveQueue(); });

  // Warm the PDF engine and files in the background so the first export is quick.
  setTimeout(function () { P.preload().catch(function () {}); }, 1200);

  function formIsBlankDefault() {
    var texts = ["client", "street", "city", "state", "zip", "phone", "email", "desc", "total", "fee"];
    for (var i = 0; i < texts.length; i++) if ((F[texts[i]].value || "").trim()) return false;
    if (selectedAreas.length) return false;
    if (photos.length) return false;
    var sels = ["job", "material", "quoted"];
    for (var j = 0; j < sels.length; j++) if (F[sels[j]].value) return false;
    var permitDefault = settings.defaultPermit === "yes" ? "yes" : "no";
    if ((F.permit.value === "yes" ? "yes" : "no") !== permitDefault) return false;
    return true;
  }
  function formMatchesRecord(rec) {
    if (!rec) return false;
    function val(s) { return String(s || "").trim(); }
    return val(F.client.value) === val(rec.client)
      && val(F.street.value) === val(rec.street)
      && val(F.city.value) === val(rec.city)
      && val(F.state.value).toUpperCase() === val(rec.state).toUpperCase()
      && val(F.zip.value) === val(rec.zip)
      && val(F.phone.value) === val(rec.phone)
      && val(F.email.value) === val(rec.email)
      && String(F.desc.value || "") === String(rec.desc || "")
      && val(F.total.value) === val(rec.total)
      && (F.permit.value === "yes" ? "yes" : "no") === (rec.permit === "yes" ? "yes" : "no")
      && val(F.fee.value) === val(rec.permitFee)
      && selectedAreas.join("|") === recordAreas(rec).join("|")
      && val(F.job.value) === val(rec.job)
      && val(F.material.value) === val(rec.material)
      && val(F.quoted.value) === val(rec.quoted)
      && (F.saveTo.value || "driveways") === (rec.folder || "driveways")
      && !photosDirty;
  }
  function hasUnsavedWork() {
    if (!$("busy").classList.contains("hidden")) return true;
    if (flushing) return true;
    if (lastFiles) return true;
    var preview = $("preview");
    if (preview && !preview.classList.contains("hidden") && preview.innerHTML) return true;
    if (editingId) {
      var rec = loadEstimates().filter(function (x) { return x.id === editingId; })[0];
      if (!rec) return true;
      return !formMatchesRecord(rec);
    }
    return !formIsBlankDefault();
  }
  function showUpdateBar() {
    if (document.getElementById("as-update-bar")) return;
    var bar = document.createElement("button");
    bar.id = "as-update-bar";
    bar.type = "button";
    var msg = t("updateReady");
    bar.textContent = msg;
    bar.setAttribute("aria-label", msg);
    bar.addEventListener("click", function () { window.location.reload(); });
    document.body.classList.add("has-update-bar");
    document.body.appendChild(bar);
  }

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    var hadController = !!navigator.serviceWorker.controller;
    var reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (reloading) return;
      if (!hadController) {
        hadController = true; // first install — stay on this page
        return;
      }
      if (hasUnsavedWork()) {
        showUpdateBar();
        return;
      }
      reloading = true;
      window.location.reload();
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then(function (reg) {
        function checkForUpdate() {
          try { reg.update(); } catch (e) {}
        }
        checkForUpdate();
        document.addEventListener("visibilitychange", function () {
          if (document.visibilityState === "visible") checkForUpdate();
        });
      }).catch(function () {});
    });
  }
  window.__ae = { photoInfo: function () { return photos.map(function (p) { return { w: p.w, h: p.h, size: p.blob.size, type: p.blob.type }; }); }, photoStore: PhotoStore, t: t, settings: settings, render: render, loadEstimates: loadEstimates, flushSheetQueue: flushSheetQueue, loadQueue: loadQueue, syncEstimateToSheet: syncEstimateToSheet, SUITE_CONN_KEY: SUITE_CONN_KEY, saveConnection: saveConnection, readSharedConnection: readSharedConnection, buildSheetClient: buildSheetClient, hasUnsavedWork: hasUnsavedWork, showUpdateBar: showUpdateBar, driveConfigured: driveConfigured, loadDriveQueue: loadDriveQueue, flushDriveQueue: flushDriveQueue, DriveFiles: DriveFiles };
})();
