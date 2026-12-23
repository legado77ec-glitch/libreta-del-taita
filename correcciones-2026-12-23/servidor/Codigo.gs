/**
 * LA LIBRETA DEL TAITA – La Herencia (Loja)
 * Programa de fidelización digital. Google Apps Script, archivo único.
 * Instalación: ver GUIA_INSTALACION.md. Primera vez: ejecutar instalar().
 */
var VERSION = '2.3 (23-dic-2026: más rápida con muchos clientes y correcciones)';
var HOJA_ID = '1qFr-k2AHbOM96EBkQylwdiaEYQiffKAn3WCOH8-_1V4'; // hoja "La Libreta del Taita – Sistema" en laherenciadrive
var TZ = 'America/Guayaquil';
var DIA = 86400000;
var ETIQUETA = 'Libreta del Taita';
var ASUNTO_FIN = ' · La Libreta del Taita';
var LOCAL = { nombre: 'La Herencia', dir: 'Sucre entre Juan de Salinas y José Félix, Loja', tel: '099 746 6476 · 096 850 3419' };

var HOJAS = {
  Ajustes: ['clave', 'valor', 'descripcion'],
  Clientes: ['id', 'celular', 'nombres', 'correo', 'nacimiento', 'invitado_por', 'token', 'correo_confirmado', 'registrado',
    'sellos', 'ultimo_sello', 'vence', 'aviso5', 'aviso1', 'primera_visita', 'referidos_ciclo', 'referidos_total',
    'compadre_dado', 'nivel_alertado', 'cumple_anio', 'postre_anio', 'estado', 'aviso_cerca', 'push', 'passkeys', 'aviso_racha', 'aviso45', 'instagram', 'ig_codigo', 'ig_codigo_fecha', 'ig_vinculado'],
  Sellos: ['fecha', 'cliente_id', 'celular', 'cliente', 'tipo', 'cantidad', 'factura', 'monto', 'trabajador', 'sellos_despues', 'estado', 'nota', 'fecha_visita'],
  Codigos: ['codigo', 'cliente_id', 'celular', 'cliente', 'nivel', 'valor', 'creado', 'vence', 'estado', 'intentos', 'aviso5', 'aviso1', 'canjeado', 'factura', 'trabajador'],
  Personal: ['id', 'nombre', 'hash', 'sal', 'activo', 'intentos', 'bloqueado', 'creado', 'passkeys'],
  Correos: ['fecha', 'para', 'asunto', 'tipo', 'prioridad', 'estado', 'enviado', 'cliente_id', 'cuerpo'],
  Bitacora: ['fecha', 'quien', 'accion', 'detalle'],
  Fotos: ['id', 'fecha', 'cliente_id', 'cliente', 'celular', 'archivo_id', 'texto', 'autoriza', 'estado', 'revisado', 'concurso', 'votos', 'miniatura', 'autoriza_redes', 'permiso_fecha', 'permiso_texto', 'eliminada_por', 'eliminada_fecha', 'eliminada_motivo', 'mostrar_texto', 'elegida_lh', 'premio', 'pide_eliminar'],
  Votos: ['fecha', 'concurso', 'cliente_id', 'foto_id'],
  Insignias: ['id', 'fecha', 'cliente_id', 'celular', 'cliente', 'tipo', 'detalle', 'sello', 'premio', 'premio_por', 'premio_fecha', 'premio_nota'],
  Avisos: ['fecha', 'cliente_id', 'tipo', 'titulo', 'cuerpo', 'leido'],
  Regalos: ['id', 'fecha', 'de_id', 'de_nombre', 'de_celular', 'para_nombre', 'valor', 'mensaje', 'metodo', 'estado', 'pedido', 'codigo', 'comprobante_id', 'pagado_por', 'pagado_fecha', 'factura', 'para_id', 'para_celular', 'reclamado', 'vence', 'nota'],
  Etiquetas: ['id', 'fecha', 'ig_usuario', 'tipo', 'enlace', 'cliente_id', 'cliente', 'estado', 'motivo', 'sello', 'revisada', 'nota', 'archivo', 'aprobada'],
  Reclamos: ['id', 'fecha', 'cliente_id', 'celular', 'cliente', 'factura', 'monto', 'nota', 'estado', 'resuelto', 'resuelto_por', 'fecha_fac']
};

var AJUSTES_BASE = [
  ['valor_n1', 5, 'Premio del nivel 1 en dólares de consumo'],
  ['valor_n2', 12, 'Premio del nivel 2 en dólares de consumo'],
  ['valor_n3', 20, 'Premio del nivel 3 en dólares de consumo'],
  ['sellos_n1', 10, 'Sellos para el nivel 1'],
  ['sellos_n2', 20, 'Sellos para el nivel 2'],
  ['sellos_n3', 30, 'Sellos para el nivel 3 (tope de la libreta)'],
  ['minimo_factura', 10, 'Factura mínima en dólares para sumar 1 sello'],
  ['escalones', '25,45,70,100', 'Montos para 2, 3, 4 y 5 sellos en una misma factura (Fabricio 3-dic)'],
  ['tope_sellos_pct', 15, 'Lo máximo que deben costar los sellos, como % de lo que ganas en esa compra'],
  ['dias_reloj', 15, 'YA NO SE USA: desde el 10-dic-2026 los sellos no vencen (Fabricio)'],
  ['racha_semanas', 4, 'Semanas seguidas (1 visita por semana, lunes a sábado) para ganar 1 sello de racha'],
  ['dias_extranamos', 45, 'Días sin venir para mandar el recordatorio (sin regalo) con sus sellos y lo que le falta'],
  ['etiquetas_sello', 5, 'Etiquetas en Instagram para ganar 1 sello'],
  ['etiquetas_dia', 1, 'Etiquetas que cuentan como máximo por día y por cliente'],
  ['etiquetas_dias_visita', 7, 'Las etiquetas cuentan solo en estos días después de una visita con sello'],
  ['dias_codigo', 7, 'Días que tiene el cliente para usar su premio (si no, lo pierde)'],
  ['dias_postre', 1, 'Postre de cumpleaños: solo el día del cumpleaños, con consumo (fijo)'],
  ['margen_por_10', 3.5, 'Ganancia aproximada por cada $10 vendidos'],
  ['costo_pct', 65, 'Costo real del premio como % de su valor'],
  ['alerta_dia', 70, 'Alerta si un día se envían más de estos correos'],
  ['alerta_3dias', 50, 'Alerta si 3 días seguidos se envían más de estos correos'],
  ['correo_admin', '', 'Correo que recibe resúmenes y alertas (vacío = la cuenta dueña)'],
  ['premio_foto', 3, 'Sellos de premio para la Foto del mes'],
  ['fotos_semana', 3, 'Fotos que cada cliente puede subir por semana'],
  ['sorpresa_cupo_mes', 10, 'Sellos sorpresa automáticos que se pueden regalar por mes (juegos del nivel 3 sin pistas)'],
  ['sorpresa_prob', 50, 'Probabilidad (%) de ganar el sello sorpresa al resolver un juego del nivel 3 sin pistas'],
  ['sorpresa_modo', 'auto', 'auto = la app calcula el cupo de sorpresas según lo vendido; manual = usa sorpresa_cupo_mes'],
  ['sorpresa_pct', 2, 'Porcentaje de la ganancia de los últimos 30 días que se invierte en sellos sorpresa (modo automático)'],
  ['regalo_min', 10, 'Valor mínimo de una gift card de regalo ($)'],
  ['regalo_dias', 90, 'Días de validez de una gift card de regalo (desde que se paga)'],
  ['datos_transferencia', '', 'Datos de la cuenta para pagar regalos por transferencia (banco, tipo, número, titular, cédula)'],
  ['serie_factura', '001-001', 'Serie principal de las facturas (establecimiento-punto de emisión). Las facturas de otra serie se guardan con su serie para que no choquen'],
  ['correo_respaldo', '', 'Correo de OTRA cuenta que recibe cada lunes una copia de los datos (vacío = no se envía)'],
  ['url_app', '', 'Enlace /exec de la aplicación (se llena solo)'],
  ['url_front', '', 'Enlace de las pantallas publicadas fuera de Google (GitHub Pages). Si está vacío se usa url_app']
];

/* ====================== UTILIDADES ====================== */
/** registra un fallo inesperado y avisa al administrador, como mucho 1 vez por hora */
function alertaError_(donde, e) {
  try {
    var m = String(e && e.message || e).slice(0, 300);
    bitacora_('Sistema', 'Error en ' + donde, m);
    var c = CacheService.getScriptCache(); if (c.get('alertaErr')) return; c.put('alertaErr', '1', 3600);
    enviarAdmin_('Alerta: hubo un error en la app', plantillaAdmin_('Error en la app', '<p>Se produjo un error en <b>' + esc_(donde) + '</b>:</p><p style="font-family:monospace">' + esc_(m) + '</p><p>Si se repite, avísanos. (Solo te avisamos una vez por hora.)</p>'));
  } catch (x) { }
}
/** intentos sospechosos: avisa al administrador */
function alertaIntentos_(titulo, detalle) {
  try { var c = CacheService.getScriptCache(), k = 'alInt_' + titulo; if (c.get(k)) return; c.put(k, '1', 1800); enviarAdmin_('Seguridad: ' + titulo, plantillaAdmin_('Intentos sospechosos', '<p>' + esc_(detalle) + '</p><p>La app ya lo bloqueó automáticamente.</p>')); } catch (e) { }
}
function err_(m) { var e = new Error(m); e.usuario = true; throw e; }
function num_(v) { var n = Number(String(v === undefined || v === null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
function fmt_(d, f) { return Utilities.formatDate(d, TZ, f || 'yyyy-MM-dd HH:mm:ss'); }
function parse_(s) {
  if (!s) return null;
  if (Object.prototype.toString.call(s) === '[object Date]') return s;
  var t = String(s).trim(); if (!t) return null;
  if (t.length === 10) t += ' 00:00:00';
  var d = new Date(t.replace(' ', 'T') + '-05:00');
  return isNaN(d.getTime()) ? null : d;
}
function sumarDias_(d, n) { return new Date(d.getTime() + n * DIA); }
function hoyStr_(d) { return fmt_(d || new Date(), 'yyyy-MM-dd'); }
/** días de calendario (Loja) entre hoy y la fecha f */
function diasCal_(ahora, f) { return Math.round((parse_(hoyStr_(f)).getTime() - parse_(hoyStr_(ahora)).getTime()) / DIA); }
var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fechaLarga_(d) { return Number(fmt_(d, 'd')) + ' de ' + MESES[Number(fmt_(d, 'M')) - 1] + ' a las ' + fmt_(d, 'HH:mm'); }
function fechaCorta_(d) { return Number(fmt_(d, 'd')) + ' de ' + MESES[Number(fmt_(d, 'M')) - 1]; }
function esc_(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function dinero_(v) { v = num_(v); return '$' + (v % 1 ? v.toFixed(2).replace('.', ',') : String(v)); }
function primerNombre_(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
function enmascarar_(c) { c = String(c || ''); var p = c.split('@'); if (p.length < 2) return ''; return p[0].slice(0, 2) + '***@' + p[1]; }

function normCel_(v) {
  var d = String(v || '').replace(/\D/g, '');
  if (d.indexOf('593') === 0 && d.length === 12) d = '0' + d.slice(3);
  if (d.length === 9 && d.charAt(0) === '9') d = '0' + d;
  return /^09\d{8}$/.test(d) ? d : '';
}
/** número de factura. Si trae serie (001-002-000000123) y NO es la serie principal (ajuste serie_factura, 001-001),
 *  se guarda con su serie ("001-002-123") para que dos facturas de puntos de emisión distintos nunca choquen.
 *  La serie principal se guarda solo con el número (igual que antes), así el personal puede escribir solo "123". */
function normFac_(v) {
  var s = String(v || '').trim(); if (!s) return '';
  var partes = s.split(/[-\s]+/).filter(function (x) { return x !== ''; });
  var num = String(partes[partes.length - 1]).replace(/\D/g, '').replace(/^0+/, '');
  if (partes.length >= 3 && num) {
    var se = ('000' + partes[partes.length - 3].replace(/\D/g, '')).slice(-3) + '-' + ('000' + partes[partes.length - 2].replace(/\D/g, '')).slice(-3);
    var pri = '001-001'; try { pri = String(aj_().serie_factura || '001-001').trim(); } catch (e) { }
    if (se !== pri) return se + '-' + num;
  }
  return num;
}
function normCod_(v) {
  var s = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return s.length === 8 ? s.slice(0, 4) + '-' + s.slice(4) : s;
}

function bytesAzar_(n) {
  var out = [];
  while (out.length < n) {
    var dg = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now() + Math.random());
    for (var i = 0; i < dg.length; i++) out.push((dg[i] + 256) % 256);
  }
  return out.slice(0, n);
}
var ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // sin 0 O 1 I L (31 caracteres)
function codigoAzar_() {
  var s = '';
  while (s.length < 8) { bytesAzar_(16).forEach(function (b) { if (s.length < 8 && b < 248) s += ALFABETO.charAt(b % 31); }); }
  return s.slice(0, 4) + '-' + s.slice(4);
}
function tokenAzar_() { return bytesAzar_(16).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
function hash_(clave, sal) {
  var h = sal + '|' + clave;
  for (var i = 0; i < 300; i++) h = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + sal, Utilities.Charset.UTF_8));
  return h;
}

/* ====================== DATOS (Hoja de Google) ====================== */
var _ss = null, _tab = {};
function ss_() {
  if (!_ss) {
    var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
    _ss = SpreadsheetApp.openById(id || HOJA_ID);
  }
  return _ss;
}
function leer_(nombre) {
  if (_tab[nombre]) return _tab[nombre];
  var sh = ss_().getSheetByName(nombre);
  if (!sh && HOJAS[nombre]) { sh = ss_().insertSheet(nombre); sh.getRange(1, 1, 1, HOJAS[nombre].length).setValues([HOJAS[nombre]]).setFontWeight('bold').setBackground('#5D6E48').setFontColor('#ffffff'); sh.setFrozenRows(1); }
  if (!sh) err_('Falta la pestaña ' + nombre + '. Ejecuta instalar().');
  var vals = sh.getDataRange().getValues();
  var cab = HOJAS[nombre], filas = [];
  if (cab && vals.length && String(vals[0][cab.length - 1] || '') !== cab[cab.length - 1]) sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold').setBackground('#5D6E48').setFontColor('#ffffff');
  for (var i = 1; i < vals.length; i++) {
    var o = { _fila: i + 1 };
    for (var j = 0; j < cab.length; j++) { var v = vals[i][j]; o[cab[j]] = (Object.prototype.toString.call(v) === '[object Date]') ? fmt_(v) : (v === undefined ? '' : v); }
    filas.push(o);
  }
  _tab[nombre] = { sh: sh, cab: cab, filas: filas };
  return _tab[nombre];
}
function celda_(v) { if (v === undefined || v === null) return ''; if (typeof v === 'string' && v !== '') return "'" + v; return v; }
function guardar_(nombre, o) {
  if (nombre === 'Ajustes') try { CacheService.getScriptCache().remove('aj_v1'); } catch (e) { }
  var t = leer_(nombre);
  t.sh.getRange(o._fila, 1, 1, t.cab.length).setValues([t.cab.map(function (k) { return celda_(o[k]); })]);
}
function agregar_(nombre, o) {
  if (nombre === 'Ajustes') try { CacheService.getScriptCache().remove('aj_v1'); } catch (e) { }
  var t = leer_(nombre);
  t.sh.appendRow(t.cab.map(function (k) { return celda_(o[k]); }));
  o._fila = t.sh.getLastRow();
  t.cab.forEach(function (k) { if (o[k] === undefined) o[k] = ''; });
  t.filas.push(o);
  return o;
}
function conCandado_(fn) {
  var l = LockService.getScriptLock();
  if (!l.tryLock(25000)) err_('El sistema está ocupado, intenta de nuevo en unos segundos.');
  try { return fn(); } finally { l.releaseLock(); }
}
function aj_() {
  try { var cj = CacheService.getScriptCache().get('aj_v1'); if (cj) return JSON.parse(cj); } catch (e) { }
  var o = {};
  AJUSTES_BASE.forEach(function (a) { o[a[0]] = a[1]; });
  leer_('Ajustes').filas.forEach(function (f) { if (f.clave) o[f.clave] = f.valor; });
  AJUSTES_BASE.forEach(function (a) { if (typeof a[1] === 'number') o[a[0]] = (num_(o[a[0]]) || a[1]); });
  o.correo_admin = String(o.correo_admin || '').trim() || correoDueno_();
  try { CacheService.getScriptCache().put('aj_v1', JSON.stringify(o), 300); } catch (e) { }
  return o;
}
function correoDueno_() { try { return Session.getEffectiveUser().getEmail(); } catch (e) { return ''; } }
function bitacora_(quien, accion, detalle) { agregar_('Bitacora', { fecha: fmt_(new Date()), quien: quien, accion: accion, detalle: detalle || '' }); }
function urlApp_() {
  var u = '', fr = '';
  try { leer_('Ajustes').filas.forEach(function (f) { if (f.clave === 'url_app') u = String(f.valor || ''); if (f.clave === 'url_front') fr = String(f.valor || '').trim(); }); } catch (e) { }
  if (fr) return fr;
  if (!u) { try { u = ScriptApp.getService().getUrl(); } catch (e) { } }
  return u;
}
/** enlace directo a la app instalable (cliente/, admin/ o personal/): así Android abre la app instalada en vez del navegador */
function urlSub_(sub) { var u = urlApp_(); return /github\.io\/libreta-del-taita\/?$/.test(u) ? u.replace(/\/?$/, '/') + sub + '/' : u; }
/** siguiente id (C00012, F00003...): el mayor número que existe + 1, así borrar una fila a mano nunca repite un id */
function idNuevo_(nombre, pre, ancho) {
  var m = 0; leer_(nombre).filas.forEach(function (x) { var s0 = String(x.id || ''); if (s0.indexOf(pre) === 0) { var n = Number(s0.slice(pre.length)); if (n > m) m = n; } });
  var pr = PropertiesService.getScriptProperties(), k = 'ULTIMO_ID_' + nombre, u = num_(pr.getProperty(k)); // recuerda el último aunque borren la fila
  var n2 = Math.max(m, u) + 1; pr.setProperty(k, String(n2));
  return pre + ('0000000' + n2).slice(-ancho);
}
function clientePorCel_(cel) { var r = null; leer_('Clientes').filas.forEach(function (c) { if (String(c.celular) === cel) r = c; }); return r; }
function clientePorId_(id) { var r = null; leer_('Clientes').filas.forEach(function (c) { if (c.id === id) r = c; }); return r; }
function clientePorToken_(t) { if (!t || String(t).length < 20) return null; var r = null; leer_('Clientes').filas.forEach(function (c) { if (c.token === t) r = c; }); return r; }

/* ====================== MOTOR DE REGLAS ====================== */
function niveles_(A) { return [{ n: 1, s: A.sellos_n1, v: A.valor_n1 }, { n: 2, s: A.sellos_n2, v: A.valor_n2 }, { n: 3, s: A.sellos_n3, v: A.valor_n3 }]; }
/** piso = sellos del último nivel alcanzado (nunca se baja de ahí) */
/** los sellos que pasan de 30 no se pierden: se guardan para la próxima libreta (Fabricio 3-dic) */
function maxSellos_(A) { return num_(A.sellos_n3) * 2; }
function piso_(sellos, A) { var p = 0; niveles_(A).forEach(function (l) { if (sellos >= l.s) p = l.s; }); return p; }
/** nivel que el cliente puede usar hoy (Fabricio 3-dic: el nivel 3 ya no pide traer a un amigo) */
function nivelGanado_(c, A) {
  var g = 0, s = num_(c.sellos);
  niveles_(A).forEach(function (l) { if (s >= l.s) g = l.n; });
  return g;
}
/** Fabricio 10-dic-2026: los sellos YA NO VENCEN. Se acabó el reloj: nadie baja de nivel ni pierde sellos.
 *  Se deja la función (no hace nada) para no tocar cada lugar que la llamaba. */
function aplicarVencimiento_(c, A, ahora) { if (c.vence) { c.vence = ''; c.aviso5 = ''; c.aviso1 = ''; } return 0; }
function reiniciarReloj_(c, A, ahora) { c.ultimo_sello = fmt_(ahora); c.vence = ''; c.aviso5 = ''; c.aviso1 = ''; }

/* ====================== RACHA SEMANAL (Fabricio 10-dic-2026) ======================
 * 1 visita por semana (lunes a sábado; domingo cerrado) con factura que suma sello.
 * 4 semanas seguidas = +1 "sello de racha" y la racha vuelve a empezar.
 * 1 comodín al mes: si falta UNA semana, la racha se pausa y no se pierde.
 * Se calcula siempre desde el historial de visitas: si se aprueba tarde un "¿Te falta un sello?" o se anula una factura, la racha se corrige sola. */
var RACHA_DESDE = '2026-12-07'; // lunes desde el que cuentan las visitas para la racha
function semana_(d) { var u = Number(fmt_(d, 'u')); return hoyStr_(sumarDias_(parse_(hoyStr_(d)), -(u - 1))); }
function semanasEntre_(a, b) { return Math.round((parse_(b).getTime() - parse_(a).getTime()) / (7 * DIA)); }
function semanaMas_(w, n) { return hoyStr_(sumarDias_(parse_(w), 7 * n)); }
function esVisita_(x) { return x.tipo === 'Visita' || x.tipo === 'Primera visita (doble)'; }
var _rIdx = null, _rSrc = null, _rLen = -1;
/** índice: cliente -> { semanas: {lunes:1}, ultima: fecha de la última visita, racha: sellos de racha dados } */
function idxVisitas_() {
  var f = leer_('Sellos').filas;
  if (_rIdx && _rSrc === f && _rLen === f.length) return _rIdx;
  var ix = {};
  f.forEach(function (x) {
    if (x.estado === 'ANULADO') return;
    var o = ix[x.cliente_id] || (ix[x.cliente_id] = { semanas: {}, ultima: 0, racha: 0 });
    if (x.tipo === 'Racha' && num_(x.cantidad) > 0) { o.racha++; return; }
    if (!esVisita_(x)) return;
    var fv = parse_(x.fecha_visita || x.fecha); if (!fv) return;
    if (fv.getTime() > o.ultima) o.ultima = fv.getTime();
    var w = semana_(fv); if (w >= RACHA_DESDE) o.semanas[w] = 1;
  });
  _rIdx = ix; _rSrc = f; _rLen = f.length;
  return ix;
}
function rachaCalc_(c, A, ahora) {
  var N = Math.max(2, Math.round(num_(A.racha_semanas)) || 4), o = idxVisitas_()[c.id] || { semanas: {}, ultima: 0, racha: 0 };
  var lista = Object.keys(o.semanas).sort(), n = 0, prev = null, comodines = {}, premios = [];
  lista.forEach(function (w) {
    var gap = prev ? semanasEntre_(prev, w) : 0;
    if (!prev || gap === 1) n++;
    else if (gap === 2 && n > 0 && !comodines[semanaMas_(prev, 1).slice(0, 7)]) { comodines[semanaMas_(prev, 1).slice(0, 7)] = w; n++; }
    else n = 1;
    if (n >= N) { premios.push(w); n = 0; }
    prev = w;
  });
  var hoy = semana_(ahora), gapHoy = prev ? semanasEntre_(prev, hoy) : 99, mesFalta = prev ? semanaMas_(prev, 1).slice(0, 7) : '';
  var estado = 'nueva', llenas = n, gano = !!(premios.length && premios[premios.length - 1] === hoy);
  if (gapHoy === 0) estado = 'hecha';
  else if (gapHoy === 1 && n > 0) estado = 'activa';
  else if (gapHoy === 2 && n > 0 && !comodines[mesFalta]) estado = 'pausa';
  else llenas = 0;
  if (gano) llenas = N;
  var mesHoy = hoy.slice(0, 7);
  return { N: N, llenas: llenas, estado: estado, gano: gano, premios: premios.length, dados: o.racha,
    comodin: !comodines[mesHoy], comodinUsado: comodines[mesHoy] ? true : false, enPausa: estado === 'pausa', ultima: o.ultima };
}
/** después de cada visita: si completó una racha, suma su sello de racha. Devuelve cuántos sumó. */
function rachaRevisar_(c, A, ahora) {
  var r = rachaCalc_(c, A, ahora), dar = r.premios - r.dados, n = 0;
  for (var i = 0; i < dar; i++) {
    var antes = num_(c.sellos), nuevo = Math.min(maxSellos_(A), antes + 1); if (nuevo === antes) break;
    c.sellos = nuevo; n++;
    agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: 'Racha', cantidad: 1, factura: '', monto: '', trabajador: 'Sistema', sellos_despues: nuevo, estado: 'OK', nota: 'Racha de ' + r.N + ' semanas seguidas', fecha_visita: '' });
  }
  if (n) avisoCliente_(c, 'racha', '🔥 ¡Completaste tu racha!', 'Viniste ' + r.N + ' semanas seguidas y ganaste 1 sello de racha. Ya tienes ' + num_(c.sellos) + ' sellos. Tu racha empieza de nuevo.');
  return n;
}
/** lo que ve el cliente en su libreta */
function rachaPublica_(c, A, ahora) {
  var r = rachaCalc_(c, A, ahora), dia = Number(fmt_(ahora, 'u'));
  return { N: r.N, llenas: r.llenas, estado: r.estado, gano: r.gano, comodin: r.comodin, comodinUsado: r.comodinUsado, total: r.dados, ultimoDia: dia >= 6 };
}
/** si alcanzó un nivel nuevo, avisa por correo una sola vez */
function revisarNivel_(c, A) {
  var g = nivelGanado_(c, A);
  if (g > num_(c.nivel_alertado)) {
    c.nivel_alertado = g;
    correoNivel_(c, g, A);
    return g;
  }
  return 0;
}
function facturaUsada_(fac) {
  var u = false;
  leer_('Sellos').filas.forEach(function (s) { if (String(s.factura) === fac && s.estado !== 'ANULADO' && (s.tipo === 'Visita' || s.tipo === 'Primera visita (doble)')) u = true; });
  return u;
}
function codigosDe_(c) { return leer_('Codigos').filas.filter(function (k) { return k.cliente_id === c.id; }); }
function vencerCodigos_(c, ahora) {
  codigosDe_(c).forEach(function (k) {
    if ((k.estado === 'ACTIVO' || k.estado === 'BLOQUEADO') && parse_(k.vence) && ahora.getTime() > parse_(k.vence).getTime()) { k.estado = 'VENCIDO'; guardar_('Codigos', k); }
  });
}
function cumpleInfo_(c, A, ahora) {
  var n = String(c.nacimiento || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(n)) return null;
  var y = Number(fmt_(ahora, 'yyyy')), hoy = parse_(hoyStr_(ahora));
  for (var k = 0; k <= 1; k++) {
    var anio = y - k, md = n.slice(5);
    if (md === '02-29' && !(anio % 4 === 0 && (anio % 100 !== 0 || anio % 400 === 0))) md = '02-28';
    var f = parse_(anio + '-' + md);
    if (f.getDay() === 0) f = sumarDias_(f, 1); // domingo cerrado: vale el lunes
    var hasta = f; // regla de Fabricio (28-nov): el postre es SOLO el día del cumpleaños, con una compra
    if (hoy.getTime() >= f.getTime() && hoy.getTime() <= hasta.getTime()) {
      return { anio: anio, hasta: hasta, entregado: String(c.postre_anio) === String(anio), hoy: hoy.getTime() === f.getTime() };
    }
  }
  return null;
}

/* ====================== REGISTRO DE CLIENTES ====================== */
function registrar_(d) {
  if (d.web) return { ok: true }; // trampa para robots
  var nombres = String(d.nombres || '').replace(/\s+/g, ' ').trim();
  var cel = normCel_(d.celular), correo = String(d.correo || '').trim().toLowerCase(), nac = String(d.nacimiento || '');
  if (nombres.length < 5 || nombres.split(' ').length < 2) err_('Escribe tus nombres y apellidos.');
  if (nombres.length > 60 || !/^[A-Za-zÀ-ÿ' -]+$/.test(nombres)) err_('Escribe tus nombres y apellidos solo con letras.');
  if (!cel) err_('Escribe un celular válido de 10 dígitos (09...).');
  if (!(d._asistido && !correo) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) err_(d._asistido ? 'Revisa el correo o déjalo vacío.' : 'Escribe un correo válido.');
  var fn = parse_(nac), ahora = new Date();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nac) || !fn) err_('Escribe tu fecha de nacimiento.');
  var edad = (ahora.getTime() - fn.getTime()) / (365.25 * DIA);
  if (edad < 10 || edad > 110) err_('Revisa tu fecha de nacimiento.');
  if (!d.acepto) err_('Debes aceptar el aviso de privacidad para unirte.');
  var cache = CacheService.getScriptCache(), clave = 'reg_' + fmt_(ahora, 'yyyyMMddHH'), n = num_(cache.get(clave));
  if (n >= 40) err_('Hay muchos registros en este momento. Intenta en unos minutos o pide ayuda en caja.');
  cache.put(clave, String(n + 1), 3600);
  var r = conCandado_(function () {
    if (clientePorCel_(cel)) err_('Este celular ya está registrado. Usa "Recuperar mi libreta" para recibir tu enlace.');
    var dup = correo ? leer_('Clientes').filas.filter(function (c) { return String(c.correo).toLowerCase() === correo; }).length : 0;
    if (dup >= 3) err_('Este correo ya está registrado con 3 personas. Usa otro correo.');
    var inv = '';
    if (d.inv) { var ci = clientePorId_(String(d.inv)); if (ci) inv = ci.id; }
    if (!inv && d.invito) {
      var ic = normCel_(d.invito);
      if (!ic) err_('El celular de quien te invitó no es válido (o déjalo vacío).');
      if (ic === cel) err_('No puedes invitarte a ti mismo.');
      var ci2 = clientePorCel_(ic);
      if (!ci2) err_('Quien te invitó todavía no está registrado. Revisa el número o déjalo vacío.');
      inv = ci2.id;
    }
    var t = leer_('Clientes');
    var id = idNuevo_('Clientes', 'C', 5);
    var c = agregar_('Clientes', {
      id: id, celular: cel, nombres: nombres, correo: correo, nacimiento: nac, invitado_por: inv, token: tokenAzar_(),
      correo_confirmado: 'NO', registrado: fmt_(ahora), sellos: 0, ultimo_sello: '', vence: '', aviso5: '', aviso1: '',
      primera_visita: '', referidos_ciclo: 0, referidos_total: 0, compadre_dado: '', nivel_alertado: 0, cumple_anio: '', postre_anio: '', estado: 'ACTIVO'
    });
    if (d.regalo) { var rg = regaloPorCodigo_(normCod_(d.regalo)); if (rg && rg.estado === 'PAGADO' && !rg.para_id) { rg.para_id = c.id; rg.para_celular = c.celular; guardar_('Regalos', rg); } }
    if (d._asistido) bitacora_(d._asistido, 'Registro asistido', c.id + ' ' + nombres + (correo ? '' : ' (sin correo)') + ' · aceptó el aviso de palabra');
    if (correo) correoBienvenida_(c, aj_());
    var res = { ok: true, nombre: primerNombre_(nombres), correo: enmascarar_(correo) };
    if (!d._asistido) res.t = c.token; // abre su libreta de inmediato, sin esperar el correo
    return res;
  });
  return r;
}
/** entrar con celular + fecha de nacimiento (sin correo). Bloquea tras 5 intentos fallidos por 6 horas. */
function entrar_(d) {
  var cel = normCel_(d.celular); if (!cel) err_('Escribe tu número de celular.');
  var nac = String(d.nacimiento || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nac)) err_('Escribe tu fecha de nacimiento.');
  var cache = CacheService.getScriptCache(), kg = 'eng_' + fmt_(new Date(), 'yyyyMMddHH'), ng = num_(cache.get(kg));
  if (ng >= 400) err_('Hay muchas personas entrando. Intenta en unos minutos.');
  cache.put(kg, String(ng + 1), 3600);
  var kf = 'enf_' + cel, fallos = num_(cache.get(kf));
  if (fallos >= 5) err_('Por seguridad, la entrada con este celular quedó bloqueada unas horas. Pide ayuda en La Herencia.');
  var c = clientePorCel_(cel);
  if (!c || c.estado === 'INACTIVO' || nac !== String(c.nacimiento)) {
    cache.put(kf, String(fallos + 1), 21600);
    if (c) bitacora_(c.nombres, 'Entrada fallida', cel + ' (' + (fallos + 1) + ' de 5)');
    if (fallos + 1 >= 5) alertaIntentos_('libreta bloqueada', 'Hubo 5 intentos fallidos de entrar a la libreta del celular ' + cel + '. Quedó bloqueada 6 horas.');
    err_('El celular o la fecha de nacimiento no coinciden. Revísalos e intenta de nuevo.');
  }
  cache.remove(kf);
  bitacora_(c.nombres, 'Entró a su libreta', cel);
  return { ok: true, t: c.token };
}
function reenviarEnlace_(d) {
  var cel = normCel_(d.celular); if (!cel) err_('Escribe un celular válido.');
  var c = clientePorCel_(cel);
  var msg = 'Si ese celular está registrado, te enviamos el enlace de tu libreta a tu correo.';
  if (!c || c.estado === 'INACTIVO') return { ok: true, mensaje: msg };
  var cache = CacheService.getScriptCache();
  if (cache.get('reenv_' + c.id)) return { ok: true, mensaje: 'Ya te enviamos el enlace hace poco a ' + enmascarar_(c.correo) + '. Revisa también la carpeta de spam.' };
  cache.put('reenv_' + c.id, '1', 900);
  correoBienvenida_(c, aj_(), true);
  return { ok: true, mensaje: 'Te enviamos el enlace a ' + enmascarar_(c.correo) + '. Revisa también la carpeta de spam.' };
}
function confirmarCorreo_(token) {
  return conCandado_(function () {
    var c = clientePorToken_(token); if (!c) return null;
    if (c.correo_confirmado !== 'SI') { c.correo_confirmado = 'SI'; guardar_('Clientes', c); }
    var ahora = new Date();
    leer_('Regalos').filas.forEach(function (g) { if (g.para_id === c.id && g.estado === 'PAGADO') reclamarRegalo_(g, c, ahora); });
    return c;
  });
}

/* ====================== SELLOS: CRUCIGRAMAS OPCIONALES ====================== */
/* Regla de Fabricio (28-nov): cada sello ganado trae un crucigrama pequeño OPCIONAL (no bloquea el sello).
   Se arma al azar con el banco de palabras de su nivel y nunca se repite para el mismo cliente:
   cada sello nuevo (también al empezar de cero) trae un crucigrama distinto. La respuesta vive solo en el servidor. */
var PALABRAS = [
  // Nivel 1 · Sabores del Taita
  [
    ['CAFE', 'Bebida que nace en las alturas de Loja'],
    ['GRANO', 'El café llega en ___ antes de molerlo'],
    ['TAZA', 'Donde se sirve el cafecito'],
    ['AROMA', 'Olor que despierta en las mañanas'],
    ['PANELA', 'Dulce de caña en bloque'],
    ['CANELA', 'Corteza aromática del agua caliente'],
    ['QUESILLO', 'Queso fresco que se come con miel'],
    ['MIEL', 'Dulce que hacen las abejas'],
    ['CHOCLO', 'Maíz tierno'],
    ['HUMITA', 'De choclo tierno, envuelta en su hoja'],
    ['CROQUETA', 'Bocado dorado y crocante'],
    ['CECINA', 'Carne finita secada al sol y asada'],
    ['MOTE', 'Maíz cocido y pelado'],
    ['YUCA', 'Raíz blanca que se fríe o se cocina'],
    ['CHANCHO', 'De él sale la cecina'],
    ['ACHIOTE', 'Le da color rojizo a la comida'],
    ['CULANTRO', 'Hierba verde que perfuma la comida'],
    ['CEBOLLA', 'Hace llorar al cortarla'],
    ['TOMATE', 'Rojo, va en la ensalada'],
    ['LIMON', 'Agrio y verde'],
    ['AJI', 'Salsa picante de la mesa ecuatoriana'],
    ['LECHE', 'Se le pone al café para hacerlo con ___'],
    ['AZUCAR', 'Endulza el cafecito'],
    ['CACAO', 'Fruto del que sale el chocolate'],
    ['CHOCOLATE', 'Bebida caliente de cacao'],
    ['PAN', 'Recién horneado, para el desayuno'],
    ['HUEVO', 'Va frito o revuelto en el desayuno'],
    ['FRESA', 'Fruta roja de los postres'],
    ['MORA', 'Fruta oscura de los jugos'],
    ['JUGO', 'Bebida de fruta recién hecha'],
    ['POSTRE', 'Lo dulce al final de la comida'],
    ['TORTA', 'Se parte en los cumpleaños'],
    ['VINO', 'La copa de los jueves'],
    ['CERVEZA', 'Bebida fría con espuma'],
    ['COCTEL', 'Bebida de autor con mezcla'],
    ['HIELO', 'Enfría la bebida'],
    ['MENTA', 'Hoja fresca de los cocteles'],
    ['PISTACHO', 'Fruto seco verde de una bebida de autor'],
    ['AVELLANA', 'Fruto seco del bosque'],
    ['CARAMELO', 'Azúcar dorada derretida'],
    ['VAINILLA', 'Aroma dulce de los postres'],
    ['ALMUERZO', 'Comida del mediodía'],
    ['DESAYUNO', 'Primera comida del día'],
    ['CENA', 'Comida de la noche'],
    ['SOPA', 'Plato caliente de entrada'],
    ['GUINEO', 'Verde o maduro, va en muchos platos'],
    ['MADURO', 'Plátano dulce y frito'],
    ['ARROZ', 'Acompañante blanco de casi todo'],
    ['MANI', 'Fruto seco que se muele para las salsas'],
    ['TOSTADO', 'Maíz dorado en tiesto'],
    ['COLADA', 'Bebida espesa y calientita']
  ],
  // Nivel 2 · Caminos de Loja
  [
    ['ZAMORA', 'Río que abraza a Loja junto al Malacatos'],
    ['MALACATOS', 'Río y parroquia del valle lojano'],
    ['VILCABAMBA', 'Valle de la longevidad'],
    ['PODOCARPUS', 'Parque nacional de Loja y Zamora'],
    ['ROMERILLO', 'Nuestro pino nativo'],
    ['VILLONACO', 'Cerro de los molinos de viento'],
    ['MOLINOS', 'Giran con el viento del Villonaco'],
    ['CISNE', 'Virgen del ___: cada agosto baja en romería a Loja'],
    ['SARAGURO', 'Pueblo que viste de negro'],
    ['CASCARILLA', 'Corteza que curaba las fiebres'],
    ['CUXIBAMBA', 'Nombre antiguo del valle de Loja'],
    ['JIPIRO', 'Parque lojano de los paseos en familia'],
    ['PUERTA', '___ de la Ciudad, castillo de la entrada a Loja'],
    ['ORQUIDEA', 'Flor que abunda en los bosques del sur'],
    ['CERRO', 'Elevación que rodea el valle'],
    ['CHURONA', 'Así le dicen con cariño a la Virgen del Cisne'],
    ['ROMERIA', 'Larga caminata de fe'],
    ['VALLE', 'Tierra baja entre montañas'],
    ['NEBLINA', 'Bruma de las mañanas en la sierra'],
    ['LAGUNA', 'Agua quieta en lo alto del páramo'],
    ['CATEDRAL', 'Iglesia mayor frente al parque central'],
    ['DOMINGO', 'Iglesia de Santo ___ en el centro de Loja'],
    ['LOURDES', 'Calle colonial de Loja'],
    ['CATAMAYO', 'Valle cálido donde aterrizan los aviones de Loja'],
    ['MANDANGO', 'Cerro de Vilcabamba con forma de rostro dormido'],
    ['CAJANUMA', 'Entrada al Podocarpus cerca de la ciudad'],
    ['GUAYACAN', 'Árbol que florece en amarillo en el sur'],
    ['PALTAS', 'Pueblo originario de la provincia de Loja'],
    ['CELICA', 'Cantón lojano de montaña'],
    ['MACARA', 'Cantón de la frontera con Perú'],
    ['ZAPOTILLO', 'Cantón del bosque seco'],
    ['YANGANA', 'Parroquia cercana a Vilcabamba'],
    ['PARAMO', 'Pajonal frío en lo alto'],
    ['BOSQUE', 'Muchos árboles juntos'],
    ['RIO', 'Agua que corre'],
    ['CASCADA', 'Agua que cae desde lo alto'],
    ['COLIBRI', 'Pajarito que puede volar hacia atrás'],
    ['OSO', 'El de anteojos vive en el Podocarpus'],
    ['TAPIR', 'Danta de montaña del Podocarpus'],
    ['MIRADOR', 'Lugar alto para ver la ciudad'],
    ['PARQUE', 'Lugar verde para pasear'],
    ['PLAZA', 'Espacio abierto frente a la iglesia'],
    ['CALLE', 'Por ella pasan los carros'],
    ['PUENTE', 'Cruza el río'],
    ['LEYENDA', 'Cuento antiguo que pasa de boca en boca'],
    ['DUENDE', 'Travieso de las leyendas que esconde cosas'],
    ['CAMINO', 'Por donde se llega a todas partes'],
    ['SIERRA', 'Región de montañas del Ecuador']
  ],
  // Nivel 3 · Heredero de Loja
  [
    ['MATILDE', 'Hidalgo, primera mujer en votar en América Latina'],
    ['FERIA', 'La de Loja la decretó Bolívar'],
    ['BOLIVAR', 'Decretó la feria de Loja en 1829'],
    ['SERENATA', 'Canto de noche bajo la ventana'],
    ['PASILLO', 'Música de guitarra y requinto'],
    ['GUITARRA', 'Instrumento de toda casa lojana'],
    ['REQUINTO', 'Guitarra pequeña de sonido agudo'],
    ['CARRION', 'Benjamín, fundó la Casa de la Cultura'],
    ['PALACIO', 'Pablo, cuentista lojano'],
    ['NOVIEMBRE', 'Mes de la independencia de Loja'],
    ['CENTINELA', '___ del Sur, apodo de Loja'],
    ['MERCADILLO', 'Alonso de, fundador de Loja'],
    ['VIOLIN', 'Instrumento de cuerdas y arco'],
    ['DOCTORES', 'Tierra de ___, por su universidad'],
    ['HIMNO', 'Canción solemne de Loja'],
    ['MUSICA', 'Loja es su capital en Ecuador'],
    ['CULTURA', 'Arte, música y letras de un pueblo'],
    ['LUZ', 'Loja la tuvo eléctrica en 1899'],
    ['FEDERAL', 'Loja ___, gobierno de 1859'],
    ['ARTES', 'Festival de ___ Vivas'],
    ['PIANO', 'Instrumento de teclas blancas y negras'],
    ['CANTO', 'Lo que hace el cantor'],
    ['CORO', 'Muchas voces cantando juntas'],
    ['BANDA', 'Músicos que alegran las fiestas del pueblo'],
    ['ORQUESTA', 'La Sinfónica de Loja es una'],
    ['POESIA', 'Versos que riman o emocionan'],
    ['POETA', 'Quien escribe versos'],
    ['NOVELA', 'Libro de una historia larga'],
    ['CUENTO', 'Historia corta para leer de un tirón'],
    ['TEATRO', 'Escenario de las Artes Vivas'],
    ['FESTIVAL', 'Gran fiesta de arte cada noviembre'],
    ['HIDALGO', 'Apellido de Matilde, la primera votante'],
    ['LIBERTAD', 'Lo que se gritó el 18 de noviembre'],
    ['ABUELO', 'Quien nos deja su herencia'],
    ['HERENCIA', 'Lo que pasa de padres a hijos (y nuestro nombre)'],
    ['RAICES', 'Lo que nos une a la tierra'],
    ['FAMILIA', 'Los de la mesa grande del domingo'],
    ['CASONA', 'Casa antigua con patio'],
    ['MEMORIA', 'Donde guardamos los recuerdos'],
    ['HISTORIA', 'Lo que pasó hace mucho y se cuenta'],
    ['TRADICION', 'Costumbre que se hereda'],
    ['ESCUELA', 'Donde aprendimos a leer'],
    ['MAESTRO', 'Quien enseña'],
    ['PINTOR', 'Artista del pincel'],
    ['ARTISTA', 'Quien crea arte'],
    ['VERSO', 'Línea de un poema'],
    ['ACORDE', 'Varias notas juntas en la guitarra'],
    ['CANCION', 'Letra con música']
  ]
];
function rnd_(semilla) { var h = 2166136261; for (var i = 0; i < semilla.length; i++) { h ^= semilla.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return function () { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x6D2B79F5) >>> 0; return (h >>> 0) / 4294967296; }; }
/* Dificultad que sube con cada sello (Fabricio 28-nov). dif = posición del sello en la libreta (0..29).
   Crucigrama: palabras más largas y, en los primeros 6 sellos, la primera letra ya viene puesta.
   Sopa de letras: tablero 6x6 -> 7x7 -> 8x8, 3 -> 4 palabras, después diagonales y al final palabras al revés.
   Palabra revuelta: de 5 letras al inicio hasta 8-10 al final. */
function nivelDif_(dif) { return Math.min(4, Math.floor(dif / 6)); } // 5 escalones a lo largo de los 30 sellos
/** arma un crucigrama de 3 palabras: una horizontal y dos verticales que la cruzan */
function armarCruci_(banco, semilla, dif) {
  dif = dif || 0;
  var e = nivelDif_(dif), hMin = [5, 5, 5, 6, 6][e], hMax = [6, 6, 7, 7, 8][e], vMax = [5, 5, 6, 7, 7][e];
  var R = rnd_(semilla), lista = banco.slice();
  for (var i = lista.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = lista[i]; lista[i] = lista[j]; lista[j] = t; }
  for (var intento = 0; intento < 2; intento++) {
    for (var a = 0; a < lista.length; a++) {
      var H = lista[a][0]; if (H.length < hMin || H.length > hMax) continue;
      for (var b = 0; b < lista.length; b++) { if (b === a) continue; var V1 = lista[b][0]; if (V1.length > vMax || V1.length < 3) continue;
        for (var c = 0; c < lista.length; c++) { if (c === a || c === b) continue; var V2 = lista[c][0]; if (V2.length > vMax || V2.length < 3) continue;
          for (var x1 = 0; x1 < H.length; x1++) { var i1 = V1.indexOf(H[x1]); if (i1 < 0) continue;
            for (var x2 = x1 + 2; x2 < H.length; x2++) { var i2 = V2.indexOf(H[x2]); if (i2 < 0) continue;
              var arriba = Math.max(i1, i2), alto = arriba + Math.max(V1.length - i1, V2.length - i2); if (alto > 8) continue;
              return { ancho: H.length, alto: alto, letra1: dif < 6, w: [
                { w: V1, c: lista[b][1], x: x1, y: arriba - i1, d: 'v' }, { w: V2, c: lista[c][1], x: x2, y: arriba - i2, d: 'v' },
                { w: H, c: lista[a][1], x: 0, y: arriba, d: 'h' }] };
            } } } } }
    hMin = 5; hMax = 8; vMax = 7; // si el banco no alcanza, se relaja
  }
  return null;
}
/* Juegos opcionales (Fabricio 28-nov): cada nivel alterna 3 juegos cortos con las palabras de su nivel:
   crucigrama, sopa de letras y palabra revuelta. Nunca se repite el mismo juego en dos sellos seguidos. */
var TIPOS_JUEGO = ['cruci', 'sopa', 'revuelta'];
function tipoJuego_(c, g) { var R = rnd_(String(c.id) + '|tipos|' + Math.floor(g / 30)), base = Math.floor(R() * 3); return TIPOS_JUEGO[(base + g) % 3]; }
// largo de la palabra revuelta por nivel y escalón (sin cruzarse dentro de un nivel, para que no se repitan)
var REV_LARGO = [{ 0: [6, 6], 1: [7, 8] }, { 1: [7, 7], 2: [8, 8], 3: [9, 10] }, { 3: [8, 8], 4: [9, 10] }]; // Fabricio 2-dic: más difícil desde el inicio
function armarRevuelta_(banco, semilla) {
  var R = rnd_(semilla), x = banco[Math.floor(R() * banco.length)], l = x[0].split(''), t;
  for (var k = 0; k < 20; k++) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)); t = l[i]; l[i] = l[j]; l[j] = t; } if (l.join('') !== x[0]) break; }
  return { tipo: 'revuelta', w: x[0], c: x[1], letras: l };
}
function armarSopa_(banco, semilla, dif) {
  dif = dif || 0;
  var R = rnd_(semilla), N = 6 + Math.floor(dif / 10), cuantas = dif % 10 < 5 ? 3 : 4;
  // Fabricio 2-dic: desde el nivel 1 hay palabras de lado, hacia abajo y en diagonal; cada nivel suma direcciones más difíciles
  var dirs = [[0, 1], [1, 0], [1, 1]];
  if (dif >= 10) dirs.push([0, -1], [-1, 1]); // nivel 2: al revés y diagonal hacia arriba
  if (dif >= 20) dirs.push([-1, 0], [1, -1], [-1, -1]); // nivel 3: las 8 direcciones
  var lista = banco.filter(function (x) { return x[0].length >= 4 && x[0].length <= N; }).slice();
  for (var i = lista.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = lista[i]; lista[i] = lista[j]; lista[j] = t; }
  for (var intento = 0; intento < 40; intento++) {
    var G = [], pos = [], usadas = [];
    for (var r = 0; r < N; r++) { var fila = []; for (var q0 = 0; q0 < N; q0++) fila.push(''); G.push(fila); }
    for (var w = 0; w < lista.length && usadas.length < cuantas; w++) {
      var P = lista[(w + intento) % lista.length][0]; if (usadas.indexOf(P) >= 0) continue;
      for (var t2 = 0; t2 < 40; t2++) {
        var d = t2 < 30 ? dirs[(usadas.length + intento + 2) % dirs.length] : dirs[Math.floor(R() * dirs.length)], r0 = Math.floor(R() * N), c0 = Math.floor(R() * N), r1 = r0 + d[0] * (P.length - 1), c1 = c0 + d[1] * (P.length - 1);
        if (r1 < 0 || r1 >= N || c1 < 0 || c1 >= N) continue;
        var cabe = true; for (var k = 0; k < P.length; k++) { var q = G[r0 + d[0] * k][c0 + d[1] * k]; if (q && q !== P[k]) { cabe = false; break; } }
        if (!cabe) continue;
        for (k = 0; k < P.length; k++) G[r0 + d[0] * k][c0 + d[1] * k] = P[k];
        usadas.push(P); pos.push([r0, c0, r1, c1]); break;
      }
    }
    if (usadas.length === cuantas) {
      var AB = 'ABCDEFGHIJLMNOPRSTUVZ';
      for (r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) if (!G[r][cc]) G[r][cc] = AB[Math.floor(R() * AB.length)];
      return { tipo: 'sopa', grid: G.map(function (f) { return f.join(''); }), palabras: usadas, pos: pos };
    }
  }
  return null;
}
/** juego del sello n.º g (0 = primer sello de su vida) de un cliente; distinto en cada sello y en cada vuelta, y más difícil sello a sello */
function juegoDe_(c, g) {
  var dif = g % 30, n = Math.floor(dif / 10), sem = String(c.id) + '|' + n + '|' + Math.floor(g / 30) + '|' + (g % 10), t = tipoJuego_(c, g), x = null;
  if (t === 'sopa') x = armarSopa_(PALABRAS[n], sem, dif);
  else if (t === 'revuelta') {
    // la palabra revuelta no se repite hasta agotar las palabras de su largo en el nivel
    var e = nivelDif_(dif), Lg = REV_LARGO[n][e];
    var ok = PALABRAS[n].filter(function (q) { return q[0].length >= Lg[0] && q[0].length <= Lg[1]; }), R0 = rnd_(String(c.id) + '|orden|' + n + '|' + e), ord = ok.map(function (q, i) { return i; });
    for (var i = ord.length - 1; i > 0; i--) { var j = Math.floor(R0() * (i + 1)), tt = ord[i]; ord[i] = ord[j]; ord[j] = tt; }
    var cuenta = 0; for (var h = 0; h < g; h++) if (Math.floor((h % 30) / 10) === n && nivelDif_(h % 30) === e && tipoJuego_(c, h) === 'revuelta') cuenta++;
    if (ok.length) x = armarRevuelta_([ok[ord[cuenta % ord.length]]], sem);
  }
  if (!x) { x = armarCruci_(PALABRAS[n], sem, dif); if (x) x.tipo = 'cruci'; }
  return x;
}
function cruciDe_(c, g) { return juegoDe_(c, g); }
function juegoPublico_(x) {
  if (x.tipo === 'sopa') return { tipo: 'sopa', grid: x.grid, palabras: x.palabras };
  if (x.tipo === 'revuelta') return { tipo: 'revuelta', letras: x.letras, c: x.c, n: x.w.length };
  return { tipo: 'cruci', ancho: x.ancho, alto: x.alto, w: x.w.map(function (q) { var o = { n: q.w.length, x: q.x, y: q.y, d: q.d, c: q.c }; if (x.letra1) o.l = q.w[0]; return o; }) };
}
function juegoCorrecto_(x, resp) {
  resp = String(resp || '').toUpperCase();
  if (x.tipo === 'revuelta') return resp.replace(/[^A-ZÑ]/g, '') === x.w;
  if (x.tipo === 'sopa') {
    var lin = resp.split(';'), hall = [];
    lin.forEach(function (s) { var p = s.split(',').map(Number); if (p.length !== 4 || p.some(isNaN)) return;
      var dr = Math.sign(p[2] - p[0]), dc = Math.sign(p[3] - p[1]), L = Math.max(Math.abs(p[2] - p[0]), Math.abs(p[3] - p[1])) + 1, w = '';
      if ((p[2] - p[0]) && (p[3] - p[1]) && Math.abs(p[2] - p[0]) !== Math.abs(p[3] - p[1])) return;
      for (var k = 0; k < L; k++) { var f = x.grid[p[0] + dr * k]; w += f ? (f[p[1] + dc * k] || '') : ''; }
      if (x.palabras.indexOf(w) >= 0 && hall.indexOf(w) < 0) hall.push(w); });
    return hall.length === x.palabras.length;
  }
  var r = resp.replace(/[^A-ZÑ|]/g, '').split('|'); return x.w.every(function (q, i) { return r[i] === q.w; });
}
function cruciPublico_(x) { return juegoPublico_(x); }
/** juegos de los sellos que se ven ahora (casillas 0..29, la vuelta más reciente de cada casilla) */
function crucisPublicos_(c, total) {
  var ck = 'jg2_' + c.id + '_' + total, cc = null;
  try { cc = CacheService.getScriptCache().get(ck); if (cc) return JSON.parse(cc); } catch (e) { }
  var o = crucisCalc_(c, total);
  try { CacheService.getScriptCache().put(ck, JSON.stringify(o), 21600); } catch (e) { }
  return o;
}
function crucisCalc_(c, total) {
  var o = {};
  for (var k = 0; k < 30 && k < total; k++) { var g = k + 30 * Math.floor((total - 1 - k) / 30), x = juegoDe_(c, g); if (x) { var p = juegoPublico_(x); p.g = g; o[k] = p; } }
  return o;
}
function insigniasDe_(c) { return leer_('Insignias').filas.filter(function (x) { return x.cliente_id === c.id; }); }
function darInsignia_(c, tipo, detalle, sello) {
  var t = leer_('Insignias');
  agregar_('Insignias', { id: idNuevo_('Insignias', 'I', 5), fecha: fmt_(new Date()), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: tipo, detalle: detalle, sello: sello === undefined ? '' : sello, premio: '', premio_por: '', premio_fecha: '', premio_nota: '' });
}
function reto_(d) {
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var g = Math.floor(num_(d.g)), A = aj_(), ahora = new Date(), L = estadoLibreta_(c, A, ahora);
    if (!(g >= 0) || g >= L.totalSellos) err_('Primero gana este sello con tu consumo.');
    var x = juegoDe_(c, g); if (!x) err_('Este sello no tiene juego.');
    if (insigniasDe_(c).some(function (i) { return i.tipo === 'Crucigrama' && String(i.sello) === String(g); })) return { ok: true, correcto: true, ya: true, libreta: L };
    if (!juegoCorrecto_(x, d.resp)) return { ok: true, correcto: false };
    var NOM = { cruci: 'el crucigrama', sopa: 'la sopa de letras', revuelta: 'la palabra revuelta' };
    var np = Math.max(0, Math.min(2, Math.max(Math.floor(num_(d.pistas)) || 0, pistasDe_(c, g).length))); // cuenta el servidor
    darInsignia_(c, 'Crucigrama', 'Resolvió ' + NOM[x.tipo] + ' del sello ' + (g + 1) + (np ? ' (con ' + np + (np === 1 ? ' pista)' : ' pistas)') : ' (sin pistas)'), g);
    var sorpresa = (!np && g >= 20) ? sorpresaAuto_(c, g, A, ahora) : false;
    return { ok: true, correcto: true, sorpresa: sorpresa, libreta: estadoLibreta_(c, A, ahora) };
  });
}
/** pistas: 2 por juego. Fabricio 1-dic: nunca resolver por él. crucigrama: el cliente elige 1 de 3 casillas y se le da esa letra; sopa: se marca la letra donde empieza; revuelta: igual que el crucigrama */
/** pistas que ya se dieron para el juego del sello g (las cuenta el servidor, máximo 2 distintas) */
function pistasDe_(c, g) { var l = []; insigniasDe_(c).forEach(function (x) { if (x.tipo === 'Pista' && String(x.sello) === String(g) && l.indexOf(String(x.detalle)) < 0) l.push(String(x.detalle)); }); return l; }
function pista_(d) { return conCandado_(function () { var r = pistaCalc_(d); if (r && r.ok && r._clave) { var c = clientePorToken_(d.t), ya = pistasDe_(c, r._g); if (ya.indexOf(r._clave) < 0) { if (ya.length >= 2) err_('Ya usaste tus 2 pistas en este juego.'); darInsignia_(c, 'Pista', r._clave, r._g); } delete r._clave; delete r._g; } return r; }); }
function pistaCalc_(d) {
  var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
  var g = Math.floor(num_(d.g)), A = aj_(), L = estadoLibreta_(c, A, new Date());
  if (!(g >= 0) || g >= L.totalSellos) err_('Primero gana este sello con tu consumo.');
  var x = juegoDe_(c, g); if (!x) err_('Este sello no tiene juego.');
  var i = Math.floor(num_(d.i));
  // máximo 2 pistas por juego: el cliente siempre resuelve una parte
  // sopa: solo marca la letra donde empieza la palabra
  if (x.tipo === 'sopa') { if (!(i >= 0 && i < x.palabras.length)) err_('Pista no válida.'); return { ok: true, tipo: 'sopa', palabra: x.palabras[i], inicio: [x.pos[i][0], x.pos[i][1]], _g: g, _clave: 's' + i }; }
  // revuelta: el cliente elige 1 de 3 casillas y se le da solo esa letra
  if (x.tipo === 'revuelta') { var jr = Math.floor(num_(d.j)); if (!(jr >= 0 && jr < x.w.length)) err_('Pista no válida.'); return { ok: true, tipo: 'revuelta', j: jr, letra: x.w.charAt(jr), _g: g, _clave: 'r' + jr }; }
  // crucigrama: una sola letra (j = casilla dentro de la palabra i)
  var j = Math.floor(num_(d.j));
  if (!(i >= 0 && i < x.w.length) || !(j >= 0 && j < x.w[i].w.length)) err_('Pista no válida.');
  return { ok: true, tipo: 'cruci', i: i, j: j, letra: x.w[i].w.charAt(j), _g: g, _clave: 'c' + i + '.' + j };
}
function adminInsignias_(d) {
  // solo quienes resolvieron SIN pistas en el nivel 3 (sellos 21 a 30), durante el último mes
  var desde = sumarDias_(new Date(), -30).getTime();
  var f = leer_('Insignias').filas.filter(function (x) { return x.tipo === 'Crucigrama' && /sin pistas/.test(String(x.detalle)) && num_(x.sello) >= 20 && parse_(x.fecha).getTime() >= desde; }).reverse();
  if (d.filtro === 'SIN_PREMIO') f = f.filter(function (x) { return !x.premio; });
  return { ok: true, insignias: f.slice(0, 200).map(function (x) { return { id: x.id, fecha: fechaCorta_(parse_(x.fecha)), cliente: x.cliente, cel: x.celular, tipo: x.tipo, detalle: x.detalle, premio: x.premio, por: x.premio_por, nota: x.premio_nota }; }) };
}
function adminInsigniaPremio_(d) {
  return conCandado_(function () {
    var t = leer_('Insignias'), x = null; t.filas.forEach(function (i) { if (i.id === d.id) x = i; }); if (!x) err_('Insignia no encontrada.');
    if (x.premio) err_('A esta insignia ya se le dio premio.');
    var sello = true, nota = ''; // el premio sorpresa siempre es 1 sello
    var c = clientePorId_(x.cliente_id); if (!c) err_('Cliente no encontrado.');
    var A = aj_(), ahora = new Date();
    if (sello) {
      aplicarVencimiento_(c, A, ahora);
      var antes = num_(c.sellos), nuevo = Math.min(maxSellos_(A), antes + 1);
      if (nuevo === antes) err_('Su libreta ya está llena: dale un regalo en el local.');
      c.sellos = nuevo; reiniciarReloj_(c, A, ahora);
      agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: 'Sorpresa', cantidad: 1, factura: '', monto: '', trabajador: d._admin || 'Administrador', sellos_despues: nuevo, estado: 'OK', nota: 'Sello sorpresa' + (nota ? ': ' + nota : '') });
      revisarNivel_(c, A); guardar_('Clientes', c);
      nota = 'Sello sorpresa' + (nota ? ' · ' + nota : '');
      avisoCliente_(c, 'sorpresa', '🎁 ¡Sello sorpresa de La Herencia!', 'Por resolver los juegos de tu libreta te regalamos 1 sello. ¡Ya tienes ' + nuevo + ' sellos!');
    } else {
      avisoCliente_(c, 'sorpresa', '🎁 ¡Tienes un regalo sorpresa!', 'Por resolver los juegos de tu libreta, La Herencia te regala: ' + nota + '. Pídelo en tu próxima visita.');
    }
    x.premio = 'SI'; x.premio_por = d._admin || 'Administrador'; x.premio_fecha = fmt_(ahora); x.premio_nota = nota; guardar_('Insignias', x);
    bitacora_(x.premio_por, 'Premio por insignia', x.cliente + ' · ' + x.tipo + ' · ' + nota);
    return { ok: true, mensaje: 'Listo: ' + primerNombre_(x.cliente) + ' recibió su sorpresa y verá el aviso en su libreta.' };
  });
}

/** lo que necesita una acción del administrador hoy (para "Lo de hoy" en el panel) */
/** premios por cobrar (códigos activos y vigentes) y cobrados (últimos 60), para la lista 🎟️ Premios del administrador */
function premiosAdmin_(ahora) {
  var co = leer_('Codigos').filas, t = (ahora || new Date()).getTime(), por = [], cob = [];
  co.forEach(function (k) {
    var v = parse_(k.vence), tipo = k.nivel === 'R' ? 'Gift card de regalo' : 'Premio nivel ' + k.nivel;
    if ((k.estado === 'ACTIVO' || k.estado === 'BLOQUEADO') && v && v.getTime() >= t) por.push({ cliente: k.cliente, celular: k.celular, valor: num_(k.valor), tipo: tipo, vence: fechaCorta_(v), dias: diasCal_(ahora || new Date(), v), bloqueado: k.estado === 'BLOQUEADO', orden: v.getTime() });
    else if (k.estado === 'CANJEADO') { var f = parse_(k.canjeado); cob.push({ cliente: k.cliente, celular: k.celular, valor: num_(k.valor), tipo: tipo, fecha: f ? fechaCorta_(f) + ' · ' + fmt_(f, 'HH:mm') : '', factura: k.factura || '', por: k.trabajador || '', orden: f ? f.getTime() : 0 }); }
  });
  por.sort(function (a, b) { return a.orden - b.orden; }); cob.sort(function (a, b) { return b.orden - a.orden; });
  return { porCobrar: por, cobrados: cob.slice(0, 60) };
}
function pendientesAdmin_() {
  var fo = leer_('Fotos').filas, rg = leer_('Regalos').filas;
  return {
    fotos: fo.filter(function (f) { return f.estado === 'PENDIENTE'; }).length,
    borrar: fo.filter(function (f) { return f.pide_eliminar && f.estado !== 'ELIMINADA' && f.estado !== 'RETIRADA'; }).length,
    transfer: rg.filter(function (g) { return g.estado === 'REVISION'; }).length,
    efectivo: rg.filter(function (g) { return g.estado === 'ESPERA_PAGO'; }).length,
    reclamos: leer_('Reclamos').filas.filter(function (x) { return x.estado === 'PENDIENTE'; }).length
  };
}
/* ====================== "¿TE FALTA UN SELLO?" (Fabricio 3-dic, por las quejas típicas de apps de fidelización) ====================== */
function selloFaltante_(d) {
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var fac = normFac_(d.factura); if (!fac) err_('Escribe el número de tu factura.');
    var monto = num_(d.monto); if (!(monto > 0)) err_('Escribe el valor de tu factura.');
    var A = aj_(); if (monto < num_(A.minimo_factura)) err_('Las facturas de menos de ' + dinero_(A.minimo_factura) + ' no suman sello.');
    // Fabricio 3-dic: solo se reclama hasta 7 días después de la factura
    var hoyR = parse_(fmt_(new Date(), 'yyyy-MM-dd')), ff = /^\d{4}-\d{2}-\d{2}$/.test(String(d.fechaFac || '')) ? parse_(String(d.fechaFac)) : null;
    if (!ff) err_('Elige la fecha de tu factura.');
    if (ff.getTime() > hoyR.getTime()) err_('La fecha de la factura no puede ser futura.');
    if (ff.getTime() < sumarDias_(hoyR, -7).getTime()) err_('Solo puedes reclamar sellos de facturas de los últimos 7 días.');
    var t = leer_('Reclamos'), mios = t.filas.filter(function (x) { return x.cliente_id === c.id && x.estado === 'PENDIENTE'; });
    if (mios.length >= 3) err_('Ya tienes 3 reclamos en revisión. Te avisamos apenas los revisemos.');
    if (t.filas.some(function (x) { return String(x.factura) === fac && x.estado !== 'RECHAZADO'; })) err_('Esa factura ya está en revisión.');
    if (leer_('Sellos').filas.some(function (x) { return String(x.factura) === fac && x.estado !== 'ANULADO' && num_(x.cantidad) > 0; })) err_('Esa factura ya sumó su sello.');
    var nota = String(d.nota || '').replace(/\s+/g, ' ').trim().slice(0, 140); if (textoSospechoso_(nota)) nota = '';
    nota = 'Factura del ' + fechaCorta_(ff) + (nota ? ' · ' + nota : '');
    agregar_('Reclamos', { id: idNuevo_('Reclamos', 'Q', 5), fecha: fmt_(new Date()), cliente_id: c.id, celular: c.celular, cliente: c.nombres, factura: fac, monto: monto, nota: nota, estado: 'PENDIENTE', resuelto: '', resuelto_por: '', fecha_fac: hoyStr_(ff) });
    var ti = '🧾 ' + primerNombre_(c.nombres) + ' dice que le falta un sello', cu = 'Factura ' + fac + ' · ' + dinero_(monto) + '. Revísalo en "Lo de hoy" para sumarlo con un toque.';
    avisoEquipo_('ADMIN', 'reclamo', ti, cu); try { pushAdminEnviar_(ti, cu); } catch (e) { }
    return { ok: true, mensaje: 'Recibimos tu reclamo. Lo revisamos y te avisamos aquí apenas sumemos tu sello.' };
  });
}
/** clientes que cumplen años hoy y aún no reciben su postre (para el personal y el administrador) */
function cumplesHoy_() { var A = aj_(), ah = new Date(); return leer_('Clientes').filas.filter(function (c) { if (c.estado === 'INACTIVO') return false; var cu = cumpleInfo_(c, A, ah); return cu && cu.hoy && !cu.entregado; }).map(function (c) { return { nombre: c.nombres, celular: c.celular }; }); }
function reclamosAdmin_() { return leer_('Reclamos').filas.filter(function (x) { return x.estado === 'PENDIENTE'; }).map(function (x) { var f = parse_(x.fecha); return { id: x.id, cliente: x.cliente, celular: x.celular, factura: x.factura, monto: num_(x.monto), nota: x.nota, fecha: f ? fechaCorta_(f) + ' · ' + fmt_(f, 'HH:mm') : '' }; }); }
function adminReclamo_(d) {
  var q = null; leer_('Reclamos').filas.forEach(function (x) { if (x.id === d.id) q = x; });
  if (!q || q.estado !== 'PENDIENTE') err_('Ese reclamo ya fue revisado.');
  var c = clientePorId_(q.cliente_id), r = null;
  if (d.op === 'aprobar') {
    r = facturaRecibir_({ celular: q.celular, factura: q.factura, monto: q.monto, fechaVisita: String(q.fecha_fac || '').slice(0, 10) }, 'Reclamo aprobado');
    if (!r.sumado) err_(r.mensaje || 'No se pudo sumar el sello.');
  } else if (d.op !== 'rechazar') err_('Operación no válida.');
  return conCandado_(function () {
    _tab = {}; var x = null; leer_('Reclamos').filas.forEach(function (y) { if (y.id === d.id) x = y; });
    x.estado = d.op === 'aprobar' ? 'APROBADO' : 'RECHAZADO'; x.resuelto = fmt_(new Date()); x.resuelto_por = d._admin || 'Administrador'; guardar_('Reclamos', x);
    if (d.op === 'rechazar' && c) avisoCliente_(c, 'reclamo', 'No pudimos sumar tu sello', 'Revisamos la factura ' + x.factura + ' y no pudimos sumar el sello' + (d.motivo ? ': ' + String(d.motivo).slice(0, 120) : '.') + ' Si crees que es un error, escríbenos por WhatsApp.');
    bitacora_('Administrador', 'Reclamo ' + x.estado.toLowerCase(), x.cliente + ' factura ' + x.factura);
    return { ok: true, mensaje: d.op === 'aprobar' ? 'Sello sumado a ' + primerNombre_(x.cliente) + '.' : 'Reclamo rechazado. El cliente recibe el aviso.' };
  });
}
/** historial completo de movimientos del cliente (Fabricio 3-dic: transparencia, nadie siente que le quitaron sellos) */
function historial_(d) {
  var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
  var mov = leer_('Sellos').filas.filter(function (x) { return x.cliente_id === c.id && x.estado !== 'ANULADO' && num_(x.cantidad) !== 0; }).reverse().map(function (x) { return { fecha: fechaCorta_(parse_(x.fecha)), tipo: x.tipo, cantidad: num_(x.cantidad), despues: num_(x.sellos_despues), amigo: x.tipo === 'Compadre' ? primerNombre_((String(x.nota || '').match(/^Amigo (.+?) \(/) || [])[1] || '') : x.tipo === 'Sello Regalo' ? primerNombre_((String(x.nota || '').match(/usada por (.+)$/) || [])[1] || '') : '' }; });
  var rec = leer_('Reclamos').filas.filter(function (x) { return x.cliente_id === c.id; }).reverse().map(function (x) { return { fecha: fechaCorta_(parse_(x.fecha)), factura: x.factura, estado: x.estado }; });
  return { ok: true, movimientos: mov, reclamos: rec };
}
/** aviso a TODOS los clientes en la campana (sin correo), en un solo bloque */
function avisoTodos_(tipo, titulo, cuerpo) {
  var cl = leer_('Clientes').filas.filter(function (c) { return c.estado !== 'INACTIVO'; }); if (!cl.length) return 0;
  var t = leer_('Avisos'), f = fmt_(new Date());
  var filas = cl.map(function (c) { var o = { fecha: f, cliente_id: c.id, tipo: tipo, titulo: String(titulo).slice(0, 90), cuerpo: String(cuerpo).slice(0, 240), leido: '' }; return t.cab.map(function (k) { return celda_(o[k]); }); });
  t.sh.getRange(t.sh.getLastRow() + 1, 1, filas.length, t.cab.length).setValues(filas); _tab = {};
  return filas.length;
}
/* ====================== SELLO SORPRESA AUTOMÁTICO (nivel 3, sin pistas) ====================== */
/** cupo de sellos sorpresa del mes: en modo automático sale de la ganancia de los últimos 30 días (Fabricio 2-dic: nunca dar pérdida) */
function cupoSorpresas_(A, ahora) {
  // se calcula como mucho cada 10 minutos (recorre todas las ventas de 30 días y se pedía en cada apertura de libreta)
  var ck = 'cupoS_' + Math.floor((ahora || new Date()).getTime() / 600000) + '_' + [A.margen_por_10, A.valor_n2, A.valor_n3, A.sellos_n2, A.sellos_n3, A.sorpresa_pct, A.sorpresa_modo, A.sorpresa_cupo_mes, A.minimo_factura, A.costo_pct].join('|');
  try { var cv = CacheService.getScriptCache().get(ck); if (cv) return JSON.parse(cv); } catch (e) { }
  var res = cupoSorpresasCalc_(A, ahora);
  try { CacheService.getScriptCache().put(ck, JSON.stringify(res), 600); } catch (e) { }
  return res;
}
function cupoSorpresasCalc_(A, ahora) {
  ahora = ahora || new Date();
  var desde = sumarDias_(ahora, -30).getTime(), ventas = 0, visitas = 0;
  leer_('Sellos').filas.forEach(function (x) { if (x.estado === 'ANULADO' || (x.tipo !== 'Visita' && x.tipo !== 'Primera visita (doble)')) return; var f = parse_(x.fecha); if (!f || f.getTime() < desde) return; visitas++; ventas += num_(x.monto) || num_(A.minimo_factura); });
  var ganancia = ventas / 10 * num_(A.margen_por_10);
  // costo real de 1 sello en el tramo del nivel 3 (del premio 2 al premio 3), con el % de costo del premio
  var cs = Math.max(0.01, (num_(A.valor_n3) - num_(A.valor_n2)) / Math.max(1, num_(A.sellos_n3) - num_(A.sellos_n2)) * costoPct_(A) / 100);
  var sugerido = Math.max(0, Math.floor(ganancia * num_(A.sorpresa_pct) / 100 / cs));
  var auto = String(A.sorpresa_modo || 'auto') !== 'manual';
  return { auto: auto, cupo: auto ? sugerido : num_(A.sorpresa_cupo_mes), sugerido: sugerido, ventas: Math.round(ventas * 100) / 100, visitas: visitas, ganancia: Math.round(ganancia * 100) / 100, costoSello: Math.round(cs * 100) / 100 };
}
/** costo real de un premio como % de su valor: sale de la ganancia por cada $10 (Fabricio 3-dic: un solo dato, nunca descuadrado) */
function costoPct_(A) { var m = num_(A.margen_por_10); return m > 0 && m < 10 ? (10 - m) * 10 : num_(A.costo_pct); }
/** escalones de sellos por factura (Fabricio 3-dic): $10 = 1, $25 = 2, $45 = 3, $70 = 4, $100 o más = 5 */
function escalones_(A) { var e = String(A.escalones || '25,45,70,100').split(',').map(num_).filter(function (x) { return x > num_(A.minimo_factura); }); return [num_(A.minimo_factura)].concat(e); }
function sellosPorMonto_(monto, A) { var n = 0; escalones_(A).forEach(function (t) { if (num_(monto) >= t) n++; }); return n; }
/** control de sellos para el administrador (Fabricio 3-dic): cuánto se vendió, cuánto ganas y cuánto te costaron los sellos */
function controlSellos_(A, ahora) {
  ahora = ahora || new Date();
  var m = num_(A.margen_por_10), cp = costoPct_(A) / 100, cs = num_(A.valor_n3) / Math.max(1, num_(A.sellos_n3)) * cp; // costo promedio de 1 sello
  var hoy = fmt_(ahora, 'yyyy-MM-dd'), sem = sumarDias_(parse_(hoy), -6).getTime(), mes = fmt_(ahora, 'yyyy-MM');
  var vacio = function () { return { facturas: 0, ventas: 0, ganancia: 0, sellos: 0, costo: 0, pct: 0, origen: { compras: 0, primera: 0, compadre: 0, racha: 0, sorpresa: 0, foto: 0, regalo: 0, etiqueta: 0, otros: 0 } }; };
  var P = { hoy: vacio(), semana: vacio(), mes: vacio() }, ult = [];
  leer_('Sellos').filas.forEach(function (x) {
    if (x.estado === 'ANULADO' || !(num_(x.cantidad) > 0)) return;
    var f = parse_(x.fecha); if (!f) return;
    var d = String(x.fecha).slice(0, 10), en = { hoy: d === hoy, semana: f.getTime() >= sem, mes: String(x.fecha).slice(0, 7) === mes };
    var n = num_(x.cantidad), compra = x.tipo === 'Visita' || x.tipo === 'Primera visita (doble)';
    Object.keys(P).forEach(function (k) {
      if (!en[k]) return; var o = P[k];
      o.sellos += n;
      if (compra) { o.facturas++; o.ventas += num_(x.monto); var extra = x.tipo === 'Primera visita (doble)' ? Math.min(1, n) : 0; o.origen.compras += n - extra; o.origen.primera += extra; }
      else if (x.tipo === 'Compadre') o.origen.compadre += n; else if (x.tipo === 'Racha') o.origen.racha += n; else if (x.tipo === 'Etiqueta') o.origen.etiqueta += n; else if (x.tipo === 'Sorpresa') o.origen.sorpresa += n; else if (x.tipo === 'Foto del mes') o.origen.foto += n;
      else if (x.tipo === 'Sello Regalo' || x.tipo === 'Activación con gift card') o.origen.regalo += n; else o.origen.otros += n;
    });
    if (compra && f.getTime() >= sem) ult.push({ f: f.getTime(), fecha: fechaCorta_(f) + ' · ' + fmt_(f, 'HH:mm'), cliente: primerNombre_(x.cliente), monto: num_(x.monto), sellos: n, costo: Math.round(n * cs * 100) / 100, pct: num_(x.monto) ? Math.round(n * cs / (num_(x.monto) / 10 * m) * 100) : 0 });
  });
  Object.keys(P).forEach(function (k) { var o = P[k]; o.ventas = Math.round(o.ventas * 100) / 100; o.ganancia = Math.round(o.ventas / 10 * m * 100) / 100; o.costo = Math.round(o.sellos * cs * 100) / 100; o.pct = o.ganancia ? Math.round(o.costo / o.ganancia * 100) : 0; });
  ult.sort(function (a, b) { return b.f - a.f; });
  return { periodos: P, ultimas: ult.slice(0, 20), costoSello: Math.round(cs * 100) / 100, margen: m, tope: num_(A.tope_sellos_pct) || 15 };
}
function sorpresasMes_(ahora) { var mes = fmt_(ahora, 'yyyy-MM'); return leer_('Sellos').filas.filter(function (x) { return x.tipo === 'Sorpresa' && String(x.fecha).slice(0, 7) === mes && x.estado !== 'ANULADO'; }).length; }
/** inicio del ciclo actual de la libreta: el último canje de nivel (o el registro) */
function inicioCiclo_(c) { var ini = String(c.registrado || ''); leer_('Codigos').filas.forEach(function (k) { if (k.cliente_id === c.id && String(k.creado) > ini) ini = String(k.creado); }); return ini; }
function sorpresaAuto_(c, g, A, ahora) {
  try {
    if (sorpresasMes_(ahora) >= cupoSorpresas_(A, ahora).cupo) return false;
    // máximo 1 sello sorpresa por persona en el mes; el mes siguiente vuelve a participar solo
    var mesS = fmt_(ahora, 'yyyy-MM');
    if (leer_('Sellos').filas.some(function (x) { return x.cliente_id === c.id && x.tipo === 'Sorpresa' && String(x.fecha).slice(0, 7) === mesS && x.estado !== 'ANULADO'; })) return false;
    if (bytesAzar_(1)[0] >= Math.round(num_(A.sorpresa_prob) * 2.56)) return false;
    aplicarVencimiento_(c, A, ahora);
    var antes = num_(c.sellos), nuevo = Math.min(maxSellos_(A), antes + 1); if (nuevo === antes) return false;
    c.sellos = nuevo; reiniciarReloj_(c, A, ahora);
    agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: 'Sorpresa', cantidad: 1, factura: '', monto: '', trabajador: 'Sorpresa automática', sellos_despues: nuevo, estado: 'OK', nota: 'Juego del sello ' + (g + 1) + ' sin pistas' });
    revisarNivel_(c, A); guardar_('Clientes', c);
    leer_('Insignias').filas.forEach(function (i) { if (i.cliente_id === c.id && i.tipo === 'Crucigrama' && String(i.sello) === String(g) && !i.premio) { i.premio = 'SI'; i.premio_por = 'Automático'; i.premio_fecha = fmt_(ahora); i.premio_nota = 'Sello sorpresa'; guardar_('Insignias', i); } });
    avisoCliente_(c, 'sorpresa', '🎁 ¡Sello sorpresa de La Herencia!', '¡Resolviste el juego sin pistas y ganaste 1 sello sorpresa! Ya tienes ' + nuevo + ' sellos.');
    bitacora_(c.nombres, 'Sello sorpresa automático', 'Juego del sello ' + (g + 1));
    return true;
  } catch (e) { console.error(e); return false; }
}

/* ====================== BANDEJA DE AVISOS DEL CLIENTE ====================== */
/** guarda el aviso en la bandeja del cliente (campana de su libreta) y le llega al celular si activó los avisos */
function avisoCliente_(c, tipo, titulo, cuerpo, sinPush) {
  try { agregar_('Avisos', { fecha: fmt_(new Date()), cliente_id: c.id, tipo: tipo || '', titulo: String(titulo).slice(0, 90), cuerpo: String(cuerpo || '').slice(0, 240), leido: '' }); } catch (e) { console.error(e); }
  if (c.push) pushCliente_(c, titulo, cuerpo);
}
/** campana del administrador ('ADMIN') y del personal ('PERSONAL'): se guardan en la misma hoja Avisos */
function avisoEquipo_(dest, tipo, titulo, cuerpo) {
  try { agregar_('Avisos', { fecha: fmt_(new Date()), cliente_id: dest, tipo: tipo || '', titulo: String(titulo).slice(0, 90), cuerpo: String(cuerpo || '').slice(0, 240), leido: '' }); } catch (e) { console.error(e); }
}
function avisosEquipo_(dest) {
  return leer_('Avisos').filas.filter(function (a) { return a.cliente_id === dest; }).slice(-60).reverse().map(function (a) { var f = parse_(a.fecha); return { f: f ? f.getTime() : 0, fecha: f ? fechaCorta_(f) + ' · ' + fmt_(f, 'HH:mm') : '', titulo: a.titulo, cuerpo: a.cuerpo }; });
}
/** recordatorios vivos (no se guardan) + los últimos avisos */
function avisosDe_(c, A, ahora, codigos) {
  var rec = [], s = num_(c.sellos), v = parse_(c.vence);
  var dsem = Number(fmt_(ahora, 'u'));
  if (dsem >= 5 && dsem <= 6) { try { var rr = rachaCalc_(c, A, ahora); if (rr.estado === 'activa' || rr.estado === 'pausa') rec.push({ tipo: 'racha', titulo: '🔥 Tu racha te espera', cuerpo: (dsem === 6 ? 'Hoy es el último día de la semana' : 'Aún tienes el sábado') + ' para venir y seguir con tu racha: vas ' + rr.llenas + ' de ' + rr.N + ' semanas.' }); } catch (e) { } }
  (codigos || []).forEach(function (k) { if (k.bloqueado) return; var dk = diasCal_(ahora, new Date(k.vence)); if (dk <= 5) rec.push({ tipo: 'premio', titulo: '🎁 Tu premio de ' + dinero_(k.valor) + ' vence ' + (dk <= 0 ? 'hoy' : 'en ' + dk + (dk === 1 ? ' día' : ' días')), cuerpo: 'Úsalo antes del ' + k.venceTxt + ' mostrando tu código en caja.' }); });
  if (nivelGanado_(c, A) && !(codigos || []).length) rec.push({ tipo: 'premio', titulo: '🎉 Tienes un premio listo para usar', cuerpo: 'Entra a tu libreta y toca "Usar" cuando quieras canjearlo.' });
  var l = leer_('Avisos').filas.filter(function (a) { return a.cliente_id === c.id; }).slice(-50).reverse().map(function (a) { return { fecha: fechaCorta_(parse_(a.fecha)), tipo: a.tipo, titulo: a.titulo, cuerpo: a.cuerpo, leido: a.leido === 'SI' }; });
  return { recordatorios: rec, lista: l, noLeidos: l.filter(function (a) { return !a.leido; }).length };
}
function avisosLeidos_(d) {
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c) err_('Enlace no válido.');
    var t = leer_('Avisos'), col = t.cab.indexOf('leido') + 1, pend = t.filas.filter(function (a) { return a.cliente_id === c.id && a.leido !== 'SI'; });
    if (!pend.length) return { ok: true };
    var r0 = pend[0]._fila, r1 = pend[pend.length - 1]._fila;
    if (r1 - r0 < 400) { // un solo bloque: se reescribe solo la columna "leido" de ese tramo
      var vals = t.sh.getRange(r0, col, r1 - r0 + 1, 1).getValues();
      pend.forEach(function (a) { vals[a._fila - r0][0] = 'SI'; a.leido = 'SI'; });
      t.sh.getRange(r0, col, r1 - r0 + 1, 1).setValues(vals);
    } else pend.forEach(function (a) { a.leido = 'SI'; guardar_('Avisos', a); });
    return { ok: true };
  });
}

/* ====================== MI LIBRETA (cliente) ====================== */
function estadoLibreta_(c, A, ahora) {
  var s = num_(c.sellos), p = piso_(s, A), g = nivelGanado_(c, A), v = parse_(c.vence);
  var codigos = codigosDe_(c).filter(function (k) { return k.estado === 'ACTIVO' || k.estado === 'BLOQUEADO'; }).map(function (k) {
    return { codigo: k.codigo, valor: num_(k.valor), nivel: num_(k.nivel), regalo: k.nivel === 'R' ? (k.trabajador || true) : false, vence: parse_(k.vence).getTime(), venceTxt: fechaLarga_(parse_(k.vence)), bloqueado: k.estado === 'BLOQUEADO' };
  });
  var hist = leer_('Sellos').filas.filter(function (x) { return x.cliente_id === c.id && x.estado !== 'ANULADO' && num_(x.cantidad) !== 0; }).slice(-6).reverse().map(function (x) {
    return { fecha: fechaCorta_(parse_(x.fecha)), tipo: x.tipo, cantidad: num_(x.cantidad), amigo: x.tipo === 'Compadre' ? primerNombre_((String(x.nota || '').match(/^Amigo (.+?) \(/) || [])[1] || '') : x.tipo === 'Sello Regalo' ? primerNombre_((String(x.nota || '').match(/usada por (.+)$/) || [])[1] || '') : '' };
  });
  var cu = cumpleInfo_(c, A, ahora), col = [], cupoMes = cupoSorpresas_(A, ahora).cupo;
  leer_('Sellos').filas.forEach(function (x) {
    if (x.cliente_id !== c.id || x.estado === 'ANULADO' || num_(x.cantidad) <= 0) return;
    if (x.tipo !== 'Visita' && x.tipo !== 'Primera visita (doble)' && x.tipo !== 'Compadre' && x.tipo !== 'Foto del mes' && x.tipo !== 'Sorpresa' && x.tipo !== 'Sello Regalo' && x.tipo !== 'Activación con gift card' && x.tipo !== 'Racha' && x.tipo !== 'Etiqueta') return;
    for (var i = 0; i < num_(x.cantidad); i++) col.push([fechaCorta_(parse_(x.fecha)), x.tipo === 'Visita' || x.tipo === 'Primera visita (doble)' ? 0 : 1]);
  });
  return {
    crucis: crucisPublicos_(c, col.length), jugados: insigniasDe_(c).filter(function (x) { return x.tipo === 'Crucigrama'; }).map(function (x) { return Number(x.sello); }),
    coleccion: col.slice(0, 30), totalSellos: col.length, fotos: fotosInfo_(c, A, ahora), premioFoto: A.premio_foto,
    nombre: primerNombre_(c.nombres), sorpCupo: cupoMes, sorpQuedan: Math.max(0, cupoMes - sorpresasMes_(ahora)), sellos: s, piso: p, tope: A.sellos_n3, minimo: A.minimo_factura, escalones: escalones_(A), diasReloj: A.dias_reloj, diasCodigo: A.dias_codigo,
    niveles: niveles_(A).map(function (l) { return { n: l.n, s: l.s, v: l.v, alcanzado: s >= l.s, bloqueado: false }; }),
    ganado: g, valorGanado: g ? niveles_(A)[g - 1].v : 0,
    vence: null, venceTxt: '', racha: rachaPublica_(c, A, ahora), etiquetas: etiquetasCliente_(c, A, ahora),
    asegurado: false, referidos: num_(c.referidos_ciclo), referidosTotal: num_(c.referidos_total),
    codigos: codigos, historial: hist, invitar: urlSub_('cliente') + '?inv=' + c.id,
    cumple: cu && !cu.entregado ? { hasta: fechaCorta_(cu.hasta) } : null, ahora: ahora.getTime(),
    avisos: avisosDe_(c, A, ahora, codigos), regalos: misRegalos_(c), regaloMin: num_(A.regalo_min) || 10, regaloDias: num_(A.regalo_dias) || 90, transferencia: String(A.datos_transferencia || '')
  };
}
/** abrir la libreta es solo LEER: no hace fila con los demás (antes cada celular abierto esperaba turno cada 15 s
 *  y el personal esperaba detrás). Solo si hay un código que venció se entra a la fila para marcarlo. */
function libretaPorToken_(t) {
  var c = clientePorToken_(t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido. Pide tu enlace con "Recuperar mi libreta".');
  var A = aj_(), ahora = new Date();
  var hayVencidos = codigosDe_(c).some(function (k) { return (k.estado === 'ACTIVO' || k.estado === 'BLOQUEADO') && parse_(k.vence) && ahora.getTime() > parse_(k.vence).getTime(); });
  if (hayVencidos || c.vence) return conCandado_(function () {
    _tab = {}; var c2 = clientePorToken_(t); if (!c2 || c2.estado === 'INACTIVO') err_('Enlace no válido.');
    if (aplicarVencimiento_(c2, A, ahora) || c2.vence === '') guardar_('Clientes', c2);
    vencerCodigos_(c2, ahora);
    return { ok: true, libreta: estadoLibreta_(c2, A, ahora) };
  });
  return { ok: true, libreta: estadoLibreta_(c, A, ahora) };
}
/** el cliente elige quedarse con su nivel: sellos a cero y nace el código */
function usarNivel_(t) {
  return conCandado_(function () {
    var c = clientePorToken_(t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var A = aj_(), ahora = new Date();
    aplicarVencimiento_(c, A, ahora);
    var g = nivelGanado_(c, A); if (!g) { guardar_('Clientes', c); err_('Todavía no tienes un nivel completo para usar.'); }
    var lv = niveles_(A)[g - 1], antes = num_(c.sellos);
    var usados = {}; leer_('Codigos').filas.forEach(function (k) { usados[k.codigo] = 1; });
    var cod; do { cod = codigoAzar_(); } while (usados[cod]);
    var vence = sumarDias_(ahora, A.dias_codigo);
    agregar_('Codigos', { codigo: cod, cliente_id: c.id, celular: c.celular, cliente: c.nombres, nivel: g, valor: lv.v, creado: fmt_(ahora), vence: fmt_(vence), estado: 'ACTIVO', intentos: 0, aviso5: '', aviso1: '', canjeado: '', factura: '', trabajador: '' });
    // los sellos que sobran pasan a la libreta nueva (ej. 11 sellos y usa el premio de 10: le queda 1)
    var sobra = Math.max(0, antes - lv.s);
    agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: 'Usó nivel ' + g + ' (gift card ' + dinero_(lv.v) + ')', cantidad: -(antes - sobra), factura: '', monto: '', trabajador: 'Cliente', sellos_despues: sobra, estado: 'OK', nota: 'Código ' + cod + (sobra ? ' · le quedan ' + sobra + ' sellos' : '') });
    c.sellos = sobra; c.nivel_alertado = 0; c.vence = ''; c.aviso5 = ''; c.aviso1 = '';
    if (g === 3) c.referidos_ciclo = Math.max(0, num_(c.referidos_ciclo) - 1);
    guardar_('Clientes', c);
    correoCodigo_(c, cod, lv.v, vence);
    var tp = '🎟️ ' + primerNombre_(c.nombres) + ' pidió su premio de ' + dinero_(lv.v), cp = 'Celular ' + c.celular + '. Lo puede usar hasta el ' + fechaLarga_(vence) + '; si no, lo pierde.';
    avisoEquipo_('ADMIN', 'premio', tp, cp); avisoEquipo_('PERSONAL', 'premio', tp, cp);
    try { pushAdminEnviar_(tp, cp); } catch (e) { }
    return { ok: true, libreta: estadoLibreta_(c, A, ahora), codigo: cod };
  });
}

/* ====================== PERSONAL (caja / meseros) ====================== */
function sesionNueva_(tipo, id, horas) {
  var t = tokenAzar_();
  PropertiesService.getScriptProperties().setProperty('S_' + t, JSON.stringify({ tipo: tipo, id: id, exp: Date.now() + horas * 3600000 }));
  return t;
}
function sesion_(t, tipo) {
  var raw = t ? PropertiesService.getScriptProperties().getProperty('S_' + t) : null;
  var s = raw ? JSON.parse(raw) : null;
  if (!s || s.tipo !== tipo || s.exp < Date.now()) err_('SESION');
  if (tipo === 'staff') {
    var w = null; leer_('Personal').filas.forEach(function (p) { if (p.id === s.id) w = p; });
    if (!w || w.activo !== 'SI') err_('SESION'); // un bloqueo por claves mal escritas no saca a quien ya está atendiendo
    return w;
  }
  return { nombre: 'Administrador', id: 'ADMIN' };
}
function staffNombres_() {
  return { ok: true, nombres: leer_('Personal').filas.filter(function (p) { return p.activo === 'SI'; }).map(function (p) { return { id: p.id, nombre: p.nombre }; }) };
}
function staffLogin_(d) {
  return conCandado_(function () {
    var w = null; leer_('Personal').filas.forEach(function (p) { if (p.id === d.id) w = p; });
    if (!w || w.activo !== 'SI') err_('Trabajador no encontrado.');
    // 5 claves mal escritas = bloqueo de 15 minutos que se quita solo (antes era permanente: cualquiera podía dejar al equipo sin entrar)
    var pr = PropertiesService.getScriptProperties(), kb = 'STB_' + w.id, desde = num_(pr.getProperty(kb));
    if (w.bloqueado === 'SI') {
      if (desde && Date.now() - desde >= 15 * 60000) { w.bloqueado = ''; w.intentos = 0; guardar_('Personal', w); pr.deleteProperty(kb); }
      else { if (!desde) pr.setProperty(kb, String(Date.now())); err_('Tu clave quedó bloqueada 15 minutos por 5 intentos fallidos. Espera o pide al administrador que la desbloquee.'); }
    }
    if (hash_(String(d.clave || ''), w.sal) !== w.hash) {
      w.intentos = num_(w.intentos) + 1;
      if (w.intentos >= 5) { w.bloqueado = 'SI'; pr.setProperty(kb, String(Date.now())); bitacora_(w.nombre, 'Clave bloqueada', '5 intentos fallidos'); alertaIntentos_('clave del personal ' + w.nombre, 'Alguien escribió 5 veces mal la clave de ' + w.nombre + ' en la app del personal. Quedó bloqueada 15 minutos (se quita sola).'); }
      guardar_('Personal', w);
      err_(w.bloqueado === 'SI' ? 'Clave bloqueada 15 minutos por 5 intentos fallidos.' : 'Clave incorrecta (' + w.intentos + ' de 5 intentos).');
    }
    if (num_(w.intentos)) { w.intentos = 0; guardar_('Personal', w); }
    return { ok: true, s: sesionNueva_('staff', w.id, 14), nombre: w.nombre, integracion: !!PropertiesService.getScriptProperties().getProperty('FACT_CLAVE') };
  });
}
function resumenCliente_(c, A, ahora) {
  var cu = cumpleInfo_(c, A, ahora);
  var act = codigosDe_(c).filter(function (k) { return k.estado === 'ACTIVO'; });
  return {
    nombre: c.nombres, celular: c.celular, sellos: num_(c.sellos), ganado: nivelGanado_(c, A), confirmado: c.correo_confirmado === 'SI',
    primera: c.primera_visita !== 'SI', codigos: act.length, valores: act.map(function (k) { return num_(k.valor); }), vences: act.map(function (k) { return parse_(k.vence) ? fechaCorta_(parse_(k.vence)) : ''; }), cobradoHoy: codigosDe_(c).filter(function (k) { return k.estado === 'CANJEADO' && String(k.canjeado).slice(0, 10) === hoyStr_(ahora); }).map(function (k) { return { valor: num_(k.valor), por: k.trabajador || '' }; }), sinCorreo: !c.correo,
    faltan: (function () { var sig = null; niveles_(A).forEach(function (l) { if (!sig && num_(c.sellos) < l.s) sig = l; }); return sig ? { n: sig.s - num_(c.sellos), v: sig.v } : null; })(),
    cumple: cu && !cu.entregado ? { hasta: fechaCorta_(cu.hasta), hoy: cu.hoy } : null
  };
}
function buscarCliente_(w, d) {
  var cel = normCel_(d.celular); if (!cel) err_('Celular no válido.');
  // solo lectura: sin fila (la app del personal la repite cada 15 s mientras la ficha está abierta)
  var c = clientePorCel_(cel); if (!c || c.estado === 'INACTIVO') return { ok: true, existe: false };
  var A = aj_(), ahora = new Date();
  return { ok: true, existe: true, cliente: resumenCliente_(c, A, ahora) };
}
function sumarSello_(w, d) {
  var A = aj_();
  var cel = normCel_(d.celular); if (!cel) err_('Celular no válido.');
  var fac = normFac_(d.factura); if (!fac) err_('Escribe el número de factura.');
  var monto = num_(d.monto); if (!(monto > 0)) err_('Escribe el monto de la factura.');
  if (monto < A.minimo_factura) err_('La factura es menor a ' + dinero_(A.minimo_factura) + ': no suma sello.');
  if (monto > 3000) err_('Revisa el monto: ' + dinero_(monto) + ' parece un error.');
  return conCandado_(function () {
    var c = clientePorCel_(cel); if (!c || c.estado === 'INACTIVO') err_('Ese celular no está registrado. Que se registre con el QR de la mesa y vuelve a intentar.');
    if (facturaUsada_(fac)) err_('La factura ' + fac + ' ya se usó para un sello.');
    var ahora = new Date();
    var revisar = facturaAntigua_(fac, ahora);
    aplicarVencimiento_(c, A, ahora);
    // sellos según el monto (escalones) y la primera visita regala 1 sello extra
    var primera = c.primera_visita !== 'SI', base = sellosPorMonto_(monto, A), cant = base + (primera ? 1 : 0), antes = num_(c.sellos);
    var nuevo = Math.min(maxSellos_(A), antes + cant);
    c.sellos = nuevo; c.primera_visita = 'SI'; reiniciarReloj_(c, A, ahora);
    var fv = /^\d{4}-\d{2}-\d{2}$/.test(String(d.fechaVisita || '')) && String(d.fechaVisita) < hoyStr_(ahora) && String(d.fechaVisita) >= hoyStr_(sumarDias_(ahora, -10)) && w.id === 'FACT' ? String(d.fechaVisita) + ' 12:00:00' : ''; // solo "¿Te falta un sello?" aprobado: la racha cuenta la semana de la factura
    agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: primera ? 'Primera visita (doble)' : 'Visita', cantidad: nuevo - antes, factura: fac, monto: monto, trabajador: w.nombre, sellos_despues: nuevo, estado: 'OK', nota: (revisar ? 'REVISAR: factura con número antiguo. ' : '') + (nuevo - antes < cant ? 'Libreta llena (' + A.sellos_n3 + ')' : ''), fecha_visita: fv });
    var racha = 0; try { racha = rachaRevisar_(c, A, ahora); } catch (e) { console.error(e); alertaError_('racha', e); }
    var nivel = revisarNivel_(c, A);
    var compadre = '';
    if (primera && c.invitado_por && c.compadre_dado !== 'SI') {
      var inv = clientePorId_(c.invitado_por);
      if (inv && inv.estado !== 'INACTIVO') { darCompadre_(inv, c, fac, A, ahora); compadre = primerNombre_(inv.nombres); }
      c.compadre_dado = 'SI';
    }
    guardar_('Clientes', c);
    // sin límite diario (Fabricio 27-nov): solo se avisa al administrador si parece una cuenta dividida
    try {
      var dia = fmt_(ahora, 'yyyy-MM-dd'), hoyF = leer_('Sellos').filas.filter(function (x) { return x.cliente_id === c.id && x.estado !== 'ANULADO' && (x.tipo === 'Visita' || x.tipo === 'Primera visita (doble)') && String(x.fecha).slice(0, 10) === dia; });
      if (hoyF.length >= 2) {
        var suma = 0, sep = 0; hoyF.forEach(function (x) { suma += num_(x.monto); sep += sellosPorMonto_(x.monto, A); });
        var junto = sellosPorMonto_(suma, A), ck = CacheService.getScriptCache(), kk = 'div_' + c.id + dia;
        if (sep > junto && !ck.get(kk)) { ck.put(kk, '1', 21600); avisoEquipo_('ADMIN', 'dividida', '🧾 Posible cuenta dividida: ' + primerNombre_(c.nombres), hoyF.length + ' facturas hoy (' + hoyF.map(function (x) { return dinero_(num_(x.monto)); }).join(' + ') + ') = ' + sep + ' sellos; en una sola cuenta de ' + dinero_(suma) + ' serían ' + junto + '. Solo es un aviso, no se bloqueó nada.'); }
      }
    } catch (e) { }
    avisoCliente_(c, 'sello', '¡Sumaste ' + (nuevo - antes) + (nuevo - antes === 1 ? ' sello' : ' sellos') + '!', 'Ya tienes ' + num_(c.sellos) + ' sellos en tu Libreta del Taita. ¡Gracias por visitarnos!');
    var A2 = A, msg = primerNombre_(c.nombres) + ' ya tiene ' + num_(c.sellos) + (num_(c.sellos) === 1 ? ' sello' : ' sellos') + (racha ? ' (incluye 1 sello de racha 🔥: vino ' + num_(A.racha_semanas) + ' semanas seguidas)' : '');
    return {
      ok: true, mensaje: msg, sumados: nuevo - antes, racha: racha, primera: primera, nivel: nivel, valorNivel: nivel ? niveles_(A2)[nivel - 1].v : 0,
      lleno: nuevo >= A.sellos_n3, compadre: compadre, cliente: resumenCliente_(c, A, ahora)
    };
  });
}
function darCompadre_(inv, amigo, fac, A, ahora) {
  aplicarVencimiento_(inv, A, ahora);
  var antes = num_(inv.sellos), nuevo = Math.min(maxSellos_(A), antes + 1);
  inv.sellos = nuevo; inv.referidos_ciclo = num_(inv.referidos_ciclo) + 1; inv.referidos_total = num_(inv.referidos_total) + 1;
  reiniciarReloj_(inv, A, ahora);
  agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: inv.id, celular: inv.celular, cliente: inv.nombres, tipo: 'Compadre', cantidad: nuevo - antes, factura: '', monto: '', trabajador: 'Sistema', sellos_despues: nuevo, estado: 'OK', nota: 'Amigo ' + amigo.nombres + ' (' + amigo.id + '), factura ' + fac });
  revisarNivel_(inv, A);
  guardar_('Clientes', inv);
  correoCompadre_(inv, amigo);
}
function canjear_(w, d) {
  var cel = normCel_(d.celular);
  var cod = normCod_(d.codigo); if (cod.length !== 9) err_('El código tiene 8 caracteres, por ejemplo 7KX4-M9PQ.');
  // gift card de regalo para alguien sin libreta (o sin celular): se ofrece activar su libreta o aplicarla sin registrar (Fabricio 1-dic)
  var rgN = regaloPorCodigo_(cod);
  if (rgN && rgN.estado === 'PAGADO' && (!cel || !clientePorCel_(cel))) {
    if (parse_(rgN.vence) && new Date().getTime() > parse_(rgN.vence).getTime()) return { ok: true, valido: false, motivo: 'Esta gift card venció el ' + fechaLarga_(parse_(rgN.vence)) + '.' };
    return { ok: true, valido: false, regaloNuevo: true, valor: num_(rgN.valor), de: primerNombre_(rgN.de_nombre), para: rgN.para_nombre, celular: cel || '', motivo: 'Gift card válida. Esta persona aún no tiene libreta.' };
  }
  if (!cel) err_('Celular no válido.');
  // Fabricio 1-dic: la factura no se pide (llegará sola desde el sistema de facturación); si se escribe, se guarda
  var fac = normFac_(d.factura);
  return conCandado_(function () {
    var ahora = new Date();
    var c = clientePorCel_(cel); if (!c || c.estado === 'INACTIVO') return { ok: true, valido: false, motivo: 'Ese celular no está registrado.' };
    vencerCodigos_(c, ahora);
    var lista = codigosDe_(c), k = null;
    lista.forEach(function (x) { if (x.codigo === cod) k = x; });
    if (!k) { var rg = regaloPorCodigo_(cod); if (rg && rg.estado === 'PAGADO') { reclamarRegalo_(rg, c, ahora); lista = codigosDe_(c); lista.forEach(function (x) { if (x.codigo === cod) k = x; }); } }
    if (!k) {
      var act = lista.filter(function (x) { return x.estado === 'ACTIVO'; }), bloq = false, n = 0;
      act.forEach(function (x) { x.intentos = num_(x.intentos) + 1; n = x.intentos; if (x.intentos >= 3) { x.estado = 'BLOQUEADO'; bloq = true; } guardar_('Codigos', x); });
      bitacora_(w.nombre, 'Canje fallido', cel + ' código ' + cod);
      if (!act.length) return { ok: true, valido: false, motivo: 'Este cliente no tiene ningún código activo.' };
      if (bloq) alertaIntentos_('código bloqueado ' + cel, w.nombre + ' escribió 3 veces un código incorrecto para el celular ' + cel + '. El código del cliente quedó bloqueado; puedes desbloquearlo desde la ficha del cliente.');
      return { ok: true, valido: false, motivo: bloq ? 'Código incorrecto. Por seguridad el código del cliente quedó BLOQUEADO (3 intentos). Debe hablar con el administrador.' : 'Código incorrecto (intento ' + n + ' de 3).' };
    }
    if (k.estado === 'BLOQUEADO') return { ok: true, valido: false, motivo: 'Código bloqueado por 3 intentos fallidos. Debe hablar con el administrador.' };
    if (k.estado === 'VENCIDO') return { ok: true, valido: false, motivo: 'Código vencido el ' + fechaLarga_(parse_(k.vence)) + '.' };
    if (k.estado === 'CANJEADO') return { ok: true, valido: false, motivo: 'Código ya usado el ' + fechaLarga_(parse_(k.canjeado)) + '.' };
    if (k.estado !== 'ACTIVO') return { ok: true, valido: false, motivo: 'Código anulado (el cliente ya usó otro código).' };
    var facUsada = fac && leer_('Codigos').filas.some(function (x) { return x.estado === 'CANJEADO' && String(x.factura) === fac; });
    if (facUsada) return { ok: true, valido: false, motivo: 'Esa factura ya tiene una gift card aplicada.' };
    k.estado = 'CANJEADO'; k.canjeado = fmt_(ahora); k.factura = fac; k.trabajador = w.nombre; guardar_('Codigos', k);
    if (k.nivel === 'R') { var rgS = regaloPorCodigo_(k.codigo); if (rgS) selloRegalo_(rgS, c); }
    var qq = k.nivel === 'R' ? 'su gift card de regalo' : 'su premio', tc = '✓ Validado: ' + primerNombre_(c.nombres) + ' usó ' + qq + ' de ' + dinero_(k.valor), cc2 = 'Celular ' + c.celular + ' · lo validó ' + w.nombre + (fac ? ' · factura ' + fac : '') + '. Descuenta ' + dinero_(k.valor) + ' de su cuenta.';
    avisoEquipo_('ADMIN', 'canje', tc, cc2); avisoEquipo_('PERSONAL', 'canje', tc, cc2);
    if (k.nivel !== 'R') lista.forEach(function (x) { if (x !== k && x.nivel !== 'R' && (x.estado === 'ACTIVO' || x.estado === 'BLOQUEADO')) { x.estado = 'ANULADO'; guardar_('Codigos', x); } });
    bitacora_(w.nombre, 'Canje', cel + ' ' + cod + ' ' + dinero_(k.valor) + ' factura ' + fac);
    correoCanje_(c, k, w.nombre);
    var A = aj_();
    return { ok: true, valido: true, valor: num_(k.valor), nombre: c.nombres, minimo: A.minimo_factura };
  });
}
function entregarPostre_(w, d) {
  var cel = normCel_(d.celular), fac = normFac_(d.factura);
  if (!cel) err_('Celular no válido.');
  return conCandado_(function () {
    var c = clientePorCel_(cel); if (!c) err_('Cliente no encontrado.');
    var A = aj_(), ahora = new Date(), cu = cumpleInfo_(c, A, ahora);
    if (!cu) err_('No está dentro de los días de su cumpleaños.');
    if (cu.entregado) err_('El postre de cumpleaños de este año ya fue entregado.');
    c.postre_anio = String(cu.anio); guardar_('Clientes', c);
    agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: 'Postre de cumpleaños', cantidad: 0, factura: fac, monto: '', trabajador: w.nombre, sellos_despues: num_(c.sellos), estado: 'OK', nota: '' });
    return { ok: true, mensaje: 'Postre de cumpleaños registrado para ' + primerNombre_(c.nombres) + '.' };
  });
}
function reenviarBienvenidaStaff_(w, d) {
  var c = clientePorCel_(normCel_(d.celular)); if (!c) err_('Cliente no encontrado.');
  var cache = CacheService.getScriptCache();
  if (cache.get('reenv_' + c.id)) err_('Ya se reenvió hace poco. Que revise spam.');
  cache.put('reenv_' + c.id, '1', 900);
  correoBienvenida_(c, aj_(), true);
  return { ok: true, mensaje: 'Correo reenviado a ' + enmascarar_(c.correo) + '.' };
}

/* ====================== ADMINISTRADOR ====================== */
function adminEstado_() { var p = PropertiesService.getScriptProperties(); return { ok: true, creada: !!p.getProperty('ADMIN_HASH'), abierta: p.getProperty('ADMIN_SETUP_OPEN') === '1', totp: !!p.getProperty('ADMIN_TOTP') }; }
function adminCrear_(d) {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('ADMIN_HASH') || p.getProperty('ADMIN_SETUP_OPEN') !== '1') err_('La clave de administrador ya existe.');
  if (String(d.clave || '').length < 8) err_('La clave debe tener al menos 8 caracteres.');
  var sal = tokenAzar_(); p.setProperty('ADMIN_SAL', sal); p.setProperty('ADMIN_HASH', hash_(d.clave, sal)); p.deleteProperty('ADMIN_SETUP_OPEN');
  conCandado_(function () { bitacora_('Administrador', 'Clave de administrador creada', ''); });
  return { ok: true, s: sesionNueva_('admin', 'ADMIN', 3) };
}
function adminLogin_(d) {
  var p = PropertiesService.getScriptProperties();
  var hasta = num_(p.getProperty('ADMIN_BLOQ'));
  if (hasta > Date.now()) err_('Administrador bloqueado por intentos fallidos. Intenta después de las ' + fmt_(new Date(hasta), 'HH:mm') + '.');
  if (hash_(String(d.clave || ''), p.getProperty('ADMIN_SAL') || '') !== p.getProperty('ADMIN_HASH')) {
    var f = num_(p.getProperty('ADMIN_FALLOS')) + 1; p.setProperty('ADMIN_FALLOS', String(f));
    if (f >= 5) { p.setProperty('ADMIN_BLOQ', String(Date.now() + 30 * 60000)); p.setProperty('ADMIN_FALLOS', '0'); err_('Clave incorrecta 5 veces: bloqueado 30 minutos.'); }
    err_('Clave incorrecta (' + f + ' de 5).');
  }
  if (p.getProperty('ADMIN_TOTP')) {
    if (!String(d.codigo || '').replace(/\D/g, '')) return { ok: false, necesitaCodigo: true, error: 'Escribe el código de 6 números de Google Authenticator.' };
    if (!totpValido_(p.getProperty('ADMIN_TOTP'), d.codigo, 'ADMIN_TOTP_ULT')) {
      var f2 = num_(p.getProperty('ADMIN_FALLOS')) + 1; p.setProperty('ADMIN_FALLOS', String(f2));
      if (f2 >= 5) { p.setProperty('ADMIN_BLOQ', String(Date.now() + 30 * 60000)); p.setProperty('ADMIN_FALLOS', '0'); err_('Código incorrecto 5 veces: bloqueado 30 minutos.'); }
      return { ok: false, necesitaCodigo: true, error: 'Código de Google Authenticator incorrecto (' + f2 + ' de 5). Escribe el que aparece ahora.' };
    }
  }
  p.setProperty('ADMIN_FALLOS', '0');
  avisoEntradaAdmin_(p.getProperty('ADMIN_TOTP') ? 'Con clave y código' : 'Con clave');
  return { ok: true, s: sesionNueva_('admin', 'ADMIN', 3) };
}
/** ¿Olvidaste tu clave?: código de 6 números al correo del administrador (vale 15 minutos, 5 intentos, máximo 3 por hora) */
function ocultarCorreo_(c) { c = String(c || ''); var i = c.indexOf('@'); return i < 1 ? '' : c.charAt(0) + '•••' + c.slice(i); }
function adminRecuperar_() {
  var A = aj_(), p = PropertiesService.getScriptProperties();
  if (!A.correo_admin) err_('No hay correo de administrador configurado. Ejecuta resetearClaveAdmin() en el editor de Apps Script.');
  var envios = String(p.getProperty('ADMIN_REC_ENVIOS') || '').split(',').filter(function (t) { return t && Date.now() - Number(t) < 3600000; });
  if (envios.length >= 3) err_('Ya pediste 3 códigos en la última hora. Revisa tu correo (también la carpeta de spam) o intenta más tarde.');
  var b = bytesAzar_(8), n = 0; for (var i = 0; i < 6; i++) n = n * 10 + (b[i] % 10);
  var cod = ('000000' + n).slice(-6), sal = tokenAzar_();
  p.setProperty('ADMIN_REC', JSON.stringify({ h: hash_(cod, sal), sal: sal, exp: Date.now() + 15 * 60000, intentos: 0 }));
  envios.push(String(Date.now())); p.setProperty('ADMIN_REC_ENVIOS', envios.join(','));
  GmailApp.sendEmail(A.correo_admin, 'Código para cambiar tu clave' + ASUNTO_FIN, 'Tu código es ' + cod + '. Vale 15 minutos. Si no lo pediste, ignora este correo: tu clave sigue igual.',
    { htmlBody: plantillaAdmin_('Código para cambiar tu clave', '<p>Tu código es:</p><p style="font-size:30px;font-weight:bold;letter-spacing:6px;color:#5D6E48">' + cod + '</p><p>Vale <b>15 minutos</b>. Escríbelo en el panel de administrador junto con tu clave nueva.</p><p style="font-size:12px;color:#555">Si no lo pediste tú, ignora este correo: tu clave sigue igual.</p>'), inlineImages: imagenesCorreo_(), name: 'Libreta del Taita (sistema)' });
  conCandado_(function () { bitacora_('Sistema', 'Código de recuperación de clave admin', ocultarCorreo_(A.correo_admin)); });
  return { ok: true, mensaje: 'Te enviamos un código de 6 números a ' + ocultarCorreo_(A.correo_admin) + '. Vale 15 minutos.' };
}
function adminRestablecer_(d) {
  var p = PropertiesService.getScriptProperties(), r = null;
  try { r = JSON.parse(p.getProperty('ADMIN_REC') || 'null'); } catch (e) { r = null; }
  if (!r || r.exp < Date.now()) { p.deleteProperty('ADMIN_REC'); err_('El código venció o no existe. Pide uno nuevo.'); }
  if (String(d.clave || '').length < 8) err_('La clave nueva debe tener al menos 8 caracteres.');
  if (p.getProperty('ADMIN_TOTP') && !totpValido_(p.getProperty('ADMIN_TOTP'), d.totp, 'ADMIN_TOTP_ULT')) err_('Escribe también el código actual de Google Authenticator.');
  if (hash_(String(d.codigo || '').replace(/\D/g, ''), r.sal) !== r.h) {
    r.intentos = num_(r.intentos) + 1;
    if (r.intentos >= 5) { p.deleteProperty('ADMIN_REC'); err_('Código equivocado 5 veces. Pide uno nuevo.'); }
    p.setProperty('ADMIN_REC', JSON.stringify(r)); err_('Código equivocado (' + r.intentos + ' de 5).');
  }
  var sal = tokenAzar_(); p.setProperty('ADMIN_SAL', sal); p.setProperty('ADMIN_HASH', hash_(d.clave, sal));
  p.deleteProperty('ADMIN_REC'); p.deleteProperty('ADMIN_BLOQ'); p.setProperty('ADMIN_FALLOS', '0'); p.deleteProperty('ADMIN_SETUP_OPEN');
  conCandado_(function () { bitacora_('Administrador', 'Clave de administrador cambiada con código del correo', ''); });
  try { enviarAdmin_('Tu clave de administrador cambió', plantillaAdmin_('Clave cambiada', '<p>Se cambió la clave del panel de administrador usando el código enviado a este correo (' + fmt_(new Date(), 'dd/MM/yyyy HH:mm') + ').</p><p>Si no fuiste tú, pide otro código y cámbiala de inmediato.</p>')); } catch (e) { console.error(e); }
  avisoEntradaAdmin_('Cambió la clave con el código del correo');
  return { ok: true, s: sesionNueva_('admin', 'ADMIN', 3), mensaje: 'Listo: tu clave nueva quedó guardada.' };
}
/* ====================== VERIFICACIÓN EN 2 PASOS (Google Authenticator, gratis) ====================== */
var B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32Codificar_(bytes) { var bits = '', out = ''; bytes.forEach(function (b) { bits += ('00000000' + ((b + 256) % 256).toString(2)).slice(-8); }); for (var i = 0; i + 5 <= bits.length; i += 5) out += B32.charAt(parseInt(bits.substr(i, 5), 2)); return out; }
function b32Decodificar_(s) { var bits = '', out = []; String(s).replace(/=+$/, '').toUpperCase().split('').forEach(function (c) { var v = B32.indexOf(c); if (v >= 0) bits += ('00000' + v.toString(2)).slice(-5); }); for (var i = 0; i + 8 <= bits.length; i += 8) { var n = parseInt(bits.substr(i, 8), 2); out.push(n > 127 ? n - 256 : n); } return out; }
/** código de 6 números para un paso de 30 segundos (RFC 6238, igual que Google Authenticator) */
function totpCodigo_(secreto, paso) {
  var msg = [], x = paso; for (var i = 7; i >= 0; i--) { msg[i] = x % 256; x = Math.floor(x / 256); }
  msg = msg.map(function (b) { return b > 127 ? b - 256 : b; });
  var h = Utilities.computeHmacSignature(Utilities.MacAlgorithm.HMAC_SHA_1, msg, b32Decodificar_(secreto)).map(function (b) { return (b + 256) % 256; });
  var o = h[19] & 15, n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return ('000000' + (n % 1000000)).slice(-6);
}
/** acepta el código del paso actual o el de 30 s antes/después; no deja reutilizar un código ya usado */
function totpValido_(secreto, codigo, clave) {
  codigo = String(codigo || '').replace(/\D/g, ''); if (codigo.length !== 6 || !secreto) return false;
  var p = PropertiesService.getScriptProperties(), ahora = Math.floor(Date.now() / 30000), ult = num_(p.getProperty(clave || 'ADMIN_TOTP_ULT'));
  for (var k = -1; k <= 1; k++) { var paso = ahora + k; if (paso > ult && totpCodigo_(secreto, paso) === codigo) { p.setProperty(clave || 'ADMIN_TOTP_ULT', String(paso)); return true; } }
  return false;
}
function totpActivo_() { return !!PropertiesService.getScriptProperties().getProperty('ADMIN_TOTP'); }
/** paso 1: crea un secreto nuevo (todavía no activo) y devuelve el QR para escanear */
function adminTotpIniciar_() {
  var sec = b32Codificar_(bytesAzar_(20)); PropertiesService.getScriptProperties().setProperty('ADMIN_TOTP_PEND', sec);
  return { ok: true, secreto: sec.replace(/(.{4})/g, '$1 ').trim(), uri: 'otpauth://totp/' + encodeURIComponent('La Herencia:Administrador') + '?secret=' + sec + '&issuer=' + encodeURIComponent('La Herencia') + '&digits=6&period=30' };
}
/** paso 2: confirma con un código de la app y la activa */
function adminTotpActivar_(d) {
  var p = PropertiesService.getScriptProperties(), sec = p.getProperty('ADMIN_TOTP_PEND');
  if (!sec) err_('Primero toca "Activar" para ver el código QR.');
  if (!totpValido_(sec, d.codigo, 'ADMIN_TOTP_ULT')) err_('El código no coincide. Revisa que la hora de tu celular sea automática y escribe el código que aparece ahora.');
  p.setProperty('ADMIN_TOTP', sec); p.deleteProperty('ADMIN_TOTP_PEND');
  conCandado_(function () { bitacora_(d._admin || 'Administrador', 'Verificación en 2 pasos activada', ''); });
  try { enviarAdmin_('Verificación en 2 pasos activada', plantillaAdmin_('Seguridad', '<p>Desde ahora, para entrar al panel de administrador se pide la clave y el código de Google Authenticator.</p><p>Si pierdes el celular, desde el editor de Apps Script ejecuta resetearClaveAdmin() (borra la clave y la verificación) y vuelve a crearlas.</p>')); } catch (e) { console.error(e); }
  return { ok: true, mensaje: '¡Listo! Desde ahora para entrar te pediremos el código de Google Authenticator.' };
}
function adminTotpDesactivar_(d) {
  var p = PropertiesService.getScriptProperties();
  if (!totpValido_(p.getProperty('ADMIN_TOTP'), d.codigo, 'ADMIN_TOTP_ULT')) err_('Para desactivarla escribe el código actual de Google Authenticator.');
  p.deleteProperty('ADMIN_TOTP');
  conCandado_(function () { bitacora_(d._admin || 'Administrador', 'Verificación en 2 pasos desactivada', ''); });
  try { enviarAdmin_('Verificación en 2 pasos desactivada', plantillaAdmin_('Seguridad', '<p>Se desactivó la verificación en 2 pasos del panel de administrador. Si no fuiste tú, cambia tu clave de inmediato.</p>')); } catch (e) { console.error(e); }
  return { ok: true, mensaje: 'Verificación en 2 pasos desactivada.' };
}
/** aviso al celular del administrador cada vez que alguien entra al panel */
function avisoEntradaAdmin_(como) { try { pushAdminEnviar_('Entraron al panel de administrador', (como || 'Con clave') + ' · ' + fmt_(new Date(), 'dd/MM HH:mm') + '. Si no fuiste tú, cambia tu clave.'); } catch (e) { console.error(e); } }
/* ====================== ENTRAR CON HUELLA O CARA (llaves de acceso / WebAuthn, gratis) ====================== */
/* números grandes (el editor de Apps Script no acepta la forma 0n) */
var BI0_ = BigInt(0), BI1_ = BigInt(1), BI2_ = BigInt(2), BI3_ = BigInt(3), BI4_ = BigInt(4), BI8_ = BigInt(8);
var PK_RP = 'laherenciaec.github.io', PK_ORIGEN = 'https://laherenciaec.github.io';
/* --- P-256 (ECDSA) en JavaScript puro: Apps Script no trae verificación de firmas ECDSA --- */
var EC_P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
var EC_N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
var EC_B = BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b');
var EC_GX = BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296');
var EC_GY = BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5');
function ecMod_(a, m) { var r = a % m; return r < BI0_ ? r + m : r; }
function ecInv_(a, m) { var lm = BI1_, hm = BI0_, lo = ecMod_(a, m), hi = m; while (lo > BI1_) { var q = hi / lo, nm = hm - lm * q, nw = hi - lo * q; hm = lm; hi = lo; lm = nm; lo = nw; } return ecMod_(lm, m); }
/* puntos en coordenadas jacobianas [X, Y, Z]; Z = 0 es el punto al infinito */
function ecDoble_(P) {
  var X = P[0], Y = P[1], Z = P[2], p = EC_P; if (Y === BI0_ || Z === BI0_) return [BI0_, BI1_, BI0_];
  var YY = Y * Y % p, S = BI4_ * X * YY % p, ZZ = Z * Z % p, M = BI3_ * (X - ZZ) * (X + ZZ) % p;
  var X3 = ecMod_(M * M - BI2_ * S, p), Y3 = ecMod_(M * (S - X3) - BI8_ * YY * YY, p), Z3 = BI2_ * Y * Z % p;
  return [X3, Y3, Z3];
}
function ecSuma_(P, Q) {
  if (P[2] === BI0_) return Q; if (Q[2] === BI0_) return P;
  var p = EC_P, Z1Z1 = P[2] * P[2] % p, Z2Z2 = Q[2] * Q[2] % p;
  var U1 = P[0] * Z2Z2 % p, U2 = Q[0] * Z1Z1 % p, S1 = P[1] * Q[2] % p * Z2Z2 % p, S2 = Q[1] * P[2] % p * Z1Z1 % p;
  if (U1 === U2) return S1 === S2 ? ecDoble_(P) : [BI0_, BI1_, BI0_];
  var H = ecMod_(U2 - U1, p), R = ecMod_(S2 - S1, p), HH = H * H % p, HHH = H * HH % p, V = U1 * HH % p;
  var X3 = ecMod_(R * R - HHH - BI2_ * V, p), Y3 = ecMod_(R * (V - X3) - S1 * HHH, p), Z3 = H * P[2] % p * Q[2] % p;
  return [X3, Y3, Z3];
}
/* u1·G + u2·Q (truco de Shamir) */
function ecDoble2_(u1, u2, Q) {
  var G = [EC_GX, EC_GY, BI1_], GQ = ecSuma_(G, Q), R = [BI0_, BI1_, BI0_];
  for (var i = 255; i >= 0; i--) {
    R = ecDoble_(R);
    var b1 = (u1 >> BigInt(i)) & BI1_, b2 = (u2 >> BigInt(i)) & BI1_;
    if (b1 && b2) R = ecSuma_(R, GQ); else if (b1) R = ecSuma_(R, G); else if (b2) R = ecSuma_(R, Q);
  }
  return R;
}
function bytesABig_(b) { var h = '0x0'; for (var i = 0; i < b.length; i++) h += ('0' + ((b[i] + 256) % 256).toString(16)).slice(-2); return BigInt(h); }
function ecEnCurva_(x, y) { var p = EC_P; return x < p && y < p && ecMod_(y * y - (x * x % p * x - BI3_ * x + EC_B), p) === BI0_; }
/** verifica una firma ECDSA P-256 (r, s en bytes) sobre el hash SHA-256 (bytes) con la llave pública (x, y en bytes) */
function ecdsaVerificar_(hash, r, s, x, y) {
  var R = bytesABig_(r), S = bytesABig_(s), X = bytesABig_(x), Y = bytesABig_(y), e = bytesABig_(hash), n = EC_N;
  if (R <= BI0_ || R >= n || S <= BI0_ || S >= n || !ecEnCurva_(X, Y)) return false;
  var w = ecInv_(S, n), u1 = e * w % n, u2 = R * w % n, P = ecDoble2_(u1, u2, [X, Y, BI1_]);
  if (P[2] === BI0_) return false;
  var zi = ecInv_(P[2], EC_P), x1 = P[0] * zi % EC_P * zi % EC_P;
  return ecMod_(x1, n) === R;
}
/* --- utilidades de bytes --- */
function b64u_(s) { s = String(s || '').replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Utilities.base64Decode(s).map(function (b) { return (b + 256) % 256; }); }
function aB64u_(b) { return Utilities.base64EncodeWebSafe(b.map(function (x) { return x > 127 ? x - 256 : x; })).replace(/=+$/, ''); }
function sha256b_(b) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, b.map(function (x) { return x > 127 ? x - 256 : x; })).map(function (x) { return (x + 256) % 256; }); }
function bytesTexto_(b) { return Utilities.newBlob(b.map(function (x) { return x > 127 ? x - 256 : x; })).getDataAsString('UTF-8'); }
function igualesB_(a, b) { if (a.length !== b.length) return false; var d = 0; for (var i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; }
/** firma DER (30 len 02 len r 02 len s) -> r y s de 32 bytes */
function derAFirma_(d) {
  if (d[0] !== 0x30) return null; var i = 2, out = [];
  for (var k = 0; k < 2; k++) { if (d[i] !== 0x02) return null; var l = d[i + 1], v = d.slice(i + 2, i + 2 + l); while (v.length > 32 && v[0] === 0) v = v.slice(1); if (v.length > 32) return null; while (v.length < 32) v.unshift(0); out.push(v); i += 2 + l; }
  return out;
}
/** llave pública SPKI (la que da el navegador con getPublicKey) -> x, y */
function spkiAXY_(spki) { var k = spki.slice(-65); if (k[0] !== 4) return null; return { x: k.slice(1, 33), y: k.slice(33, 65) }; }
/* --- retos de un solo uso (5 minutos) --- */
function pkReto_(tipo, quien) { var r = aB64u_(bytesAzar_(32)); CacheService.getScriptCache().put('PKR_' + r, JSON.stringify({ tipo: tipo, quien: quien || '' }), 300); return r; }
function pkUsarReto_(clientDataB64, tipoEsperado) {
  var cd; try { cd = JSON.parse(bytesTexto_(b64u_(clientDataB64))); } catch (e) { err_('No se pudo leer la respuesta del celular.'); }
  if (cd.type !== tipoEsperado || cd.origin !== PK_ORIGEN) err_('El acceso biométrico no se pudo verificar en este sitio.');
  var c = CacheService.getScriptCache(), k = 'PKR_' + cd.challenge, v = c.get(k); if (!v) err_('Pasó mucho tiempo. Intenta de nuevo.');
  c.remove(k); return JSON.parse(v);
}
function pkAuthData_(ad, registro) {
  if (!igualesB_(ad.slice(0, 32), sha256b_(Utilities.newBlob(PK_RP).getBytes().map(function (x) { return (x + 256) % 256; })))) err_('El acceso biométrico no corresponde a este sitio.');
  var fl = ad[32]; if (!(fl & 1) || !(fl & 4)) err_('El celular no confirmó tu acceso biométrico (huella o rostro).');
  return ((ad[33] << 24) >>> 0) + (ad[34] << 16) + (ad[35] << 8) + ad[36];
}
/* --- registrar un celular --- */
function pkOpcionesRegistro_(quien, nombre) {
  var uid = aB64u_(sha256b_(Utilities.newBlob('LH|' + quien).getBytes().map(function (x) { return (x + 256) % 256; })).slice(0, 16));
  return { ok: true, reto: pkReto_('crear', quien), rp: { id: PK_RP, name: 'La Herencia' }, user: { id: uid, name: nombre, displayName: nombre } };
}
function pkLeerRegistro_(d, quien) {
  var meta = pkUsarReto_(d.clientData, 'webauthn.create'); if (meta.tipo !== 'crear' || meta.quien !== quien) err_('El acceso biométrico no se pudo activar. Intenta de nuevo.');
  pkAuthData_(b64u_(d.authData), true);
  var xy = spkiAXY_(b64u_(d.llave)); if (!xy || String(d.alg) !== '-7') err_('Este celular usa un tipo de llave que no aceptamos. Prueba con otro navegador.');
  var id = String(d.id || ''); if (!/^[\w-]{16,400}$/.test(id)) err_('Llave no válida.');
  return { id: id, x: aB64u_(xy.x), y: aB64u_(xy.y), n: 0, f: fmt_(new Date(), 'yyyy-MM-dd'), d: String(d.equipo || '').slice(0, 40) };
}
function pkLista_(txt) { try { var l = JSON.parse(txt || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
/* --- verificar una entrada --- */
function pkVerificar_(d, llave) {
  var ad = b64u_(d.authData), cdh = sha256b_(b64u_(d.clientData)), firma = derAFirma_(b64u_(d.firma));
  var cont = pkAuthData_(ad, false);
  if (!firma || !ecdsaVerificar_(sha256b_(ad.concat(cdh)), firma[0], firma[1], b64u_(llave.x), b64u_(llave.y))) err_('El acceso biométrico no se pudo verificar.');
  if (cont > 0 && num_(llave.n) > 0 && cont <= num_(llave.n)) err_('Esta llave parece copiada. Por seguridad, entra con tu clave.');
  llave.n = cont; return true;
}
/* --- API: administrador --- */
function adminPkOpciones_() { return pkOpcionesRegistro_('ADMIN', 'Administrador La Herencia'); }
function adminPkGuardar_(d) {
  var k = pkLeerRegistro_(d, 'ADMIN'), p = PropertiesService.getScriptProperties(), l = pkLista_(p.getProperty('ADMIN_PK')).filter(function (x) { return x.id !== k.id; });
  l.push(k); p.setProperty('ADMIN_PK', JSON.stringify(l.slice(-5)));
  conCandado_(function () { bitacora_(d._admin || 'Administrador', 'Huella registrada', k.d); });
  try { enviarAdmin_('Se activó un acceso biométrico para el panel', plantillaAdmin_('Seguridad', '<p>Se activó un acceso biométrico (huella o rostro) para entrar al panel de administrador' + (k.d ? ' desde <b>' + esc_(k.d) + '</b>' : '') + '.</p><p>Si no fuiste tú, cambia tu clave y borra los accesos biométricos desde Mi clave.</p>')); } catch (e) { console.error(e); }
  return { ok: true, mensaje: '¡Listo! La próxima vez entra con "Entrar con huella o cara".' };
}
function adminPkBorrar_(d) { PropertiesService.getScriptProperties().deleteProperty('ADMIN_PK'); conCandado_(function () { bitacora_(d._admin || 'Administrador', 'Huellas borradas', ''); }); return { ok: true, mensaje: 'Se borraron los accesos biométricos. Entra con tu clave.' }; }
/* --- API: entrar (cliente o administrador) --- */
function pkRetoEntrar_() { return { ok: true, reto: pkReto_('entrar', ''), rp: PK_RP }; }
function pkEntrar_(d) {
  var meta = pkUsarReto_(d.clientData, 'webauthn.get'); if (meta.tipo !== 'entrar') err_('Intenta de nuevo.');
  var id = String(d.id || ''), p = PropertiesService.getScriptProperties();
  var la = pkLista_(p.getProperty('ADMIN_PK')), ka = la.filter(function (x) { return x.id === id; })[0];
  if (ka) {
    if (num_(p.getProperty('ADMIN_BLOQ')) > Date.now()) err_('Administrador bloqueado por intentos fallidos. Intenta más tarde.');
    pkVerificar_(d, ka); p.setProperty('ADMIN_PK', JSON.stringify(la));
    avisoEntradaAdmin_('Con huella o cara');
    return { ok: true, admin: true, s: sesionNueva_('admin', 'ADMIN', 3) };
  }
  return conCandado_(function () {
    var wk = null, kw = null, lw = null;
    leer_('Personal').filas.forEach(function (x) { if (!wk && x.passkeys && String(x.passkeys).indexOf(id) >= 0) { var l = pkLista_(x.passkeys), k = l.filter(function (y) { return y.id === id; })[0]; if (k) { wk = x; kw = k; lw = l; } } });
    if (wk) {
      if (wk.activo !== 'SI') err_('Tu usuario está desactivado. Avisa al administrador.'); // con huella sí entra aunque alguien haya bloqueado su clave
      pkVerificar_(d, kw); wk.passkeys = JSON.stringify(lw); guardar_('Personal', wk);
      bitacora_(wk.nombre, 'Entró con huella', '');
      return { ok: true, staff: true, s: sesionNueva_('staff', wk.id, 14), nombre: wk.nombre };
    }
    var c = null, kc = null, lc = null;
    leer_('Clientes').filas.forEach(function (x) { if (!c && x.passkeys && String(x.passkeys).indexOf(id) >= 0) { var l = pkLista_(x.passkeys), k = l.filter(function (y) { return y.id === id; })[0]; if (k) { c = x; kc = k; lc = l; } } });
    if (!c || c.estado === 'INACTIVO') err_('No encontramos una libreta con este acceso biométrico. Entra con tu celular y fecha de nacimiento, y luego activa el acceso biométrico.');
    pkVerificar_(d, kc); c.passkeys = JSON.stringify(lc); guardar_('Clientes', c);
    bitacora_(c.nombres, 'Entró con huella', '');
    return { ok: true, t: c.token };
  });
}
/* --- API: trabajador registra su huella (con su sesión abierta) --- */
function staffPkGuardar_(w, d) {
  return conCandado_(function () {
    var k = pkLeerRegistro_(d, 'S|' + w.id), l = pkLista_(w.passkeys).filter(function (x) { return x.id !== k.id; });
    l.push(k); w.passkeys = JSON.stringify(l.slice(-3)); guardar_('Personal', w);
    bitacora_(w.nombre, 'Huella registrada', k.d);
    return { ok: true, mensaje: '¡Listo, ' + primerNombre_(w.nombre) + '! Desde ahora entra con "Entrar con huella o cara".' };
  });
}
/* --- API: cliente registra su celular (desde su libreta abierta) --- */
function clientePkOpciones_(d) { var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.'); return pkOpcionesRegistro_('C|' + c.id, String(c.celular) + ' · ' + primerNombre_(c.nombres)); }
function clientePkGuardar_(d) {
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var k = pkLeerRegistro_(d, 'C|' + c.id), l = pkLista_(c.passkeys).filter(function (x) { return x.id !== k.id; });
    l.push(k); c.passkeys = JSON.stringify(l.slice(-3)); guardar_('Clientes', c);
    bitacora_(c.nombres, 'Huella registrada', k.d);
    return { ok: true, mensaje: '¡Listo! Si algún día cambias de celular o se borra la app, entra con "Entrar con huella o cara".' };
  });
}
/** prueba desde el editor: el motor de huellas funciona en este servidor */
function probarHuellaMotor() { var t0 = Date.now(), xy = spkiAXY_(b64u_('MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAELxge_WqIX2Fx_G9bu7t57bG-16Yzg9RSUftc2lX_E7eYlVSsbcFCphIn9YCKxGLxlytYPKMRHqXyP3EscLjp-g')), f = derAFirma_(b64u_('MEUCIQC6zvR60911R3d7zYVZ7FNz1Y_3GqmQBpxwvKQ4nrPGQQIgSqvCqZC_znwCqhXBfduID4oRxjuU8HvIeHz77DkZNpA')), h = b64u_('HRAMXcW06i5CxxKyxB_awZK67XoZ9IIbAUjEojaltSs'); var ok1 = ecdsaVerificar_(h, f[0], f[1], xy.x, xy.y); h[0] ^= 1; var ok2 = !ecdsaVerificar_(h, f[0], f[1], xy.x, xy.y); Logger.log('Huella: ' + (ok1 && ok2 ? 'OK' : 'FALLA') + ' en ' + (Date.now() - t0) + ' ms'); return ok1 && ok2; }
function adminDatos_() {
  var A = aj_(), ahora = new Date(), hoy = hoyStr_(ahora), sem = sumarDias_(ahora, -7).getTime(), mes = fmt_(ahora, 'yyyy-MM');
  var cl = leer_('Clientes').filas, se = leer_('Sellos').filas, co = leer_('Codigos').filas;
  var sellosHoy = 0, sellos7 = 0;
  se.forEach(function (s) { if (s.estado !== 'ANULADO' && (s.tipo === 'Visita' || s.tipo === 'Primera visita (doble)')) { if (String(s.fecha).slice(0, 10) === hoy) sellosHoy++; if (parse_(s.fecha).getTime() >= sem) sellos7++; } });
  var canjesMes = 0, totalMes = 0; co.forEach(function (k) { if (k.estado === 'CANJEADO' && String(k.canjeado).slice(0, 7) === mes) { canjesMes++; totalMes += num_(k.valor); } });
  var quota = 0; try { quota = MailApp.getRemainingDailyQuota(); } catch (e) { }
  return {
    ok: true, ajustes: A, version: VERSION, url: urlApp_(), totp: totpActivo_(), sorpresasMes: sorpresasMes_(new Date()), sorpCalc: cupoSorpresas_(A, new Date()), huellas: pkLista_(PropertiesService.getScriptProperties().getProperty('ADMIN_PK')).length,
    personal: leer_('Personal').filas.filter(function (p) { return p.activo !== 'ELIMINADO'; }).map(function (p) { return { id: p.id, nombre: p.nombre, activo: p.activo === 'SI', bloqueado: p.bloqueado === 'SI' }; }),
    stats: {
      clientes: cl.length, nuevos7: cl.filter(function (c) { return parse_(c.registrado) && parse_(c.registrado).getTime() >= sem; }).length,
      sellosHoy: sellosHoy, sellos7: sellos7, canjesMes: canjesMes, totalMes: totalMes,
      correosHoy: correosEnviadosDia_(hoy), cupo: quota, pendientes: leer_('Correos').filas.filter(function (m) { return m.estado === 'PENDIENTE'; }).length,
      codigosActivos: co.filter(function (k) { return k.estado === 'ACTIVO'; }).length
    },
    pend: pendientesAdmin_(), avisosEq: avisosEquipo_('ADMIN'), premios: premiosAdmin_(ahora), reclamos: reclamosAdmin_(), cumples: cumplesHoy_(), control: controlSellos_(A, ahora)
  };
}
function adminGuardarAjustes_(d) {
  return conCandado_(function () {
    var t = leer_('Ajustes'), cambios = [];
    // Fabricio 3-dic: el servidor también frena los errores graves, con nombres que se entienden
    var NOMAJ = { valor_n1: 'Premio de 10 sellos', valor_n2: 'Premio de 20 sellos', valor_n3: 'Premio de 30 sellos', minimo_factura: 'Monto para 1 sello', racha_semanas: 'Semanas de la racha', dias_extranamos: 'Días para el recordatorio', dias_codigo: 'Días para usar un premio', margen_por_10: 'Ganancia por cada $10', tope_sellos_pct: 'Tope de costo de los sellos', sorpresa_pct: '% para sorpresas', sorpresa_cupo_mes: 'Sellos sorpresa por mes', sorpresa_prob: 'Probabilidad de sorpresa', premio_foto: 'Sellos por la Foto del mes', fotos_semana: 'Fotos por semana', regalo_min: 'Gift card mínima', regalo_dias: 'Días para usar una gift card', dias_postre: 'Postre de cumpleaños', costo_pct: 'Costo de un premio', etiquetas_sello: 'Etiquetas para 1 sello', etiquetas_dia: 'Etiquetas por día', etiquetas_dias_visita: 'Días después de la visita' };
    var Aact = aj_(), val = function (k) { return d[k] !== undefined ? num_(d[k]) : num_(Aact[k]); };
    if (!(val('valor_n1') < val('valor_n2') && val('valor_n2') < val('valor_n3'))) err_('Los premios deben ir de menor a mayor: el de 10 sellos menor que el de 20, y el de 20 menor que el de 30.');
    if (val('margen_por_10') >= 10) err_('La ganancia por cada $10 tiene que ser menor a $10.');
    var permitidas = ['escalones', 'tope_sellos_pct', 'sorpresa_modo', 'sorpresa_pct', 'sorpresa_cupo_mes', 'sorpresa_prob', 'valor_n1', 'valor_n2', 'valor_n3', 'minimo_factura', 'racha_semanas', 'dias_extranamos', 'dias_codigo', 'dias_postre', 'margen_por_10', 'costo_pct', 'correo_admin', 'url_app', 'premio_foto', 'fotos_semana', 'regalo_min', 'regalo_dias', 'datos_transferencia', 'etiquetas_sello', 'etiquetas_dia', 'etiquetas_dias_visita'];
    permitidas.forEach(function (k) {
      if (d[k] === undefined) return;
      var v = d[k];
      if (k === 'sorpresa_modo') { v = String(v) === 'manual' ? 'manual' : 'auto'; }
      else if (k === 'escalones') { var ev = String(v).split(',').map(num_); if (ev.length !== 4 || ev.some(function (x, i) { return !(x > 0) || (i && x <= ev[i - 1]); })) err_('Los escalones deben ser 4 montos de menor a mayor.'); v = ev.join(','); }
      else if (k !== 'correo_admin' && k !== 'url_app' && k !== 'datos_transferencia') { v = num_(v); if (!(v > 0)) err_((NOMAJ[k] || k) + ': escribe un número mayor que 0.'); }
      else v = String(v).trim().slice(0, 400);
      if (k === 'url_app' && v && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(v)) err_('El enlace de la app debe ser el /exec de Google Apps Script.');
      if (k === 'datos_transferencia' && /(https?:|www\.)/i.test(v)) err_('Los datos de transferencia no pueden llevar enlaces.');
      if (k === 'sorpresa_prob' && v > 100) err_('La probabilidad va de 1 a 100.');
      if (!t.filas.some(function (f) { return f.clave === k; })) { agregar_('Ajustes', { clave: k, valor: v, descripcion: '' }); cambios.push(k + ': → ' + v); return; }
      t.filas.forEach(function (f) { if (f.clave === k && String(f.valor) !== String(v)) { cambios.push(k + ': ' + f.valor + ' → ' + v); f.valor = v; guardar_('Ajustes', f); } });
    });
    if (cambios.length && cambios.some(function (x) { return /^url_/.test(x); })) bitacora_('Administrador', 'ATENCIÓN cambio de enlace', cambios.join('; '));
    if (cambios.length) bitacora_('Administrador', 'Cambio de ajustes', cambios.join('; '));
    var cp = cambios.filter(function (x) { return /^(valor_n[123]|minimo_factura|escalones|dias_codigo):/.test(x); });
    if (cp.length) {
      var A2 = (function () { try { CacheService.getScriptCache().remove('aj_v1'); } catch (e) { } _tab = {}; return aj_(); })();
      try { avisoTodos_('reglas', '📢 Cambios en La Libreta del Taita', 'Desde hoy: premios de ' + dinero_(A2.valor_n1) + ', ' + dinero_(A2.valor_n2) + ' y ' + dinero_(A2.valor_n3) + '; sellos por factura: ' + escalones_(A2).map(function (t, i) { return dinero_(t) + ' = ' + (i + 1); }).join(', ') + '. Tus sellos, premios ganados y códigos se respetan.'); } catch (e) { console.error(e); }
    }
    return { ok: true, mensaje: cambios.length ? 'Guardado. Aplica a lo nuevo (los códigos ya emitidos mantienen su valor).' + (cp.length ? ' Se avisó a todos tus clientes en su campana.' : '') : 'Sin cambios.' };
  });
}
function adminTrabajador_(d) {
  return conCandado_(function () {
    var t = leer_('Personal'), w = null;
    if (d.op === 'nuevo') {
      var nom = String(d.nombre || '').trim(); if (nom.length < 2) err_('Escribe el nombre.');
      if (!/^\d{4,8}$/.test(String(d.clave || ''))) err_('La clave debe tener de 4 a 8 números.');
      if (t.filas.some(function (p) { return p.activo !== 'ELIMINADO' && p.nombre.toLowerCase() === nom.toLowerCase(); })) err_('Ya existe un trabajador con ese nombre.');
      var sal = tokenAzar_();
      agregar_('Personal', { id: idNuevo_('Personal', 'T', 3), nombre: nom, hash: hash_(String(d.clave), sal), sal: sal, activo: 'SI', intentos: 0, bloqueado: '', creado: fmt_(new Date()) });
      bitacora_('Administrador', 'Trabajador agregado', nom);
      return { ok: true, mensaje: nom + ' agregado.' };
    }
    t.filas.forEach(function (p) { if (p.id === d.id) w = p; });
    if (!w) err_('Trabajador no encontrado.');
    if (d.op === 'eliminar') { w.activo = 'ELIMINADO'; w.hash = ''; w.sal = ''; w.passkeys = ''; w.bloqueado = ''; w.intentos = 0; }
    else if (d.op === 'activar') { if (w.activo === 'ELIMINADO') err_('Ese trabajador fue eliminado.'); w.activo = w.activo === 'SI' ? 'NO' : 'SI'; }
    else if (d.op === 'desbloquear') { w.bloqueado = ''; w.intentos = 0; PropertiesService.getScriptProperties().deleteProperty('STB_' + w.id); }
    else if (d.op === 'clave') {
      if (!/^\d{4,8}$/.test(String(d.clave || ''))) err_('La clave debe tener de 4 a 8 números.');
      w.sal = tokenAzar_(); w.hash = hash_(String(d.clave), w.sal); w.bloqueado = ''; w.intentos = 0;
    } else err_('Operación no válida.');
    guardar_('Personal', w);
    bitacora_('Administrador', 'Trabajador ' + d.op, w.nombre);
    return { ok: true, mensaje: 'Listo: ' + w.nombre + (d.op === 'eliminar' ? ' eliminado. Su historial se conserva.' : d.op === 'activar' ? (w.activo === 'SI' ? ' activado.' : ' desactivado.') : '.') };
  });
}
function adminCliente_(d) {
  var c = clientePorCel_(normCel_(d.celular)); if (!c) err_('No hay cliente con ese celular.');
  var A = aj_(), ahora = new Date();
  return {
    ok: true, cliente: {
      id: c.id, nombres: c.nombres, celular: c.celular, correo: c.correo, nacimiento: c.nacimiento, confirmado: c.correo_confirmado === 'SI', registrado: c.registrado,
      sellos: num_(c.sellos), vence: '', racha: (function () { try { return rachaPublica_(c, aj_(), new Date()); } catch (e) { return null; } })(), referidos: num_(c.referidos_total), estado: c.estado, enlace: urlSub_('cliente') + '?p=libreta&t=' + c.token,
      codigos: codigosDe_(c).map(function (k) { return { codigo: k.codigo, valor: num_(k.valor), estado: k.estado, vence: k.vence, canjeado: k.canjeado, factura: k.factura, trabajador: k.trabajador }; }),
      sellosLista: leer_('Sellos').filas.filter(function (s) { return s.cliente_id === c.id; }).slice(-15).reverse().map(function (s) { return { fecha: s.fecha, tipo: s.tipo, cantidad: num_(s.cantidad), factura: s.factura, monto: s.monto, trabajador: s.trabajador, estado: s.estado }; })
    }
  };
}
function adminCambiarCel_(d) {
  return conCandado_(function () {
    var c = clientePorCel_(normCel_(d.actual)); if (!c) err_('No hay cliente con el celular actual.');
    var n = normCel_(d.nuevo); if (!n) err_('Celular nuevo no válido.');
    if (clientePorCel_(n)) err_('El celular nuevo ya está registrado.');
    var viejo = c.celular; c.celular = n; guardar_('Clientes', c);
    codigosDe_(c).forEach(function (k) { if (k.estado === 'ACTIVO' || k.estado === 'BLOQUEADO') { k.celular = n; guardar_('Codigos', k); } });
    bitacora_('Administrador', 'Cambio de celular', c.id + ' ' + viejo + ' → ' + n);
    return { ok: true, mensaje: 'Celular cambiado a ' + n + '.' };
  });
}
function adminCambiarCorreo_(d) {
  return conCandado_(function () {
    var c = clientePorCel_(normCel_(d.celular)); if (!c) err_('No hay cliente con ese celular.');
    var n = String(d.correo || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(n)) err_('Escribe un correo válido.');
    if (n === String(c.correo).toLowerCase()) err_('Ese ya es su correo.');
    if (leer_('Clientes').filas.some(function (x) { return x.id !== c.id && String(x.correo).toLowerCase() === n; })) err_('Ese correo ya lo usa otro cliente.');
    var viejo = c.correo; c.correo = n; c.correo_confirmado = 'NO'; guardar_('Clientes', c);
    correoBienvenida_(c, aj_(), false);
    bitacora_('Administrador', 'Cambio de correo', c.id + ' ' + viejo + ' → ' + n);
    return { ok: true, mensaje: 'Correo cambiado a ' + n + '. Le enviamos el correo para confirmarlo.' };
  });
}
function adminAnularSello_(d) {
  return conCandado_(function () {
    var fac = normFac_(d.factura), s = null;
    leer_('Sellos').filas.forEach(function (x) { if (String(x.factura) === fac && x.estado !== 'ANULADO' && (x.tipo === 'Visita' || x.tipo === 'Primera visita (doble)')) s = x; });
    if (!s) err_('No hay un sello activo con la factura ' + fac + '.');
    var c = clientePorId_(s.cliente_id);
    s.estado = 'ANULADO'; s.nota = (s.nota ? s.nota + ' · ' : '') + 'Anulado por administrador: ' + String(d.motivo || '').slice(0, 100); guardar_('Sellos', s);
    if (c) {
      c.sellos = Math.max(0, num_(c.sellos) - num_(s.cantidad));
      var A0 = aj_(); if (num_(c.nivel_alertado) > nivelGanado_(c, A0)) c.nivel_alertado = nivelGanado_(c, A0); // si vuelve a llegar al nivel, recibe otra vez el aviso
      if (s.tipo === 'Primera visita (doble)' && !leer_('Sellos').filas.some(function (x) { return x.cliente_id === c.id && x !== s && x.estado !== 'ANULADO' && esVisita_(x); })) c.primera_visita = '';
      guardar_('Clientes', c); _tab = {};
    }
    bitacora_('Administrador', 'Sello anulado', 'Factura ' + fac + ' ' + (c ? c.nombres : ''));
    return { ok: true, mensaje: 'Sello anulado. ' + (c ? primerNombre_(c.nombres) + ' queda con ' + c.sellos + ' sellos.' : '') };
  });
}
function adminDesbloquearCodigo_(d) {
  return conCandado_(function () {
    var cod = normCod_(d.codigo), k = null;
    leer_('Codigos').filas.forEach(function (x) { if (x.codigo === cod) k = x; });
    if (!k || k.estado !== 'BLOQUEADO') err_('Ese código no está bloqueado.');
    k.estado = 'ACTIVO'; k.intentos = 0; guardar_('Codigos', k);
    bitacora_('Administrador', 'Código desbloqueado', cod);
    return { ok: true, mensaje: 'Código ' + cod + ' activo otra vez.' };
  });
}
function adminCambiarClave_(d) {
  var p = PropertiesService.getScriptProperties();
  if (hash_(String(d.actual || ''), p.getProperty('ADMIN_SAL')) !== p.getProperty('ADMIN_HASH')) err_('La clave actual no es correcta.');
  if (String(d.nueva || '').length < 8) err_('La clave nueva debe tener al menos 8 caracteres.');
  var sal = tokenAzar_(); p.setProperty('ADMIN_SAL', sal); p.setProperty('ADMIN_HASH', hash_(d.nueva, sal));
  return { ok: true, mensaje: 'Clave de administrador cambiada.' };
}

/* ====================== FACTURACIÓN ELECTRÓNICA → SELLOS AUTOMÁTICOS ====================== */
/** llega una factura (del sistema de facturación o del simulador): si el cliente está registrado y el monto alcanza, suma el sello solo */
function facturaRecibir_(d, origen) {
  var cel = normCel_(d.celular);
  if (!cel) return { ok: true, sumado: false, mensaje: 'La factura no trae celular del cliente (consumidor final): no suma sello.' };
  var c = clientePorCel_(cel);
  if (!c || c.estado === 'INACTIVO') return { ok: true, sumado: false, mensaje: 'El celular ' + cel + ' no está registrado en la Libreta: no suma sello.' };
  if (num_(d.monto) < aj_().minimo_factura) return { ok: true, sumado: false, mensaje: 'La factura es menor a ' + dinero_(aj_().minimo_factura) + ': no suma sello.' };
  var r = sumarSello_({ nombre: origen || 'Facturación', id: 'FACT' }, d);
  r.sumado = true; return r;
}
/** puerta para el sistema de facturación real (se activa al conectarlo: propiedad FACT_CLAVE) */
function facturaIntegracion_(d) {
  var k = PropertiesService.getScriptProperties().getProperty('FACT_CLAVE');
  if (!k) err_('La integración con facturación todavía no está activada.');
  if (String(d.clave || '') !== k) err_('Clave de integración no válida.');
  return facturaRecibir_(d, 'Facturación');
}
/** sello manual del personal (solo si la factura no llegó sola): avisa al administrador */
function selloManual_(w, d) {
  var r = sumarSello_({ nombre: w.nombre + ' (manual)', id: w.id }, d);
  try { enviarAdmin_('Sello manual: ' + primerNombre_(r.cliente.nombre || ''), plantillaAdmin_('Sello manual', '<p><b>' + esc_(w.nombre) + '</b> sumó un sello a mano a <b>' + esc_(r.cliente.nombre || '') + '</b> con la factura <b>' + esc_(normFac_(d.factura)) + '</b> por ' + dinero_(d.monto) + '.</p><p>Normalmente los sellos llegan solos con la factura. Revisa si hubo un problema con la facturación.</p>')); } catch (e) { console.error(e); }
  return r;
}

/* ====================== INSTAGRAM: SELLOS POR ETIQUETAS (Fabricio 10-dic-2026) ======================
 * Cada 5 minutos revisarInstagram() le pregunta a Instagram (API oficial de Meta, "Instagram API con inicio de sesión de Instagram"):
 *  1) los mensajes nuevos de @laherenciacafe: ahí llegan las menciones en historias ("te mencionó en su historia") y los códigos TAITA-XXXX
 *     con los que el cliente une su Instagram a su libreta;
 *  2) las publicaciones y reels donde nos etiquetan o mencionan (solo cuentas públicas).
 * Reglas (editables en Premios y reglas): etiquetas_sello (5) = 1 sello "Etiqueta"; máximo etiquetas_dia (1) por día;
 * solo cuentan en los etiquetas_dias_visita (7) días después de una visita con sello; una publicación borrada antes de 24 h no cuenta.
 * Llave: propiedad del script IG_TOKEN (llave de Meta generada en la app "Libreta del Taita"; no caduca). */
var IG_API = 'https://graph.facebook.com/v26.0'; // llave de Meta (inicio de sesión unificado, no caduca)
var IG_CUENTA = 'laherenciacafe';
var IG_ID_CUENTA = '17841447270540211'; // id de Instagram de @laherenciacafe
function igUid_() { return igProp_('IG_USER_ID') || IG_ID_CUENTA; }
var ETQ_REVISION = true; // Fabricio 11-dic: cada etiqueta que cumple las reglas espera que el administrador vea la foto y la apruebe
var ETQ_ESPERA_DIAS = 30; // etiquetas de cuentas que todavía no se unen a una libreta: se guardan 30 días
function igProp_(k, v) { var p = PropertiesService.getScriptProperties(); if (v === undefined) return p.getProperty(k); if (v === null) p.deleteProperty(k); else p.setProperty(k, String(v)); }
function igActivo_() { return !!igProp_('IG_TOKEN'); }
function igFecha_(s) { if (!s) return null; var d = new Date(String(s).replace(/([+-]\d\d)(\d\d)$/, '$1:$2')); return isNaN(d.getTime()) ? null : d; }
function igUsuario_(u) { return String(u || '').trim().replace(/^@+/, '').toLowerCase(); }
function igGet_(ruta, params) {
  var tok = igProp_('IG_TOKEN'); if (!tok) throw new Error('Instagram no está conectado');
  var q = Object.keys(params || {}).map(function (k) { return k + '=' + encodeURIComponent(params[k]); });
  q.push('access_token=' + encodeURIComponent(tok));
  var url = /^https:/.test(ruta) ? ruta : IG_API + ruta + (ruta.indexOf('?') >= 0 ? '&' : '?') + q.join('&');
  var r = UrlFetchApp.fetch(url, { muteHttpExceptions: true }), code = r.getResponseCode(), j = {};
  try { j = JSON.parse(r.getContentText() || '{}'); } catch (e) { }
  if (code >= 300 || j.error) { var e2 = new Error('Instagram ' + code + ': ' + ((j.error && j.error.message) || r.getContentText()).slice(0, 200)); e2.ig = j.error || {}; throw e2; }
  return j;
}
function igPost_(ruta, payload) {
  var tok = igProp_('IG_TOKEN'); if (!tok) return null;
  var r = UrlFetchApp.fetch(IG_API + ruta, { method: 'post', contentType: 'application/json', payload: JSON.stringify(payload), headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
  return r.getResponseCode() < 300;
}
function igResponder_(igsid, payload) {
  // con la llave de Meta se responde desde la cuenta de Instagram; si Meta no lo acepta, se intenta la forma antigua
  if (igPost_('/' + igUid_() + '/messages', payload)) return true;
  return igPost_('/me/messages', payload);
}
/** una sola vez, después de pegar IG_TOKEN en las propiedades del script: comprueba la llave y guarda el id de la cuenta */
function conectarInstagram() {
  var me = igGet_('/' + IG_ID_CUENTA, { fields: 'id,username' });
  igProp_('IG_USER_ID', me.id || IG_ID_CUENTA); igProp_('IG_USUARIO', me.username || ''); igProp_('IG_TOKEN_FECHA', Date.now()); igProp_('IG_ERROR', null);
  instalarRelojInstagram_();
  var msg = 'Instagram conectado: @' + me.username + ' (id ' + me.id + ').';
  Logger.log(msg); return msg;
}
function instalarRelojInstagram_() {
  ScriptApp.getProjectTriggers().forEach(function (tr) { if (tr.getHandlerFunction() === 'revisarInstagram') ScriptApp.deleteTrigger(tr); });
  ScriptApp.newTrigger('revisarInstagram').timeBased().everyMinutes(5).create();
}
/** las llaves de Meta (empiezan con EA) no caducan; solo una llave de Instagram (IG...) se renueva cada 7 días */
function igRenovarToken_() {
  if (!/^IG/.test(igProp_('IG_TOKEN') || '')) return false;
  var f = num_(igProp_('IG_TOKEN_FECHA'));
  if (f && Date.now() - f < 7 * DIA) return false;
  var j = igGet_('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=' + encodeURIComponent(igProp_('IG_TOKEN')));
  if (j.access_token) { igProp_('IG_TOKEN', j.access_token); igProp_('IG_TOKEN_FECHA', Date.now()); return true; }
  return false;
}

/* ---------- lectura de Instagram (sin candado: solo red) ---------- */
/** mensajes recientes: menciones en historias y códigos. Devuelve [{id, fecha, usuario, igsid, texto, historia, enlace}] */
function igLeerMensajes_(desde) {
  var out = [], conv = igGet_('/' + igUid_() + '/conversations', { platform: 'instagram', fields: 'id,updated_time', limit: 25 }).data || [];
  conv.forEach(function (cv) {
    var u = igFecha_(cv.updated_time); if (u && u.getTime() < desde) return;
    var ms = ((igGet_('/' + cv.id, { fields: 'messages.limit(20){id,created_time,from,message,story,attachments}' }).messages) || {}).data || [];
    ms.forEach(function (m) {
      var f = igFecha_(m.created_time); if (!f || f.getTime() < desde) return;
      var fr = m.from || {}; if (igUsuario_(fr.username) === IG_CUENTA || (igProp_('IG_USER_ID') && String(fr.id) === igProp_('IG_USER_ID'))) return; // los nuestros
      var st = m.story && m.story.mention, at = ((m.attachments || {}).data || [])[0] || {}, hist = !!st || at.type === 'story_mention' || /story_mention/.test(JSON.stringify(m.attachments || ''));
      out.push({ id: String(m.id), fecha: f, usuario: igUsuario_(fr.username), igsid: String(fr.id || ''), texto: String(m.message || ''), historia: hist, enlace: (st && st.link) || (at.payload && at.payload.url) || '' });
    });
  });
  return out;
}
/** publicaciones y reels donde nos etiquetan o mencionan (últimos ~3 días) */
function igLeerEtiquetas_() {
  var uid = igUid_();
  var lista = [], lim = Date.now() - 3 * DIA, ruta = '/' + uid + '/tags', p = { fields: 'id,username,timestamp,permalink,media_type', limit: 50 }, vueltas = 0, completa = false;
  while (vueltas++ < 4) {
    var j = igGet_(ruta, p), data = j.data || [];
    data.forEach(function (m) { var f = igFecha_(m.timestamp); lista.push({ id: String(m.id), fecha: f, usuario: igUsuario_(m.username), enlace: m.permalink || '', tipoMedia: m.media_type || '' }); });
    var viejo = data.some(function (m) { var f = igFecha_(m.timestamp); return f && f.getTime() < lim; });
    var after = j.paging && j.paging.cursors && j.paging.cursors.after;
    if (viejo || !data.length || !after) { completa = true; break; }
    p.after = after;
  }
  return { lista: lista, completa: completa };
}

/* ---------- reglas ---------- */
function etqN_(A) { return Math.max(1, Math.round(num_(A.etiquetas_sello)) || 5); }
function clientePorIg_(u) { u = igUsuario_(u); if (!u) return null; var r = null; leer_('Clientes').filas.forEach(function (c) { if (igUsuario_(c.instagram) === u && c.estado !== 'INACTIVO') r = c; }); return r; }
function etqPorId_(id) { var r = null; leer_('Etiquetas').filas.forEach(function (x) { if (String(x.id) === String(id)) r = x; }); return r; }
/** ¿tuvo una visita con sello entre N días antes y el mismo día de la etiqueta? */
function visitaCerca_(c, fEtq, A) {
  var dias = Math.max(1, num_(A.etiquetas_dias_visita) || 7), dE = hoyStr_(fEtq), dI = hoyStr_(sumarDias_(parse_(dE), -dias));
  return leer_('Sellos').filas.some(function (x) { if (x.cliente_id !== c.id || x.estado === 'ANULADO' || !esVisita_(x)) return false; var fv = parse_(x.fecha_visita || x.fecha); if (!fv) return false; var d = hoyStr_(fv); return d >= dI && d <= dE; });
}
/** decide si una etiqueta cuenta. Cambia x (no guarda). Devuelve 'CONTADA' | 'NO CUENTA' | 'ESPERA' | 'SIN LIBRETA' */
function etqEvaluar_(x, A, ahora) {
  var f = parse_(x.fecha), c = clientePorIg_(x.ig_usuario);
  if (/^NO/.test(String(x.aprobada || ''))) { x.estado = 'NO CUENTA'; return x.estado; }
  if (!c) { x.estado = 'SIN LIBRETA'; x.motivo = 'La cuenta @' + x.ig_usuario + ' todavía no está unida a ninguna libreta.'; if (ahora.getTime() - f.getTime() > ETQ_ESPERA_DIAS * DIA) { x.estado = 'NO CUENTA'; x.motivo = 'Nadie unió esta cuenta a su libreta en ' + ETQ_ESPERA_DIAS + ' días.'; } return x.estado; }
  x.cliente_id = c.id; x.cliente = c.nombres;
  if (x.tipo === 'Publicación' && ahora.getTime() - f.getTime() < DIA) { x.estado = 'ESPERA'; x.motivo = 'Se cuenta cuando cumpla 24 horas publicada.'; return x.estado; }
  var dia = hoyStr_(f), maxDia = Math.max(1, num_(A.etiquetas_dia) || 1);
  var mismoDia = leer_('Etiquetas').filas.filter(function (y) { return y !== x && y.cliente_id === c.id && (y.estado === 'CONTADA' || y.estado === 'POR APROBAR') && hoyStr_(parse_(y.fecha)) === dia; }).length;
  if (mismoDia >= maxDia) { x.estado = 'NO CUENTA'; x.motivo = 'Ese día ya contó ' + (maxDia === 1 ? 'una etiqueta' : maxDia + ' etiquetas') + ' (máximo ' + maxDia + ' por día).'; return x.estado; }
  if (!visitaCerca_(c, f, A)) {
    if (hoyStr_(ahora) === dia) { x.estado = 'ESPERA'; x.motivo = 'Esperando el sello de la visita de hoy.'; return x.estado; } // la historia se sube antes de pagar
    x.estado = 'NO CUENTA'; x.motivo = 'No hubo una visita con sello en los ' + (num_(A.etiquetas_dias_visita) || 7) + ' días anteriores.'; return x.estado;
  }
  if (ETQ_REVISION && !x.aprobada) { x.estado = 'POR APROBAR'; x.motivo = 'La Herencia la está revisando.'; etqPendienteNueva_ = true; return x.estado; }
  x.estado = 'CONTADA'; x.motivo = ''; return x.estado;
}
var etqPendienteNueva_ = false;
/** cuando junta N etiquetas contadas sin usar: 1 sello "Etiqueta" */
function etqPremiar_(c, A, ahora) {
  var N = etqN_(A), libres = leer_('Etiquetas').filas.filter(function (y) { return y.cliente_id === c.id && y.estado === 'CONTADA' && !y.sello; }), dados = 0;
  while (libres.length >= N) {
    var lote = libres.splice(0, N), antes = num_(c.sellos), nuevo = Math.min(maxSellos_(A), antes + 1);
    if (nuevo === antes) break; // libreta llena (60): las etiquetas esperan
    var sid = 'E' + fmt_(ahora, 'yyMMddHHmmss') + Math.floor(Math.random() * 90 + 10);
    c.sellos = nuevo; dados++;
    agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: 'Etiqueta', cantidad: 1, factura: sid, monto: '', trabajador: 'Sistema', sellos_despues: nuevo, estado: 'OK', nota: N + ' etiquetas en Instagram (@' + c.instagram + ')', fecha_visita: '' });
    lote.forEach(function (y) { y.sello = sid; guardar_('Etiquetas', y); });
    revisarNivel_(c, A);
  }
  if (dados) { guardar_('Clientes', c); avisoCliente_(c, 'etiqueta', '📲 ¡Ganaste un sello por etiquetarnos!', 'Juntaste ' + N + ' etiquetas de @' + IG_CUENTA + ' en Instagram. Ya tienes ' + num_(c.sellos) + ' sellos. ¡Gracias por compartir La Herencia!'); }
  return dados;
}
function etqProgreso_(c) { return leer_('Etiquetas').filas.filter(function (y) { return y.cliente_id === c.id && y.estado === 'CONTADA' && !y.sello; }).length; }
/** registra una etiqueta nueva (si no existía) y la evalúa */
function etqNueva_(o, A, ahora) {
  if (etqPorId_(o.id)) return null;
  var arch = ''; if (o.blob) { try { arch = guardarArchivo_(o.blob, 'Historia de @' + o.usuario, 'Historia de Instagram que menciona a @' + IG_CUENTA + ' (' + fmt_(o.fecha) + ').'); } catch (e) { console.error(e); } }
  var x = agregar_('Etiquetas', { id: o.id, fecha: fmt_(o.fecha), ig_usuario: o.usuario, tipo: o.tipo, enlace: o.enlace || '', cliente_id: '', cliente: '', estado: '', motivo: '', sello: '', revisada: fmt_(ahora), nota: '', archivo: arch });
  var antes = x.estado; etqEvaluar_(x, A, ahora); guardar_('Etiquetas', x);
  if (x.estado === 'CONTADA') { var c = clientePorId_(x.cliente_id); if (c) etqAvisoConteo_(c, A, ahora, x); }
  return x;
}
function etqAvisoConteo_(c, A, ahora, x) {
  var N = etqN_(A), n = etqProgreso_(c);
  if (n >= N) etqPremiar_(c, A, ahora);
  else avisoCliente_(c, 'etiqueta', '📲 Contamos tu etiqueta', 'Gracias por etiquetarnos en tu ' + (x.tipo === 'Historia' ? 'historia' : 'publicación') + '. Llevas ' + n + ' de ' + N + ' para tu próximo sello.', true);
}
/** vuelve a mirar las que esperan (24 h de las publicaciones, visita del día, cuentas sin libreta) */
function etqRevisarEspera_(A, ahora, vistas) {
  leer_('Etiquetas').filas.forEach(function (x) {
    if (x.estado !== 'ESPERA' && x.estado !== 'SIN LIBRETA') return;
    if (x.tipo === 'Publicación' && vistas && ahora.getTime() - parse_(x.fecha).getTime() >= DIA && !vistas[x.id]) { x.estado = 'NO CUENTA'; x.motivo = 'La publicación se borró (o nos quitaron la etiqueta) antes de 24 horas.'; x.revisada = fmt_(ahora); guardar_('Etiquetas', x); return; }
    if (x.tipo === 'Publicación' && !vistas && ahora.getTime() - parse_(x.fecha).getTime() >= DIA) return; // sin lista de Instagram no se puede confirmar que sigue publicada
    var antes = x.estado + '|' + x.motivo; etqEvaluar_(x, A, ahora);
    if (antes !== x.estado + '|' + x.motivo) { x.revisada = fmt_(ahora); guardar_('Etiquetas', x); if (x.estado === 'CONTADA') { var c = clientePorId_(x.cliente_id); if (c) etqAvisoConteo_(c, A, ahora, x); } }
  });
}
/** código TAITA-XXXX recibido por mensaje: une esa cuenta de Instagram a la libreta */
function igVincularPorCodigo_(m, ahora) {
  var k = (String(m.texto).toUpperCase().match(/TAITA[\s\-]*([2-9A-HJKMNP-Z]{4})/) || [])[1]; if (!k) return null;
  var cod = 'TAITA-' + k, c = null;
  leer_('Clientes').filas.forEach(function (x) { if (x.ig_codigo === cod) c = x; });
  if (!c || !m.usuario) return null;
  var p = String(c.ig_codigo_fecha || ''), fp = parse_(p);
  if (!fp || ahora.getTime() - fp.getTime() > 2 * DIA) { avisoCliente_(c, 'etiqueta', 'Tu código de Instagram venció', 'Abre Fotos y toca "Unir mi Instagram" para recibir uno nuevo.', true); c.ig_codigo = ''; guardar_('Clientes', c); return 'vencido'; }
  var otro = clientePorIg_(m.usuario);
  if (otro && otro.id !== c.id) { avisoCliente_(c, 'etiqueta', 'Esa cuenta ya está unida a otra libreta', 'La cuenta @' + m.usuario + ' ya está unida a otra libreta. Si es tuya, escríbenos por WhatsApp.'); c.ig_codigo = ''; guardar_('Clientes', c); bitacora_('Sistema', 'Instagram duplicado', '@' + m.usuario + ' intentó unirse a ' + c.nombres + ' (ya es de ' + otro.nombres + ')'); return 'duplicado'; }
  var viejo = c.instagram;
  c.instagram = m.usuario; c.ig_vinculado = fmt_(ahora); c.ig_codigo = ''; c.ig_codigo_fecha = ''; guardar_('Clientes', c);
  bitacora_('Sistema', 'Instagram unido', c.nombres + ' → @' + m.usuario + (viejo && viejo !== m.usuario ? ' (antes @' + viejo + ')' : ''));
  avisoCliente_(c, 'etiqueta', '📲 Tu Instagram quedó unido', 'Tu cuenta @' + m.usuario + ' ya está unida a tu libreta. Cada vez que nos etiquetes en Instagram se cuenta sola.');
  try { if (m.igsid) igResponder_(m.igsid, { recipient: { id: m.igsid }, message: { text: '✅ ¡Listo, ' + primerNombre_(c.nombres) + '! Tu Instagram quedó unido a tu Libreta del Taita. Cada ' + etqN_(aj_()) + ' etiquetas a @' + IG_CUENTA + ' (máximo 1 por día, en los días después de tu visita) ganas 1 sello.' } }); } catch (e) { console.error(e); }
  return 'unido';
}
/** el reloj de cada 5 minutos */
var IG_HORARIO = [8, 23]; // de 8:00 a 23:00 revisa cada 5 minutos; fuera de ese horario, una vez por hora (nada se pierde)
function revisarInstagram() {
  if (!igActivo_()) return 'sin conexión';
  var h = Number(fmt_(new Date(), 'HH')), ultRev = num_(igProp_('IG_REVISADO'));
  if ((h < IG_HORARIO[0] || h >= IG_HORARIO[1]) && ultRev && Date.now() - ultRev < 55 * 60000) return 'fuera de horario';
  _tab = {};
  var ahora = new Date(), desde = num_(igProp_('IG_ULT_MSG')) || (ahora.getTime() - DIA), msgs = null, tags = null, errores = [];
  try { igRenovarToken_(); } catch (e) { errores.push('renovar: ' + e.message); }
  try { msgs = igLeerMensajes_(desde - 3600000); } catch (e) { errores.push('mensajes: ' + e.message); }
  try { tags = igLeerEtiquetas_(); } catch (e) { errores.push('etiquetas: ' + e.message); }
  // camino rápido: si no hay mensajes nuevos ni publicaciones nuevas, no se abre la hoja (cada revisión dura ~2 s);
  // las esperas (historias antes de pagar, publicaciones borradas antes de 24 h) se revisan igual cada 30 minutos
  var firma = tags ? tags.lista.map(function (t) { return t.id; }).sort().join(',') : null;
  var vistosMsg = ',' + (igProp_('IG_MSG_VISTOS') || '') + ',';
  var hayNuevo = (msgs && msgs.some(function (m) { var t = m.fecha.getTime(); return t > desde || (t === desde && vistosMsg.indexOf(',' + m.id + ',') < 0); })) || (firma !== null && firma !== (igProp_('IG_FIRMA_TAGS') || ''));
  var ultEspera = num_(igProp_('IG_ESPERA_REV'));
  if (!errores.length && !hayNuevo && ultEspera && ahora.getTime() - ultEspera < 30 * 60000) { igProp_('IG_REVISADO', ahora.getTime()); igProp_('IG_ERROR', null); return 'ok'; }
  // copia de cada historia nueva (Instagram la borra a las 24 h): así el administrador la puede ver en el panel
  (msgs || []).forEach(function (m) { if (m.historia && m.enlace && (m.fecha.getTime() > desde || vistosMsg.indexOf(',' + m.id + ',') < 0)) m.blob = igCopiaHistoria_(m); });
  conCandado_(function () {
    var A = aj_(), ult = desde;
    (msgs || []).sort(function (a, b) { return a.fecha - b.fecha; }).forEach(function (m) {
      if (m.fecha.getTime() > ult) ult = m.fecha.getTime();
      if (m.historia) { if (m.usuario) etqNueva_({ id: 'h' + m.id, fecha: m.fecha, usuario: m.usuario, tipo: 'Historia', enlace: m.enlace, blob: m.blob }, A, ahora); return; }
      if (/TAITA/i.test(m.texto)) { var r = igVincularPorCodigo_(m, ahora); if (r === 'unido') etqRevisarEspera_(A, ahora, null); }
    });
    if (msgs) { igProp_('IG_ULT_MSG', ult); igProp_('IG_MSG_VISTOS', msgs.filter(function (m) { return m.fecha.getTime() === ult; }).map(function (m) { return m.id; }).join(',')); }
    var vistas = null;
    if (tags) {
      if (tags.completa) { vistas = {}; tags.lista.forEach(function (t) { vistas['p' + t.id] = 1; }); }
      tags.lista.forEach(function (t) { if (t.usuario && t.usuario !== IG_CUENTA && t.fecha && ahora.getTime() - t.fecha.getTime() < 3 * DIA) etqNueva_({ id: 'p' + t.id, fecha: t.fecha, usuario: t.usuario, tipo: 'Publicación', enlace: t.enlace }, A, ahora); });
    }
    etqRevisarEspera_(A, ahora, vistas);
  });
  if (etqPendienteNueva_) { etqPendienteNueva_ = false; var ua = num_(igProp_('IG_AVISO_APROBAR')); if (!ua || ahora.getTime() - ua > 60 * 60000) { igProp_('IG_AVISO_APROBAR', ahora.getTime()); try { avisoEquipo_('ADMIN', 'instagram', '📲 Etiquetas por aprobar', 'Llegaron etiquetas de Instagram. Míralas en Etiquetas Instagram › Por aprobar.'); } catch (e) { console.error(e); } } }
  if (firma !== null) igProp_('IG_FIRMA_TAGS', firma);
  igProp_('IG_ESPERA_REV', ahora.getTime());
  igProp_('IG_REVISADO', ahora.getTime());
  if (errores.length) {
    var ant = igProp_('IG_ERROR'); igProp_('IG_ERROR', fmt_(ahora) + ' · ' + errores.join(' | ').slice(0, 400));
    var bloqueo = errores.some(function (x) { return /190|OAuth|token|Session has expired/i.test(x); });
    if (bloqueo && !ant) { try { enviarAdmin_('Instagram desconectado de la Libreta', plantillaAdmin_('Instagram desconectado', '<p>La Libreta no pudo leer Instagram, así que por ahora <b>no se están contando las etiquetas</b>.</p><p>Detalle: ' + esc_(errores.join(' | ')) + '</p><p>Hay que volver a generar la llave de Instagram (IG_TOKEN).</p>')); avisoEquipo_('ADMIN', 'instagram', '⚠️ Instagram desconectado', 'Las etiquetas no se están contando. Hay que reconectar Instagram.'); } catch (e) { console.error(e); } }
    else if (!bloqueo) alertaError_('revisarInstagram', new Error(errores.join(' | ')));
  } else igProp_('IG_ERROR', null);
  return errores.length ? 'con errores' : 'ok';
}

/* ---------- cliente ---------- */
function etiquetasCliente_(c, A, ahora) {
  var N = etqN_(A), mias = leer_('Etiquetas').filas.filter(function (y) { return y.cliente_id === c.id; });
  var cod = c.ig_codigo && parse_(c.ig_codigo_fecha) && ahora.getTime() - parse_(c.ig_codigo_fecha).getTime() < 2 * DIA ? c.ig_codigo : '';
  return {
    activo: igActivo_(), cuenta: IG_CUENTA, instagram: c.instagram ? '@' + c.instagram : '', codigo: cod, N: N, llenas: Math.min(N, etqProgreso_(c)),
    porDia: Math.max(1, num_(A.etiquetas_dia) || 1), diasVisita: num_(A.etiquetas_dias_visita) || 7,
    sellos: leer_('Sellos').filas.filter(function (x) { return x.cliente_id === c.id && x.tipo === 'Etiqueta' && x.estado !== 'ANULADO'; }).length,
    lista: mias.slice(-8).reverse().map(function (y) { var f = parse_(y.fecha); return { fecha: f ? fechaCorta_(f) : '', tipo: y.tipo, estado: y.estado === 'ANULADA' ? 'NO CUENTA' : y.estado, motivo: y.estado === 'ANULADA' ? 'La Herencia la revisó y no cuenta.' : y.motivo }; })
  };
}
/** copia de una historia (foto o video hasta 6 MB) para el panel; si Instagram no la deja bajar, queda sin copia */
function igCopiaHistoria_(m) {
  try {
    var r = UrlFetchApp.fetch(m.enlace, { muteHttpExceptions: true, followRedirects: true });
    if (r.getResponseCode() >= 300) return null;
    var b = r.getBlob(), tipo = String(b.getContentType() || '');
    if (!/^(image|video)\//.test(tipo) || b.getBytes().length > 6 * 1024 * 1024) return null;
    return b.setName('historia_' + m.usuario + (/video/.test(tipo) ? '.mp4' : '.jpg'));
  } catch (e) { return null; }
}
/** el cliente escribe su usuario de Instagram y queda unido al instante (sin código) */
function igUnir_(d) {
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var u = igUsuario_(String(d.usuario || '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').split(/[/?#]/)[0]);
    if (!/^[a-z0-9._]{1,30}$/.test(u)) err_('Escribe tu usuario de Instagram, por ejemplo @tu.usuario');
    if (u === IG_CUENTA) err_('Ese es el Instagram de La Herencia. Escribe el tuyo.');
    if (c.instagram === u) return { ok: true, instagram: '@' + u, mensaje: 'Tu Instagram ya estaba unido.' };
    var otro = clientePorIg_(u), ahora = new Date();
    if (otro && otro.id !== c.id) {
      bitacora_('Sistema', 'Instagram duplicado', '@' + u + ' intentó unirse a ' + c.nombres + ' (ya es de ' + otro.nombres + ')');
      try { avisoEquipo_('ADMIN', 'instagram', '📲 Instagram repetido', primerNombre_(c.nombres) + ' quiso unir @' + u + ', que ya está en la libreta de ' + primerNombre_(otro.nombres) + '. Revisa en Etiquetas Instagram si te escriben.'); } catch (e) { console.error(e); }
      err_('Esa cuenta ya está unida a otra libreta. Si es tuya, escríbenos por WhatsApp y lo revisamos.');
    }
    var viejo = c.instagram;
    c.instagram = u; c.ig_vinculado = fmt_(ahora); c.ig_codigo = ''; c.ig_codigo_fecha = ''; guardar_('Clientes', c);
    bitacora_(c.nombres, 'Instagram unido', '@' + u + (viejo && viejo !== u ? ' (antes @' + viejo + ')' : '') + ' · escrito en la app');
    etqRevisarEspera_(aj_(), ahora, null);
    return { ok: true, instagram: '@' + u, mensaje: '¡Listo! Tu Instagram @' + u + ' quedó unido. Cada vez que nos menciones se cuenta sola.' };
  });
}
/** el cliente pide un código para unir su Instagram (opción de respaldo) */
function igCodigo_(d) {
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var ahora = new Date(), cod;
    if (c.ig_codigo && parse_(c.ig_codigo_fecha) && ahora.getTime() - parse_(c.ig_codigo_fecha).getTime() < 2 * DIA) cod = c.ig_codigo;
    else {
      var usados = {}; leer_('Clientes').filas.forEach(function (x) { if (x.ig_codigo) usados[x.ig_codigo] = 1; });
      do { cod = 'TAITA-' + codigoAzar_().slice(0, 4); } while (usados[cod]);
      c.ig_codigo = cod; c.ig_codigo_fecha = fmt_(ahora); guardar_('Clientes', c);
    }
    return { ok: true, codigo: cod, cuenta: IG_CUENTA, enlace: 'https://ig.me/m/' + IG_CUENTA };
  });
}

/* ---------- administrador ---------- */
function adminEtiquetas_(d) {
  var A = aj_(), N = etqN_(A), cl = leer_('Clientes').filas;
  var lista = leer_('Etiquetas').filas.slice(-300).reverse().map(function (y) { var f = parse_(y.fecha); return { id: y.id, hoy: f ? fmt_(f, 'yyyy-MM-dd') === fmt_(new Date(), 'yyyy-MM-dd') : false, archivo: !!y.archivo, fecha: f ? fechaCorta_(f) + ' · ' + fmt_(f, 'HH:mm') : '', usuario: y.ig_usuario, tipo: y.tipo, enlace: y.tipo === 'Publicación' ? y.enlace : '', cliente: y.cliente, estado: y.estado, motivo: y.motivo, sello: !!y.sello, nota: y.nota }; });
  var rev = num_(igProp_('IG_REVISADO'));
  return {
    ok: true, conectado: igActivo_(), cuenta: igProp_('IG_USUARIO') || IG_CUENTA, revisado: rev ? fechaCorta_(new Date(rev)) + ' · ' + fmt_(new Date(rev), 'HH:mm') : '', error: igProp_('IG_ERROR') || '',
    reglas: { N: N, porDia: Math.max(1, num_(A.etiquetas_dia) || 1), diasVisita: num_(A.etiquetas_dias_visita) || 7 },
    porAprobar: leer_('Etiquetas').filas.filter(function (y) { return y.estado === 'POR APROBAR'; }).length,
    unidos: cl.filter(function (c) { return c.instagram; }).map(function (c) { return { id: c.id, nombre: c.nombres, instagram: '@' + c.instagram, desde: c.ig_vinculado ? fechaCorta_(parse_(c.ig_vinculado)) : '', llevan: etqProgreso_(c) }; }),
    lista: lista
  };
}
function adminEtiqueta_(d) {
  return conCandado_(function () {
    var A = aj_(), ahora = new Date(), quien = d._admin || 'Administrador', motivo = String(d.motivo || '').trim().slice(0, 120);
    if (d.op === 'desunir') {
      var cu = clientePorId_(d.cliente_id); if (!cu) err_('Cliente no encontrado.');
      var era = cu.instagram; cu.instagram = ''; cu.ig_vinculado = ''; cu.ig_codigo = ''; guardar_('Clientes', cu);
      bitacora_(quien, 'Instagram separado', cu.nombres + ' (@' + era + ') ' + motivo);
      return { ok: true, mensaje: 'Listo: @' + era + ' ya no está unido a la libreta de ' + primerNombre_(cu.nombres) + '.' };
    }
    var x = etqPorId_(d.id); if (!x) err_('Etiqueta no encontrada.');
    var c = x.cliente_id ? clientePorId_(x.cliente_id) : clientePorIg_(x.ig_usuario);
    if (d.op === 'anular') {
      if (x.estado === 'ANULADA') err_('Ya estaba anulada.');
      if (!motivo) err_('Escribe el motivo.');
      var msg = 'Etiqueta anulada.';
      if (x.sello) { // ya se usó en un sello: se quita ese sello y las otras etiquetas del lote vuelven a contar
        var sid = x.sello;
        leer_('Sellos').filas.forEach(function (s) { if (s.factura === sid && s.tipo === 'Etiqueta' && s.estado !== 'ANULADO') { s.estado = 'ANULADO'; s.nota += ' · Anulado: ' + motivo; guardar_('Sellos', s); if (c) { c.sellos = Math.max(0, num_(c.sellos) - num_(s.cantidad)); guardar_('Clientes', c); } } });
        leer_('Etiquetas').filas.forEach(function (y) { if (y.sello === sid && y !== x) { y.sello = ''; guardar_('Etiquetas', y); } });
        msg += ' Se quitó el sello que había dado' + (c ? ': ' + primerNombre_(c.nombres) + ' queda con ' + c.sellos + ' sellos.' : '.');
      }
      x.estado = 'ANULADA'; x.sello = ''; x.nota = 'Anulada por ' + quien + ': ' + motivo; x.revisada = fmt_(ahora); guardar_('Etiquetas', x);
      bitacora_(quien, 'Etiqueta anulada', x.id + ' @' + x.ig_usuario + ' ' + motivo);
      if (c && etqPremiar_(c, A, ahora)) msg += ' Con sus otras etiquetas válidas ya junta ' + etqN_(A) + ', así que conserva 1 sello.';
      return { ok: true, mensaje: msg };
    }
    if (d.op === 'aprobar') {
      if (x.estado !== 'POR APROBAR') err_('Esa etiqueta ya no está esperando aprobación.');
      x.aprobada = fmt_(ahora) + ' ' + quien; etqPendienteNueva_ = false; etqEvaluar_(x, A, ahora); x.revisada = fmt_(ahora); guardar_('Etiquetas', x);
      bitacora_(quien, 'Etiqueta aprobada', x.id + ' @' + x.ig_usuario);
      if (x.estado !== 'CONTADA') return { ok: true, mensaje: 'Aprobada, pero no cuenta: ' + x.motivo };
      var c0 = clientePorId_(x.cliente_id), s0 = num_(c0.sellos); etqAvisoConteo_(c0, A, ahora, x);
      return { ok: true, mensaje: '✓ Cuenta. ' + primerNombre_(c0.nombres) + (num_(c0.sellos) > s0 ? ' completó ' + etqN_(A) + ' y ganó 1 sello.' : ' lleva ' + etqProgreso_(c0) + ' de ' + etqN_(A) + '.') };
    }
    if (d.op === 'rechazar') {
      if (x.estado !== 'POR APROBAR') err_('Esa etiqueta ya no está esperando aprobación.');
      var mot = motivo || 'No tiene relación con La Herencia.';
      x.aprobada = 'NO ' + fmt_(ahora) + ' ' + quien; x.estado = 'NO CUENTA'; x.motivo = 'La Herencia la revisó: ' + mot; x.revisada = fmt_(ahora); guardar_('Etiquetas', x);
      bitacora_(quien, 'Etiqueta rechazada', x.id + ' @' + x.ig_usuario + ' ' + mot);
      return { ok: true, mensaje: 'Listo: esa etiqueta no cuenta.' };
    }
    if (d.op === 'contar') { // el administrador decide que sí cuenta (por ejemplo, la visita se registró tarde)
      if (x.estado === 'CONTADA') err_('Ya cuenta.');
      if (!c) err_('Esa cuenta de Instagram no está unida a ninguna libreta.');
      x.cliente_id = c.id; x.cliente = c.nombres; x.estado = 'CONTADA'; x.motivo = ''; x.aprobada = fmt_(ahora) + ' ' + quien; x.nota = 'Contada a mano por ' + quien + (motivo ? ': ' + motivo : ''); x.revisada = fmt_(ahora); guardar_('Etiquetas', x);
      bitacora_(quien, 'Etiqueta contada a mano', x.id + ' @' + x.ig_usuario);
      var antes = num_(c.sellos); etqAvisoConteo_(c, A, ahora, x);
      return { ok: true, mensaje: 'Contada. ' + primerNombre_(c.nombres) + (num_(c.sellos) > antes ? ' completó ' + etqN_(A) + ' y ganó 1 sello.' : ' lleva ' + etqProgreso_(c) + ' de ' + etqN_(A) + '.') };
    }
    err_('Acción no válida.');
  });
}
function adminRevisarInstagram_() { var r = revisarInstagram(); _tab = {}; return { ok: true, mensaje: r === 'sin conexión' ? 'Instagram todavía no está conectado.' : r === 'ok' ? 'Listo: revisé Instagram ahora.' : 'Revisé, pero hubo un problema. Mira el detalle arriba.' }; }

/* ====================== API (la llaman las páginas) ====================== */
var _hayCorreos = false;
function api(accion, d) {
  d = d || {};
  _tab = {};
  try {
    var r, w;
    switch (accion) {
      case 'registrar': r = registrar_(d); break;
      case 'reenviarEnlace': r = reenviarEnlace_(d); break;
      case 'entrar': r = entrar_(d); break;
      case 'libreta': r = libretaPorToken_(d.t); break;
      case 'selloFaltante': r = selloFaltante_(d); break;
      case 'historial': r = historial_(d); break;
      case 'confirmar': if (!confirmarCorreo_(d.t)) err_('Ese enlace no es válido. Si ya estás registrado, usa "Recuperar mi libreta".'); r = libretaPorToken_(d.t); r.confirmado = true; break;
      case 'inicio': r = inicio_(d); break;
      case 'subirFoto': r = subirFoto_(d); break;
      case 'pushGuardar': r = pushGuardar_(d); break;
      case 'avisosLeidos': r = avisosLeidos_(d); break;
      case 'pkRetoEntrar': r = pkRetoEntrar_(); break;
      case 'pkEntrar': r = pkEntrar_(d); break;
      case 'clientePkOpciones': r = clientePkOpciones_(d); break;
      case 'clientePkGuardar': r = clientePkGuardar_(d); break;
      case 'staffPkOpciones': w = sesion_(d.s, 'staff'); r = pkOpcionesRegistro_('S|' + w.id, w.nombre + ' · Personal La Herencia'); break;
      case 'staffPkGuardar': w = sesion_(d.s, 'staff'); r = staffPkGuardar_(w, d); break;
      case 'igCodigo': r = igCodigo_(d); break;
      case 'igUnir': r = igUnir_(d); break;
      case 'galeria': r = galeria_(d); break;
      case 'votar': r = votar_(d); break;
      case 'reto': r = reto_(d); break;
      case 'pista': r = pista_(d); break;
      case 'miFoto': r = miFoto_(d); break;
      case 'fotoPedirEliminar': r = fotoPedirEliminar_(d); break;
      case 'fotoPermiso': r = fotoPermiso_(d); break;
      case 'regaloCrear': r = regaloCrear_(d); break;
      case 'regaloVer': r = regaloVer_(d); break;
      case 'regaloReclamar': r = regaloReclamar_(d); break;
      case 'staffRegalo': w = sesion_(d.s, 'staff'); r = staffRegalo_(w, d); break;
      case 'staffRegistrar': w = sesion_(d.s, 'staff'); r = staffRegistrar_(w, d); break;
      case 'staffSinCodigo': w = sesion_(d.s, 'staff'); r = staffSinCodigo_(w, d); break;
      case 'staffEnlace': w = sesion_(d.s, 'staff'); r = staffEnlace_(w, d); break;
      case 'usarNivel': r = usarNivel_(d.t); break;
      case 'staffNombres': r = staffNombres_(); break;
      case 'staffLogin': r = staffLogin_(d); break;
      case 'staffAvisos': sesion_(d.s, 'staff'); var pcS = premiosAdmin_(new Date()).porCobrar; var Ac = aj_(), ahC = new Date(); r = { ok: true, cumples: leer_('Clientes').filas.filter(function (c) { if (c.estado === 'INACTIVO') return false; var cu = cumpleInfo_(c, Ac, ahC); return cu && cu.hoy && !cu.entregado; }).map(function (c) { return { nombre: c.nombres, celular: c.celular }; }), avisos: avisosEquipo_('PERSONAL'), porCobrar: pcS.length, urgentes: pcS.filter(function (k) { return k.dias <= 1; }).length, integracion: !!PropertiesService.getScriptProperties().getProperty('FACT_CLAVE') }; break;
      case 'staffSalir': PropertiesService.getScriptProperties().deleteProperty('S_' + d.s); r = { ok: true }; break;
      case 'buscarCliente': w = sesion_(d.s, 'staff'); r = buscarCliente_(w, d); break;
      case 'sumarSello': w = sesion_(d.s, 'staff'); r = sumarSello_(w, d); break;
      case 'staffSelloManual': w = sesion_(d.s, 'staff'); r = selloManual_(w, d); break;
      case 'facturaIntegracion': r = facturaIntegracion_(d); break;
      case 'canjear': w = sesion_(d.s, 'staff'); r = canjear_(w, d); break;
      case 'regaloActivar': w = sesion_(d.s, 'staff'); r = regaloActivar_(w, d); break;
      case 'entregarPostre': w = sesion_(d.s, 'staff'); r = entregarPostre_(w, d); break;
      case 'reenviarBienvenida': w = sesion_(d.s, 'staff'); r = reenviarBienvenidaStaff_(w, d); break;
      case 'adminEstado': r = adminEstado_(); break;
      case 'adminCrear': r = adminCrear_(d); break;
      case 'adminLogin': r = adminLogin_(d); break;
      case 'adminRecuperar': r = adminRecuperar_(); break;
      case 'adminRestablecer': r = adminRestablecer_(d); break;
      default:
        if (accion.indexOf('admin') !== 0) err_('Acción no válida.');
        d._admin = sesion_(d.s, 'admin').nombre; // quién hace la acción (para la bitácora y las fotos eliminadas)
        var f = {
          adminDatos: adminDatos_, adminGuardarAjustes: adminGuardarAjustes_, adminTrabajador: adminTrabajador_, adminCliente: adminCliente_,
          adminCambiarCel: adminCambiarCel_, adminCambiarCorreo: adminCambiarCorreo_, adminFotos: adminFotos_, adminInsignias: adminInsignias_, adminInsigniaPremio: adminInsigniaPremio_, adminArchivo: adminArchivo_, adminFoto: adminFoto_, adminRegalos: adminRegalos_, adminRegalo: adminRegalo_, adminEtiquetas: adminEtiquetas_, adminEtiqueta: adminEtiqueta_, adminRevisarInstagram: adminRevisarInstagram_, adminAnularSello: adminAnularSello_, adminDesbloquearCodigo: adminDesbloquearCodigo_, adminCambiarClave: adminCambiarClave_,
          adminPush: pushAdmin_, adminSimularFactura: function (x) { return facturaRecibir_(x, 'Facturación (prueba)'); }, adminCanjear: function (x) { return canjear_({ nombre: 'Administrador' }, x); }, adminReclamo: adminReclamo_, adminRegaloActivar: function (x) { return regaloActivar_({ nombre: 'Administrador' }, x); }, adminTotpIniciar: adminTotpIniciar_, adminTotpActivar: adminTotpActivar_, adminTotpDesactivar: adminTotpDesactivar_, adminPkOpciones: adminPkOpciones_, adminPkGuardar: adminPkGuardar_, adminPkBorrar: adminPkBorrar_,
          adminResumenAhora: function () { resumenSemanal_(); return { ok: true, mensaje: 'Resumen enviado a tu correo.' }; },
          adminReenviar: function (x) { var c = clientePorCel_(normCel_(x.celular)); if (!c) err_('Cliente no encontrado.'); correoBienvenida_(c, aj_(), true); return { ok: true, mensaje: 'Reenviado a ' + c.correo }; }
        }[accion];
        if (!f) err_('Acción no válida.');
        r = f(d);
    }
    if (_hayCorreos) { try { procesarCola(); } catch (e) { } }
    return r;
  } catch (e) {
    if (e && e.message === 'SESION') return { ok: false, sesion: true, error: 'Tu sesión terminó. Vuelve a entrar con tu clave.' };
    if (e && e.usuario) return { ok: false, error: e.message };
    try { console.error(accion + ': ' + (e && e.stack || e)); } catch (x) { }
    alertaError_(accion, e);
    return { ok: false, error: 'Ocurrió un error. Intenta de nuevo. (' + (e && e.message || e) + ')' };
  }
}

/* ====================== FOTOS DE CLIENTES ====================== */
/** quién puede subir: un sello de visita en los últimos 7 días y máximo N fotos por semana */
function fotosInfo_(c, A, ahora) {
  var sem = sumarDias_(ahora, -7).getTime();
  var visita = leer_('Sellos').filas.some(function (x) { return x.cliente_id === c.id && x.estado !== 'ANULADO' && (x.tipo === 'Visita' || x.tipo === 'Primera visita (doble)') && parse_(x.fecha).getTime() >= sem; });
  var mias = leer_('Fotos').filas.filter(function (f) { return f.cliente_id === c.id; });
  var semana = mias.filter(function (f) { return parse_(f.fecha).getTime() >= sem; }).length;
  var motivo = !visita ? 'Puedes subir fotos durante los 7 días después de tu visita (con tu sello).' : (semana >= A.fotos_semana ? 'Ya subiste ' + A.fotos_semana + ' fotos esta semana. ¡Gracias! Vuelve a intentar en unos días.' : '');
  return {
    puede: !motivo, motivo: motivo,
    rechazadas: mias.filter(function (f) { return f.estado === 'ELIMINADA' && f.eliminada_motivo !== 'Lo pidió el cliente' && /^No aprobada/.test(String(f.eliminada_motivo)) && parse_(f.eliminada_fecha || f.fecha).getTime() >= sumarDias_(ahora, -30).getTime(); }).map(function (f) { return { id: f.id, fecha: fechaCorta_(parse_(f.fecha)), motivo: String(f.eliminada_motivo).replace(/^No aprobada:?\s*/, '') }; }),
    lista: mias.filter(function (f) { return f.estado !== 'RETIRADA' && f.estado !== 'ELIMINADA'; }).slice(-6).reverse().map(function (f) { return { id: f.id, fecha: fechaCorta_(parse_(f.fecha)), estado: f.estado, mini: f.miniatura, texto: f.texto, redes: redesOk_(f), enConcurso: f.estado === 'APROBADA' && f.concurso === fmt_(ahora, 'yyyy-MM'), pide: !!f.pide_eliminar }; })
  };
}
/* Archivos (fotos y comprobantes) se guardan como BORRADORES de Gmail de la cuenta del sistema:
   así no hace falta el permiso de Drive. Cada borrador lleva la imagen adjunta. */
function guardarArchivo_(blob, asunto, cuerpo) {
  var dr = GmailApp.createDraft('', '[Libreta del Taita] ' + asunto, cuerpo + '\n\n(Archivo guardado por el sistema. No enviar ni borrar.)', { attachments: [blob] });
  return 'g:' + dr.getId();
}
function leerArchivo_(ref) {
  ref = String(ref || '');
  if (ref.indexOf('g:') !== 0) err_('Archivo no disponible.');
  var at = GmailApp.getDraft(ref.slice(2)).getMessage().getAttachments()[0];
  if (!at) err_('Archivo no disponible.');
  return 'data:' + (at.getContentType() || 'image/jpeg') + ';base64,' + Utilities.base64Encode(at.getBytes());
}
function adminArchivo_(d) {
  var ref = '';
  if (d.foto) leer_('Fotos').filas.forEach(function (f) { if (f.id === d.foto) ref = f.archivo_id; });
  if (d.regalo) leer_('Regalos').filas.forEach(function (g) { if (g.id === d.regalo) ref = g.comprobante_id; });
  if (d.etiqueta) { var et = etqPorId_(d.etiqueta); ref = et ? et.archivo : ''; }
  return { ok: true, img: leerArchivo_(ref) };
}
/* Prueba del almacén de archivos (borradores de Gmail). Se puede ejecutar desde el editor. */
function probarAlmacen() {
  var r = guardarArchivo_(Utilities.newBlob([255, 216, 255, 217], 'image/jpeg', 'prueba.jpg'), 'Prueba', 'Prueba del sistema');
  var ok = leerArchivo_(r).indexOf('data:image/jpeg;base64,') === 0;
  GmailApp.getDraft(r.slice(2)).deleteDraft();
  Logger.log(ok ? 'Almacén OK' : 'Almacén FALLÓ');
  return ok;
}
function subirFoto_(d) {
  var img = String(d.img || ''), mini = String(d.mini || '');
  if (!/^data:image\/jpeg;base64,/.test(img) || !/^data:image\/jpeg;base64,/.test(mini)) err_('La foto no se pudo leer. Intenta con otra.');
  if (img.length > 2800000) err_('La foto es muy pesada. Intenta con otra.');
  if (mini.length > 45000) err_('La foto no se pudo preparar. Intenta con otra.');
  if (!d.autoriza) err_('Marca la casilla para participar en el concurso.');
  if (textoSospechoso_(d.texto)) err_('El texto de la foto no puede llevar enlaces, correos ni números de teléfono.');
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var A = aj_(), ahora = new Date(), info = fotosInfo_(c, A, ahora);
    if (!info.puede) err_(info.motivo);
    var id = idNuevo_('Fotos', 'F', 5);
    var blob = Utilities.newBlob(Utilities.base64Decode(img.split(',')[1]), 'image/jpeg', id + ' ' + primerNombre_(c.nombres) + ' ' + fmt_(ahora, 'yyyy-MM-dd') + '.jpg');
    var arch = guardarArchivo_(blob, 'Foto ' + id + ' · ' + c.nombres, 'Cliente ' + c.id + ' ' + c.nombres + ' · ' + String(d.texto || '').slice(0, 140) + ' · Concurso: SI · Redes y publicidad: ' + (d.redes ? 'SI' : 'NO') + ' · ' + PERMISO_FOTO_V);
    agregar_('Fotos', { id: id, fecha: fmt_(ahora), cliente_id: c.id, cliente: c.nombres, celular: c.celular, archivo_id: arch, texto: String(d.texto || '').slice(0, 140), autoriza: 'SI', estado: 'PENDIENTE', revisado: '', miniatura: mini, autoriza_redes: d.redes ? 'SI' : 'NO', permiso_fecha: fmt_(ahora), permiso_texto: PERMISO_FOTO_V });
    bitacora_(c.nombres, 'Foto subida', id);
    return { ok: true, mensaje: '¡Gracias! Recibimos tu foto. Cuando la aprobemos entra a la votación del mes. Hay 2 premios de ' + A.premio_foto + ' sellos: la más votada por el público y la más creativa, elegida por La Herencia.', libreta: estadoLibreta_(c, A, ahora) };
  });
}
function adminFotos_(d) {
  var est = String(d.estado || 'PENDIENTE');
  var l = leer_('Fotos').filas.filter(function (f) {
    if (est === 'ELIMINADA') return f.estado === 'ELIMINADA';
    if (est === 'BANCO') return (f.estado === 'APROBADA' || f.estado === 'GANADORA') && redesOk_(f);
    return est === 'TODAS' || f.estado === est;
  }).slice(-60).reverse();
  return { ok: true, fotos: l.map(function (f) { return { id: f.id, fecha: String(f.fecha).slice(0, 16), cliente: f.cliente, nombre: primerNombre_(f.cliente) + ' ' + String(f.cliente).split(' ').slice(-1)[0].charAt(0) + '.', texto: f.texto, conTexto: f.mostrar_texto !== 'NO', estado: f.estado, pide: !!f.pide_eliminar, elegida: f.elegida_lh === 'SI', premio: f.premio === 'HERENCIA' ? 'Elegida por La Herencia' : (f.estado === 'GANADORA' ? 'Elegida por el público' : ''), votos: num_(f.votos), concurso: f.concurso, mini: f.miniatura, redes: redesOk_(f), permiso: String(f.permiso_fecha || f.fecha).slice(0, 10), eliminadaPor: f.eliminada_por, eliminadaFecha: String(f.eliminada_fecha || '').slice(0, 16), eliminadaMotivo: f.eliminada_motivo }; }) };
}
function adminFoto_(d) {
  return conCandado_(function () {
    var f = null; leer_('Fotos').filas.forEach(function (x) { if (x.id === d.id) f = x; });
    if (!f) err_('Foto no encontrada.');
    var op = String(d.op), ahora = new Date();
    if (op === 'aprobar') { var eraPend = f.estado === 'PENDIENTE'; f.mostrar_texto = d.conTexto === false ? 'NO' : 'SI'; f.estado = 'APROBADA'; f.concurso = fmt_(ahora, 'yyyy-MM'); f.votos = num_(f.votos); if (eraPend) try { correoFotoAprobada_(clientePorId_(f.cliente_id), f); } catch (e) { console.error(e); } }
    else if (op === 'rechazar') { if (f.estado !== 'PENDIENTE') err_('Solo se eliminan así las fotos por revisar.'); var mot = String(d.motivo || '').slice(0, 80); borrarFoto_(f, d._admin || 'Administrador', 'No aprobada' + (mot ? ': ' + mot : '')); avisoNoAprobada_(f, mot); return { ok: true, mensaje: 'Listo: la foto no se aprobó y se le avisó al cliente.' }; }
    else if (op === 'eliminarPedido') { borrarFoto_(f, d._admin || 'Administrador', 'Lo pidió el cliente'); return { ok: true, mensaje: 'Listo: la foto se eliminó por completo.' }; }
    else if (op === 'conTexto' || op === 'sinTexto') { if (f.estado !== 'APROBADA' && f.estado !== 'GANADORA') err_('Primero aprueba la foto.'); f.mostrar_texto = op === 'conTexto' ? 'SI' : 'NO'; guardar_('Fotos', f); bitacora_(d._admin || 'Administrador', 'Foto ' + (op === 'conTexto' ? 'con' : 'sin') + ' mensaje', f.id); return { ok: true, mensaje: op === 'conTexto' ? 'Listo: la foto se muestra con su mensaje.' : 'Listo: la foto se muestra sin mensaje.' }; }
    else if (op === 'elegirLH' || op === 'quitarLH') {
      if (f.estado !== 'APROBADA' || f.concurso !== fmt_(ahora, 'yyyy-MM')) err_('Solo puedes elegir una foto que está en la votación de este mes.');
      if (op === 'elegirLH') leer_('Fotos').filas.forEach(function (x) { if (x.id !== f.id && x.concurso === f.concurso && x.elegida_lh === 'SI') { x.elegida_lh = ''; guardar_('Fotos', x); } });
      f.elegida_lh = op === 'elegirLH' ? 'SI' : ''; guardar_('Fotos', f);
      bitacora_(d._admin || 'Administrador', op === 'elegirLH' ? 'Elegida por La Herencia' : 'Quitó Elegida por La Herencia', f.id + ' ' + f.cliente);
      return { ok: true, mensaje: op === 'elegirLH' ? 'Listo: es la foto "Elegida por La Herencia" de este mes. El día 1 recibe sus sellos. Puedes cambiarla hasta fin de mes.' : 'Listo: quitaste la elección. Elige otra antes de fin de mes.' };
    }
    else if (op === 'quitarRedes') { f.autoriza_redes = 'NO'; f.permiso_fecha = fmt_(ahora); }
    else if (op === 'quitar') { if (f.estado !== 'APROBADA') err_('Solo se puede sacar una foto que está en votación.'); f.estado = 'RECHAZADA'; f.autoriza_redes = 'NO'; f.elegida_lh = ''; }
    else err_('Acción no válida.');
    f.revisado = fmt_(ahora); guardar_('Fotos', f);
    bitacora_('Administrador', 'Foto ' + f.estado.toLowerCase(), f.id + ' ' + f.cliente);
    return { ok: true, mensaje: op === 'aprobar' ? 'Aprobada: ya está en la galería para votar.' : (op === 'quitar' ? 'Listo: la foto salió de la votación y del banco de contenido.' : (op === 'quitarRedes' ? 'Listo: quedó registrado que ya no se puede usar en redes. Si está publicada, bórrala de Instagram y Facebook.' : 'Listo: la foto se eliminó.')) };
  });
}
/** galería del concurso del mes (fotos aprobadas) y el voto del cliente */
function galeria_(d) {
  var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
  var mes = fmt_(new Date(), 'yyyy-MM'), voto = '';
  leer_('Votos').filas.forEach(function (v) { if (v.cliente_id === c.id && v.concurso === mes) voto = v.foto_id; });
  var fotos = leer_('Fotos').filas.filter(function (f) { return f.estado === 'APROBADA' && f.concurso === mes; })
    .map(function (f) { return { id: f.id, nombre: primerNombre_(f.cliente), texto: textoPublico_(f), votos: num_(f.votos), mia: f.cliente_id === c.id, mini: f.miniatura }; });
  fotos.sort(function (a, b) { return b.votos - a.votos; });
  var gs = leer_('Fotos').filas.filter(function (f) { return f.estado === 'GANADORA'; }), ult = '';
  gs.forEach(function (f) { if (String(f.concurso) > ult) ult = String(f.concurso); });
  var ganadoras = gs.filter(function (f) { return String(f.concurso) === ult; }).map(function (f) { var pm = String(f.concurso).split('-'); return { nombre: primerNombre_(f.cliente), mes: f.concurso, mesTxt: MESES[Number(pm[1]) - 1], mini: f.miniatura, texto: textoPublico_(f), premio: f.premio === 'HERENCIA' ? 'HERENCIA' : 'PUBLICO', votos: num_(f.votos) }; });
  ganadoras.sort(function (a, b) { return a.premio === 'PUBLICO' ? -1 : (b.premio === 'PUBLICO' ? 1 : 0); });
  var gan = ganadoras[0] || null;
  return { ok: true, fotos: fotos, voto: voto, puedeVotar: c.correo_confirmado === 'SI', cierra: fechaCorta_(sumarDias_(parse_(fmt_(sumarDias_(parse_(mes + '-01 12:00:00'), 32), 'yyyy-MM') + '-01 12:00:00'), -1)), anterior: gan, ganadoras: ganadoras };
}
function votar_(d) {
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    if (c.correo_confirmado !== 'SI') err_('Para votar primero confirma tu correo (revisa el correo de bienvenida).');
    if (c.primera_visita !== 'SI') err_('Podrás votar después de tu primera visita con sello. ¡Te esperamos!');
    var mes = fmt_(new Date(), 'yyyy-MM'), f = null;
    leer_('Fotos').filas.forEach(function (x) { if (x.id === d.foto) f = x; });
    if (!f || f.estado !== 'APROBADA' || f.concurso !== mes) err_('Esa foto ya no está en concurso.');
    if (f.cliente_id === c.id) err_('No puedes votar por tu propia foto. ¡Pídele a tus amigos que voten por ella!');
    if (leer_('Votos').filas.some(function (v) { return v.cliente_id === c.id && v.concurso === mes; })) err_('Ya votaste este mes. ¡Gracias!');
    agregar_('Votos', { fecha: fmt_(new Date()), concurso: mes, cliente_id: c.id, foto_id: f.id });
    f.votos = num_(f.votos) + 1; guardar_('Fotos', f);
    return galeria_(d);
  });
}
/* Permiso de imagen (Ley Orgánica de Protección de Datos Personales): 2 permisos separados.
   - concurso (obligatorio): la foto se muestra en la votación de la app.
   - redes (opcional): La Herencia puede publicarla en redes y publicidad con el nombre del cliente.
   Por decisión de Fabricio (28-nov-2026) el cliente NO puede retirar permisos ni borrar fotos desde la app: la ÚNICA forma es pedirlo
   en persona en el local; SOLO un administrador la elimina desde el panel (borrarFoto_), y queda registrado quién, cuándo y por qué. Desde la app solo puede DAR el permiso de redes si no lo dio al subir. Fotos antiguas (antes de v2) tenían un solo permiso que incluía redes. */
var PERMISO_FOTO_V = 'permiso-foto v2 (2026-11-28)';
/** el mensaje del cliente solo se muestra si el administrador lo aprobó con mensaje (fotos antiguas: sí) */
function textoPublico_(f) { return f.mostrar_texto === 'NO' ? '' : String(f.texto || ''); }
function redesOk_(f) { return f.autoriza_redes ? f.autoriza_redes === 'SI' : f.autoriza === 'SI'; }
function fotoDelCliente_(d) {
  var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
  var f = null; leer_('Fotos').filas.forEach(function (x) { if (x.id === d.foto && x.cliente_id === c.id) f = x; });
  if (!f) err_('Foto no encontrada.');
  return { c: c, f: f };
}
/** borra una foto por completo (archivo + miniatura). Los votos y sellos ya dados no cambian. */
function borrarFoto_(f, quien, motivo) {
  if (f.estado === 'ELIMINADA') err_('Esa foto ya fue eliminada.');
  var antes = f.estado;
  f.estado = 'ELIMINADA'; f.autoriza_redes = 'NO'; f.miniatura = '';
  f.eliminada_por = quien; f.eliminada_fecha = fmt_(new Date()); f.eliminada_motivo = motivo || 'No aprobada en revisión';
  try { GmailApp.getDraft(String(f.archivo_id).slice(2)).deleteDraft(); } catch (e) { }
  f.archivo_id = ''; guardar_('Fotos', f);
  bitacora_(quien, 'Foto eliminada' + (motivo ? ' (' + motivo + ')' : ''), f.id + ' ' + f.cliente + ' · estaba ' + antes);
  if (antes === 'APROBADA' || antes === 'GANADORA') try { enviarAdmin_('Foto eliminada: ' + primerNombre_(f.cliente), plantillaAdmin_('Foto eliminada', '<p><b>' + esc_(quien) + '</b> eliminó la foto ' + f.id + ' de <b>' + esc_(f.cliente) + '</b> (' + esc_(f.eliminada_motivo) + ').</p><p>Si estaba publicada en Instagram, Facebook o TikTok, hay que borrarla también.</p>')); } catch (e) { }
}
/** foto completa del propio cliente (para armar su imagen de "Vota por mi foto") */
function miFoto_(d) {
  var x = fotoDelCliente_(d);
  if (['RETIRADA', 'RECHAZADA', 'ELIMINADA'].indexOf(x.f.estado) >= 0) err_('Esa foto ya no está disponible.');
  return { ok: true, img: leerArchivo_(x.f.archivo_id), texto: textoPublico_(x.f), nombre: primerNombre_(x.c.nombres), invitar: urlSub_('cliente') + '?inv=' + x.c.id + '&vf=' + x.f.id };
}
/** el cliente da el permiso de redes (si no lo dio al subir). Retirar permisos solo lo hace un administrador. */
function fotoPermiso_(d) {
  return conCandado_(function () {
    var x = fotoDelCliente_(d), f = x.f, ahora = new Date();
    if (String(d.op) !== 'darRedes') err_('Para cambiar el permiso de una foto, pídelo en persona en La Herencia.');
    if (['RETIRADA', 'RECHAZADA', 'ELIMINADA'].indexOf(f.estado) >= 0) err_('Esa foto ya no está disponible.');
    f.autoriza_redes = 'SI'; f.permiso_fecha = fmt_(ahora); guardar_('Fotos', f);
    bitacora_(x.c.nombres, 'Permiso de foto: redes SI', f.id);
    return { ok: true, mensaje: '¡Gracias! Podremos compartir tu foto en nuestras redes con tu nombre.', libreta: estadoLibreta_(x.c, aj_(), ahora) };
  });
}
/** el cliente pide que eliminen su foto: el administrador recibe el aviso y la elimina con un toque */
function fotoPedirEliminar_(d) {
  return conCandado_(function () {
    var x = fotoDelCliente_(d), f = x.f, ahora = new Date();
    if (['RETIRADA', 'ELIMINADA'].indexOf(f.estado) >= 0) err_('Esa foto ya no está disponible.');
    if (!f.pide_eliminar) {
      f.pide_eliminar = fmt_(ahora); guardar_('Fotos', f);
      bitacora_(x.c.nombres, 'Pidió eliminar su foto', f.id);
      try { enviarAdmin_('Pidieron eliminar una foto: ' + primerNombre_(x.c.nombres), plantillaAdmin_('Eliminar foto', '<p><b>' + esc_(x.c.nombres) + '</b> pidió que eliminen su foto ' + f.id + ' (' + fechaCorta_(parse_(f.fecha)) + ').</p><p>Entra al panel, Fotos: la verás marcada con "El cliente pidió eliminarla" y el botón "Eliminar ya".</p>')); } catch (e) { console.error(e); }
    }
    return { ok: true, mensaje: 'Listo: le avisamos a La Herencia. Tu foto se eliminará pronto.', libreta: estadoLibreta_(x.c, aj_(), ahora) };
  });
}
/** foto no aprobada: correo y aviso al celular del cliente */
function avisoNoAprobada_(f, motivo) {
  try {
    var c = clientePorId_(f.cliente_id); if (!c) return;
    var t = '¡Hola, ' + esc_(primerNombre_(c.nombres)) + '! Revisamos tu foto del ' + fechaCorta_(parse_(f.fecha)) + ' y esta vez no la pudimos aprobar' + (motivo ? ' (' + esc_(motivo) + ')' : '') + '.';
    if (c.correo_confirmado === 'SI') encolar_(c.correo, 'Tu foto no fue aprobada', plantilla_('Tu foto no fue aprobada', '<p>' + t + '</p><p>No te preocupes: puedes subir otra foto de tu visita y participar en la Foto del mes.</p>', { texto: 'Subir otra foto', url: urlLibreta_(c) }), 'foto', 3, c.id);
    else avisoCliente_(c, 'foto', 'Tu foto no fue aprobada', 'Revisamos tu foto y esta vez no la pudimos aprobar. Puedes subir otra.');
  } catch (e) { console.error(e); }
}
/** el día 1 cierra el concurso del mes anterior: 2 premios a 2 fotos de personas distintas.
 *  "Elegida por La Herencia" = la que marcó el administrador. "Elegida por el público" = la más votada
 *  sin contar la elegida por La Herencia ni otra foto de esa misma persona (empate: la que se subió primero). */
function cerrarConcurso_(ahora) {
  var mes = fmt_(sumarDias_(parse_(fmt_(ahora, 'yyyy-MM') + '-01 12:00:00'), -2), 'yyyy-MM'), A = aj_();
  var todas = leer_('Fotos').filas.filter(function (f) { return f.estado === 'APROBADA' && f.concurso === mes; });
  var lh = null; todas.forEach(function (f) { if (f.elegida_lh === 'SI') lh = f; });
  var pub = todas.filter(function (f) { return num_(f.votos) > 0 && f !== lh && !(lh && f.cliente_id === lh.cliente_id); });
  pub.sort(function (a, b) { return (num_(b.votos) - num_(a.votos)) || (parse_(a.fecha).getTime() - parse_(b.fecha).getTime()); });
  var g1 = pub.length ? premiarFoto_(pub[0], 'PUBLICO', mes, A, ahora) : null;
  var g2 = lh ? premiarFoto_(lh, 'HERENCIA', mes, A, ahora) : null;
  if (!lh && todas.length) try { enviarAdmin_('Foto del mes: no se eligió la más creativa', plantillaAdmin_('Foto del mes', '<p>En ' + esc_(mes) + ' nadie marcó la foto "Elegida por La Herencia", así que ese premio quedó sin entregar.</p><p>Este mes elígela en el panel, Fotos &gt; Aprobadas, botón "Elegir como la más creativa", antes de fin de mes.</p>')); } catch (e) { }
  return g1 || g2;
}
function premiarFoto_(f, premio, mes, A, ahora) {
  var c = clientePorId_(f.cliente_id);
  if (!c) return null;
  aplicarVencimiento_(c, A, ahora);
  var antes = num_(c.sellos), nuevo = Math.min(maxSellos_(A), antes + A.premio_foto), lh = premio === 'HERENCIA', nom = lh ? 'Elegida por La Herencia' : 'Elegida por el público';
  c.sellos = nuevo; reiniciarReloj_(c, A, ahora);
  agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: 'Foto del mes', cantidad: nuevo - antes, factura: '', monto: '', trabajador: 'Sistema', sellos_despues: nuevo, estado: 'OK', nota: nom + ': foto ' + f.id + (lh ? '' : ' con ' + num_(f.votos) + ' votos') + ' (' + mes + ')' });
  revisarNivel_(c, A); guardar_('Clientes', c);
  f.estado = 'GANADORA'; f.premio = premio; guardar_('Fotos', f);
  correoFotoGanadora_(c, nuevo - antes, premio);
  bitacora_('Sistema', 'Foto del mes · ' + nom, mes + ' ' + f.id + ' ' + c.nombres + (lh ? '' : ' (' + num_(f.votos) + ' votos)'));
  try { enviarAdmin_('Foto del mes (' + nom + '): ' + primerNombre_(c.nombres), plantillaAdmin_('Foto del mes · ' + nom, '<p>La foto de <b>' + esc_(c.nombres) + '</b> ' + (lh ? 'fue la elegida por La Herencia' : 'ganó con <b>' + num_(f.votos) + ' votos</b>') + ' y recibió ' + (nuevo - antes) + ' sellos.</p><p>' + (redesOk_(f) ? 'Autorizó usarla en redes: la encuentras en el panel, Fotos &gt; Banco de contenido (' + f.id + ').' : 'No autorizó usarla en redes: no la publiques.') + '</p>')); } catch (e) { }
  return f;
}
/** el 25 de cada mes recuerda al administrador elegir la foto más creativa */
function recordarElegirLH_(ahora) {
  var mes = fmt_(ahora, 'yyyy-MM'), n = 0, ya = false;
  leer_('Fotos').filas.forEach(function (f) { if (f.estado === 'APROBADA' && f.concurso === mes) { n++; if (f.elegida_lh === 'SI') ya = true; } });
  if (!n || ya) return false;
  enviarAdmin_('Elige la foto más creativa del mes', plantillaAdmin_('Foto del mes', '<p>Hay <b>' + n + ' foto' + (n === 1 ? '' : 's') + '</b> en la votación de este mes y todavía no eliges la "Elegida por La Herencia".</p><p>Entra al panel, Fotos &gt; Aprobadas, y toca "Elegir como la más creativa" antes de fin de mes. El día 1 recibe sus sellos.</p>'));
  return true;
}

/* ====================== PÁGINAS WEB ====================== */
/** datos públicos para la pantalla de registro (niveles, mínimo y quién invita) */
function inicio_(d) {
  var A = aj_(), r = { ok: true, v: VERSION, niveles: niveles_(A).map(function (l) { return [l.n, l.s, l.v]; }), minimo: A.minimo_factura, escalones: escalones_(A) };
  if (d && d.inv) { var ci = clientePorId_(String(d.inv)); if (ci && ci.estado !== 'INACTIVO') { r.inv = ci.id; r.invNombre = primerNombre_(ci.nombres);
    if (d.vf) leer_('Fotos').filas.forEach(function (f) { if (f.id === String(d.vf) && f.cliente_id === ci.id && f.estado === 'APROBADA') r.vf = { id: f.id, mini: f.miniatura, texto: textoPublico_(f) }; }); } }
  return r;
}
/** API para las pantallas publicadas fuera de Google (GitHub Pages): POST texto JSON {accion, d} */
function doPost(e) {
  var r;
  try {
    var b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    r = api(String(b.accion || ''), b.d || {});
  } catch (x) { r = { ok: false, error: 'Solicitud no válida.' }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
/** respaldo: las mismas pantallas servidas por Google (funcionan en incógnito o con una sola cuenta) */
function doGet(e) {
  try {
    var u = ScriptApp.getService().getUrl();
    var t = leer_('Ajustes'); t.filas.forEach(function (f) { if (f.clave === 'url_app' && !f.valor && /\/exec$/.test(u)) { f.valor = u; guardar_('Ajustes', f); } });
  } catch (x) { }
  var html = reemplazar_(PAGINAS.app, { '/*CONFIG*/': 'var CONFIG={gas:true};', '%%LOGO%%': 'data:image/png;base64,' + IMG.logo, '%%TAITA%%': 'data:image/png;base64,' + IMG.taita, '%%PLATO%%': 'data:image/jpeg;base64,' + IMG.plato, '%%SALON%%': 'data:image/jpeg;base64,' + IMG.salon });
  return HtmlService.createHtmlOutput(html).setTitle('La Libreta del Taita')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/** reemplazo literal en orden (sin interpretar $ en el texto) */
function reemplazar_(html, mapa) {
  Object.keys(mapa).forEach(function (k) { html = html.split(k).join(mapa[k]); });
  return html;
}

/* ====================== CORREOS ====================== */
function encolar_(para, asunto, html, tipo, prio, clienteId) {
  if (!para) return;
  agregar_('Correos', { fecha: fmt_(new Date()), para: para, asunto: asunto + ASUNTO_FIN, tipo: tipo, prioridad: prio, estado: 'PENDIENTE', enviado: '', cliente_id: clienteId || '', cuerpo: html });
  _hayCorreos = true;
  if (clienteId && tipo !== 'bienvenida' && tipo !== 'extranamos') { var cp = clientePorId_(clienteId); if (cp) avisoCliente_(cp, tipo, asunto, textoAviso_(html), true); }
}
function correosEnviadosDia_(dia) { return leer_('Correos').filas.filter(function (m) { return m.estado === 'ENVIADO' && String(m.enviado).slice(0, 10) === dia; }).length; }
/** envía la cola por prioridad mientras haya cupo; lo que no alcanza sale al día siguiente */
function procesarCola() {
  var l = LockService.getScriptLock(); if (!l.tryLock(20000)) return;
  try {
    _tab = {};
    var cola = leer_('Correos').filas.filter(function (m) { return m.estado === 'PENDIENTE'; });
    if (!cola.length) return;
    cola.sort(function (a, b) { return (num_(a.prioridad) - num_(b.prioridad)) || (a._fila - b._fila); });
    var cupo = MailApp.getRemainingDailyQuota() - 2; // se reservan 2 para alertas al administrador
    var imgs = imagenesCorreo_();
    for (var i = 0; i < cola.length && cupo > 0; i++) {
      var m = cola[i];
      try {
        GmailApp.sendEmail(m.para, m.asunto, texto_(m.cuerpo), { htmlBody: m.cuerpo, inlineImages: imgs, name: 'La Herencia', replyTo: correoDueno_() });
        m.estado = 'ENVIADO'; m.cuerpo = '';
      } catch (e) { m.estado = 'ERROR'; m.cuerpo = 'ERROR: ' + e.message; }
      m.enviado = fmt_(new Date()); guardar_('Correos', m); cupo--;
    }
    revisarCupoHoy_();
  } finally { l.releaseLock(); }
}
/** versión en texto simple del correo (ayuda a no caer en spam) */
function texto_(html) {
  var t = String(html || '').replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, function (m, u, x) { return x.replace(/<[^>]+>/g, '') + ': ' + u.replace(/&amp;/g, '&'); })
    .replace(/<(br|\/p|\/tr|\/h1|\/div)[^>]*>/gi, '\n').replace(/<td[^>]*>/gi, ' ').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  return t.split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(function (l, i, a) { return l || (i && a[i - 1]); }).join('\n').trim();
}
function imagenesCorreo_() { return { logo: Utilities.newBlob(Utilities.base64Decode(IMG.logo), 'image/png', 'logo.png') }; }
function enviarAdmin_(asunto, html) {
  avisoEquipo_('ADMIN', 'admin', asunto, textoAviso_(html));
  var A = aj_();
  if (!A.correo_admin) return;
  GmailApp.sendEmail(A.correo_admin, asunto + ASUNTO_FIN, texto_(html), { htmlBody: html, inlineImages: imagenesCorreo_(), name: 'Libreta del Taita (sistema)' });
  pushAdminEnviar_(asunto, textoAviso_(html));
  agregar_('Correos', { fecha: fmt_(new Date()), para: A.correo_admin, asunto: asunto + ASUNTO_FIN, tipo: 'admin', prioridad: 0, estado: 'ENVIADO', enviado: fmt_(new Date()), cliente_id: '', cuerpo: '' });
}
function revisarCupoHoy_() {
  var A = aj_(), hoy = hoyStr_(), p = PropertiesService.getScriptProperties();
  if (p.getProperty('ALERTA_DIA') === hoy) return;
  var n = correosEnviadosDia_(hoy);
  if (n > A.alerta_dia) { p.setProperty('ALERTA_DIA', hoy); enviarAdmin_('Alerta de cupo de correos', plantillaAdmin_('Alerta de cupo de correos', '<p>Hoy ya se enviaron <b>' + n + ' correos</b> (límite gratuito de Gmail ≈ 100 por día).</p>' + textoWorkspace_())); }
}
function textoWorkspace_() { return '<p>Si esto se repite, conviene pasar a <b>Google Workspace (≈ $7 al mes)</b>, que permite unos 1.500 correos por día. Mientras tanto el sistema manda primero los correos importantes y deja el resto para mañana temprano.</p>'; }

function plantilla_(titulo, cuerpo, boton) {
  var b = boton ? '<tr><td align="center" style="padding:6px 24px 26px"><a href="' + esc_(boton.url) + '" style="display:inline-block;background:#5D6E48;color:#ffffff;text-decoration:none;font:bold 16px Arial,sans-serif;padding:14px 26px;border-radius:10px">' + esc_(boton.texto) + '</a></td></tr>' : '';
  return '<div style="background:#efe7cf;padding:18px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#EFDFAB;border-radius:14px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a">' +
    '<tr><td align="center" style="background:#5D6E48;padding:18px 10px 12px"><img src="cid:logo" width="150" alt="La Herencia" style="display:block;width:150px;height:auto"><div style="font:bold 18px Georgia,serif;color:#EFDFAB;margin-top:6px">La Libreta del Taita</div></td></tr>' +
    '<tr><td style="padding:22px 24px 8px"><h1 style="font:bold 22px Georgia,serif;color:#5D6E48;margin:0 0 12px">' + titulo + '</h1><div style="font-size:15px;line-height:1.55">' + cuerpo + '</div></td></tr>' + b +
    '<tr><td style="background:#000;color:#EFDFAB;padding:14px 20px;font-size:12px;line-height:1.5;text-align:center">' + LOCAL.nombre + ' · ' + LOCAL.dir + '<br>' + LOCAL.tel + ' · Lunes a sábado 9:00–22:00<br><span style="color:#EFDFAB">🔒 La Herencia nunca te pedirá claves, datos bancarios ni pagos por correo o WhatsApp.</span><br><span style="color:#bbb">Recibes este correo porque te uniste a La Libreta del Taita. Si ya no quieres recibirlos, responde BAJA.</span></td></tr></table></div>';
}
function plantillaAdmin_(titulo, cuerpo) { return plantilla_(titulo, cuerpo, null); }
function urlLibreta_(c) { return urlSub_('cliente') + '?p=libreta&t=' + c.token; }
function cajaNiveles_(A) {
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:10px 0 6px;border-collapse:collapse">' + niveles_(A).map(function (l) {
    return '<tr><td style="padding:7px 10px;border:1px solid #5D6E48;background:#fff;font-weight:bold;color:#5D6E48">Nivel ' + l.n + '</td><td style="padding:7px 10px;border:1px solid #5D6E48;background:#fff">' + l.s + ' sellos' + '' + '</td><td style="padding:7px 10px;border:1px solid #5D6E48;background:#fff;color:#BA824A;font-weight:bold;text-align:right">' + dinero_(l.v) + '</td></tr>';
  }).join('') + '</table>';
}
function correoBienvenida_(c, A, reenvio) {
  var n = esc_(primerNombre_(c.nombres));
  var cuerpo = reenvio ? '<p>Hola ' + n + ', aquí está el enlace a tu libreta. Guárdalo o agrégalo a la pantalla de inicio de tu celular.</p>' :
    '<p>Hola ' + n + ', ya eres parte de <b>La Libreta del Taita</b>.</p>' +
    '<p>Por cada factura: ' + escalones_(A).map(function (t, i) { return '<b>' + dinero_(t) + (i === escalones_(A).length - 1 ? ' o más' : '') + '</b> = ' + (i + 1) + (i ? ' sellos' : ' sello'); }).join(' · ') + '. <b>Tu primera visita te regala 1 sello extra.</b></p>' + cajaNiveles_(A) +
    '<p style="font-size:13px"><b>Tus sellos no vencen.</b> Y si vienes una vez por semana durante ' + num_(A.racha_semanas) + ' semanas seguidas, ganas <b>1 sello extra de racha</b> 🔥.</p>' +
    '<p><b>Primero confirma tu correo</b> con el botón de abajo. Así verás tu libreta en vivo.</p>';
  encolar_(c.correo, reenvio ? 'Tu enlace a Mi Libreta' : '¡Bienvenido, ' + primerNombre_(c.nombres) + '!', plantilla_(reenvio ? 'Tu libreta' : '¡Bienvenido a la familia!', cuerpo, { texto: reenvio ? 'Ver mi libreta' : 'Confirmar mi correo', url: urlApp_() + '?p=confirmar&t=' + c.token }), 'bienvenida', 1, c.id);
}
function correoNivel_(c, g, A) {
  if (c.correo_confirmado !== 'SI') return;
  var lv = niveles_(A)[g - 1], sig = niveles_(A)[g];
  var cuerpo = '<p>¡' + esc_(primerNombre_(c.nombres)) + ', completaste el <b>nivel ' + g + '</b> y ganaste <b style="color:#BA824A">' + dinero_(lv.v) + ' de consumo</b>!</p>' +
    '<p><b>¿Usarlo o seguir?</b></p><p>• <b>Usarlo:</b> en tu libreta toca "Usar mis ' + dinero_(lv.v) + '". Recibes un código para mostrar en caja y tus sellos vuelven a cero.</p>' +
    (sig ? '<p>• <b>Seguir:</b> no hagas nada y sigue juntando para el nivel ' + sig.n + ' (' + dinero_(sig.v) + '). Este nivel ya está asegurado.</p>' : '<p>Llenaste la libreta: úsalo cuando quieras.</p>');
  encolar_(c.correo, '¡Completaste el nivel ' + g + '! Ganaste ' + dinero_(lv.v), plantilla_('¡Nivel ' + g + ' completo!', cuerpo, { texto: 'Ver mi libreta', url: urlLibreta_(c) }), 'nivel', 2, c.id);
}
function correoCodigo_(c, cod, valor, vence) {
  var cuerpo = '<p>Tu gift card de <b style="color:#BA824A">' + dinero_(valor) + '</b> está lista:</p>' +
    '<div style="text-align:center;margin:14px 0"><span style="display:inline-block;background:#5D6E48;color:#EFDFAB;font:bold 30px Courier New,monospace;letter-spacing:4px;padding:12px 18px;border-radius:10px">' + cod + '</span></div>' +
    '<p>Muéstrala en caja junto con tu celular. <b>Tienes hasta el ' + fechaLarga_(vence) + ' para usarla; si no la usas, la pierdes.</b></p>' +
    '<p style="font-size:13px">Se usa completa en una sola visita, sin vuelto ni efectivo. Si después del descuento pagas ' + dinero_(aj_().minimo_factura) + ' o más, igual sumas tu sello.</p>';
  encolar_(c.correo, 'Tu gift card de ' + dinero_(valor) + ': ' + cod, plantilla_('Tu gift card', cuerpo, { texto: 'Ver mi libreta', url: urlLibreta_(c) }), 'codigo', 1, c.id);
}
function correoCompadre_(inv, amigo) {
  // el aviso en la campana y el push llegan siempre, aunque no haya confirmado su correo
  if (inv.correo_confirmado !== 'SI') { avisoCliente_(inv, 'compadre', '🤝 ¡Sello Compadre! ' + primerNombre_(amigo.nombres) + ' vino por ti', 'Ganaste 1 sello porque ' + primerNombre_(amigo.nombres) + ', tu amigo invitado, ya vino a La Herencia. ¡Gracias por recomendarnos!'); return; }
  var cuerpo = '<p>' + esc_(primerNombre_(amigo.nombres)) + ' vino por invitación tuya y ya consumió. ¡Ganaste un <b style="color:#BA824A">sello Compadre</b>!</p><p>Gracias por recomendarnos.</p>';
  encolar_(inv.correo, '¡Sello Compadre! ' + primerNombre_(amigo.nombres) + ' vino por ti', plantilla_('Hereda tu mesa', cuerpo, { texto: 'Ver mi libreta', url: urlLibreta_(inv) }), 'compadre', 3, inv.id);
}
function correoCanje_(c, k, trabajador) {
  var cuerpo = '<p>Hola ' + esc_(primerNombre_(c.nombres)) + ', usaste tu gift card de <b>' + dinero_(k.valor) + '</b> (código ' + k.codigo + ') el ' + fechaLarga_(parse_(k.canjeado)) + '. Te atendió <b>' + esc_(trabajador) + '</b>.</p><p>Si no fuiste tú, responde a este correo.</p><p>Tu libreta empezó de nuevo: ¡a juntar sellos!</p>';
  encolar_(c.correo, 'Usaste tu gift card de ' + dinero_(k.valor), plantilla_('¡Gracias por venir!', cuerpo, { texto: 'Ver mi libreta', url: urlLibreta_(c) }), 'canje', 1, c.id);
}

function correoFotoGanadora_(c, n, premio) {
  if (c.correo_confirmado !== 'SI') return;
  var cuerpo = '<p>¡' + esc_(primerNombre_(c.nombres)) + ', ' + (premio === 'HERENCIA' ? 'en La Herencia elegimos tu foto como la más creativa del mes: es la <b>Foto del mes · Elegida por La Herencia</b>!' : 'tu foto fue la más votada y ganó la <b>Foto del mes · Elegida por el público</b>!') + '</p><p>Te sumamos <b style="color:#BA824A">' + n + ' sellos</b> de premio. Gracias por compartir tu visita con nosotros.</p>';
  encolar_(c.correo, '¡Tu foto ganó! +' + n + ' sellos', plantilla_('La Foto del mes', cuerpo, { texto: 'Ver mi libreta', url: urlLibreta_(c) }), 'foto', 2, c.id);
}

/* ====================== TAREA DIARIA (8:00) ====================== */
/** copia de seguridad diaria (Fabricio 2-dic): 30 archivos "Respaldo Libreta" que se van rotando, uno por día.
 *  Solo usa el permiso de Hojas de cálculo que la app ya tiene (no pide permisos nuevos de Drive). */
function respaldoDiario_() {
  var pr = PropertiesService.getScriptProperties(), ahora = new Date(), hoy = fmt_(ahora, 'yyyy-MM-dd');
  if (pr.getProperty('RESPALDO_DIA') === hoy) return 'ya';
  var ids = JSON.parse(pr.getProperty('RESPALDO_IDS') || '[]'), slot = Math.floor(parse_(hoy).getTime() / DIA) % 30, dst = null;
  if (ids[slot]) { try { dst = SpreadsheetApp.openById(ids[slot]); } catch (e) { dst = null; } }
  if (!dst) { dst = SpreadsheetApp.create('Respaldo Libreta del Taita ' + (slot + 1) + ' de 30'); ids[slot] = dst.getId(); pr.setProperty('RESPALDO_IDS', JSON.stringify(ids)); }
  var src = ss_(), hojas = src.getSheets();
  hojas.forEach(function (sh) {
    var v = sh.getDataRange().getValues(), t = dst.getSheetByName(sh.getName()) || dst.insertSheet(sh.getName());
    t.clear(); if (v.length && v[0].length) t.getRange(1, 1, v.length, v[0].length).setValues(v);
  });
  dst.getSheets().forEach(function (t) { if (!src.getSheetByName(t.getName()) && dst.getSheets().length > 1) dst.deleteSheet(t); });
  try { dst.rename('Respaldo Libreta del Taita ' + (slot + 1) + ' de 30 · ' + hoy); } catch (e) { }
  pr.setProperty('RESPALDO_DIA', hoy);
  return 'ok ' + (slot + 1);
}
/* ---------- Mantener las pestañas livianas: las filas viejas pasan a "Archivo ..." (no se borra nada) ----------
 * Avisos y Correos se leen en cada consulta; si crecen sin fin, la app se pone lenta. Como las filas se agregan
 * en orden, las viejas están arriba: se copian a la pestaña de archivo y se quitan de un solo bloque. */
var ARCHIVAR = [
  { hoja: 'Avisos', dias: 90, puede: function (x) { return true; } },
  { hoja: 'Correos', dias: 30, puede: function (x) { return x.estado !== 'PENDIENTE'; } },
  { hoja: 'Bitacora', dias: 180, puede: function (x) { return true; } }
];
function archivarViejos_(ahora) {
  var n = 0;
  ARCHIVAR.forEach(function (a) {
    conCandado_(function () {
      _tab = {}; var t = leer_(a.hoja), lim = sumarDias_(ahora, -a.dias).getTime(), k = 0;
      for (var i = 0; i < t.filas.length && k < 3000; i++) { var f = parse_(t.filas[i].fecha); if (!f || f.getTime() >= lim || !a.puede(t.filas[i])) break; k++; }
      if (k < 50) return; // se archiva por bloques, para no tocar la hoja todos los días
      var vals = t.sh.getRange(2, 1, k, t.cab.length).getValues();
      var nom = 'Archivo ' + a.hoja, ar = ss_().getSheetByName(nom);
      if (!ar) { ar = ss_().insertSheet(nom); ar.getRange(1, 1, 1, t.cab.length).setValues([t.cab]).setFontWeight('bold'); ar.setFrozenRows(1); }
      ar.getRange(ar.getLastRow() + 1, 1, k, t.cab.length).setValues(vals);
      t.sh.deleteRows(2, k); _tab = {}; n += k;
    });
  });
  return n;
}
/** cada lunes: copia de todos los datos (sin fotos) a un correo de OTRA cuenta (ajuste correo_respaldo). Si la cuenta del sistema se bloquea, los datos siguen a salvo. */
function respaldoCorreo_() {
  var A = aj_(), para = String(A.correo_respaldo || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(para)) return true; // no configurado: no hay nada que hacer
  var blobs = [], hoy = hoyStr_();
  ss_().getSheets().forEach(function (sh) {
    var nom = sh.getName(); if (/^Archivo |^Descuentos /.test(nom)) return;
    var v = sh.getDataRange().getValues(); if (!v.length) return;
    var cab = v[0], quitar = cab.map(function (h, i) { return ['miniatura', 'cuerpo', 'token', 'passkeys', 'push', 'hash', 'sal'].indexOf(String(h)) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
    var csv = v.map(function (r) { return r.map(function (x, i) { if (quitar.indexOf(i) >= 0) return ''; if (Object.prototype.toString.call(x) === '[object Date]') x = fmt_(x); x = String(x === null || x === undefined ? '' : x); return /[",\n;]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(','); }).join('\n');
    blobs.push(Utilities.newBlob('\ufeff' + csv, 'text/csv', nom + '.csv'));
  });
  var zip = Utilities.zip(blobs, 'Libreta del Taita - copia ' + hoy + '.zip');
  GmailApp.sendEmail(para, 'Copia semanal de La Libreta del Taita (' + hoy + ')' + ASUNTO_FIN, 'Adjunto va la copia semanal de los datos de La Libreta del Taita (sin fotos ni claves). Guárdala: sirve para recuperar todo si algún día la cuenta del sistema falla.', { attachments: [zip], name: 'Libreta del Taita (sistema)' });
  bitacora_('Sistema', 'Copia semanal enviada', ocultarCorreo_(para));
  return true;
}
function tareaDiaria() {
  _tab = {};
  try { respaldoDiario_(); } catch (e) { console.error('respaldo: ' + e); alertaError_('respaldo diario', e); }
  var ahora = new Date(), A = aj_(), dia = Number(fmt_(ahora, 'u')), fecha = Number(fmt_(ahora, 'd'));
  conCandado_(function () { vencerRegalos_(ahora); });
  conCandado_(function () {
    // 1. racha (viernes) y recordatorio de los 45 días (Fabricio 10-dic: ya no hay reloj)
    var semHoy = semana_(ahora);
    leer_('Clientes').filas.forEach(function (c) {
      if (c.estado === 'INACTIVO') return;
      var cambio = false;
      if (c.vence) { aplicarVencimiento_(c, A, ahora); cambio = true; }
      try { if (dia === 5 && avisoRacha_(c, A, ahora, semHoy)) cambio = true; } catch (e) { console.error(e); }
      var extr = false; try { extr = avisoExtranamos_(c, A, ahora); if (extr) cambio = true; } catch (e) { console.error(e); }
      // 2. cumpleaños
      var cu = cumpleInfo_(c, A, ahora);
      if (cu && cu.hoy && String(c.cumple_anio) !== String(cu.anio) && c.correo_confirmado === 'SI') {
        c.cumple_anio = String(cu.anio); cambio = true;
        encolar_(c.correo, '¡Feliz cumpleaños, ' + primerNombre_(c.nombres) + '!', plantilla_('¡Feliz cumpleaños!', '<p>El Taita y toda La Herencia te desean un gran día.</p><p>Tienes un <b style="color:#BA824A">postre de regalo</b> con tu consumo, <b>solo hoy</b>. Ven a La Herencia y, al pagar, comparte tu número de celular en caja.</p>', { texto: 'Ver mi libreta', url: urlLibreta_(c) }), 'cumple', 4, c.id);
      }
      // 3. cerca del premio: le faltan 1 o 2 sellos y hace 7 días o más que no viene (una vez por premio y por reloj)
      if (!extr && avisoCerca_(c, A, ahora)) cambio = true;
      if (cambio) guardar_('Clientes', c);
    });
    // 3. códigos
    leer_('Codigos').filas.forEach(function (k) {
      if (k.estado !== 'ACTIVO' && k.estado !== 'BLOQUEADO') return;
      var v = parse_(k.vence);
      if (ahora.getTime() > v.getTime()) { k.estado = 'VENCIDO'; guardar_('Codigos', k); return; }
      if (k.estado !== 'ACTIVO') return;
      var c = clientePorId_(k.cliente_id); if (!c) return;
      var dc = diasCal_(ahora, v);
      if (dc <= 1 && !k.aviso1) { k.aviso1 = 'SI'; k.aviso5 = 'SI'; guardar_('Codigos', k); encolar_(c.correo, 'Tu gift card de ' + dinero_(k.valor) + ' vence ' + (dc <= 0 ? 'hoy' : 'mañana'), plantilla_('¡Último aviso!', '<p>Tu código <b>' + k.codigo + '</b> de <b>' + dinero_(k.valor) + '</b> vence el <b>' + fechaLarga_(v) + '</b>. Después ya no se puede usar.</p>', { texto: 'Ver mi libreta', url: urlLibreta_(c) }), 'codigo1', 2, c.id); }
      else if (dc <= 3 && dc > 1 && !k.aviso5) { k.aviso5 = 'SI'; guardar_('Codigos', k); encolar_(c.correo, 'Tu gift card vence en ' + dc + ' días', plantilla_('No la dejes vencer', '<p>Tu código <b>' + k.codigo + '</b> de <b>' + dinero_(k.valor) + '</b> vence el <b>' + fechaLarga_(v) + '</b>.</p>', { texto: 'Ver mi libreta', url: urlLibreta_(c) }), 'codigo5', 2, c.id); }
    });
    // 4. sesiones vencidas
    var props = PropertiesService.getScriptProperties(), todas = props.getProperties();
    Object.keys(todas).forEach(function (k) { if (k.indexOf('S_') === 0) { try { if (JSON.parse(todas[k]).exp < Date.now()) props.deleteProperty(k); } catch (e) { props.deleteProperty(k); } } });
  });
  procesarCola();
  try { revisarCupo3Dias_(); } catch (e) { console.error(e); }
  try { gmailOrden_(); } catch (e) { console.error(e); }
  // si una tarea del lunes o del día 1 falló (sistema ocupado, error de Google), se reintenta los días siguientes
  var prT = PropertiesService.getScriptProperties(), semT = semana_(ahora), mesT = fmt_(ahora, 'yyyy-MM');
  if (dia <= 3 && prT.getProperty('HECHO_RESUMEN') !== semT) { try { resumenSemanal_(); prT.setProperty('HECHO_RESUMEN', semT); } catch (e) { console.error(e); alertaError_('resumen semanal', e); } }
  if (dia <= 3 && prT.getProperty('HECHO_RESPALDO_CORREO') !== semT) { try { if (respaldoCorreo_()) prT.setProperty('HECHO_RESPALDO_CORREO', semT); } catch (e) { console.error(e); alertaError_('copia por correo', e); } }
  if (fecha <= 5 && prT.getProperty('HECHO_CONCURSO') !== mesT) { try { conCandado_(function () { cerrarConcurso_(ahora); }); prT.setProperty('HECHO_CONCURSO', mesT); } catch (e) { console.error(e); alertaError_('cierre del concurso', e); } }
  if (fecha <= 5 && prT.getProperty('HECHO_REPORTE') !== mesT) { try { reporteMensual_(); prT.setProperty('HECHO_REPORTE', mesT); } catch (e) { console.error(e); alertaError_('reporte mensual', e); } }
  try { archivarViejos_(ahora); } catch (e) { console.error(e); alertaError_('archivar filas viejas', e); }
  if (fecha === 25) { try { recordarElegirLH_(ahora); } catch (e) { console.error(e); } }
  try { avisoPendientes_(ahora); } catch (e) { console.error(e); }
}
/** recordatorio al cliente: le faltan 1 o 2 sellos para su próximo premio y hace 7+ días que no viene */
function avisoCerca_(c, A, ahora) {
  if (c.estado === 'INACTIVO' || c.correo_confirmado !== 'SI') return false;
  var s = num_(c.sellos), sg = null; niveles_(A).forEach(function (l) { if (!sg && s < l.s) sg = l; });
  if (!sg || !s) return false;
  var falta = sg.s - s; if (falta > 2) return false;
  var u = parse_(c.ultimo_sello); if (!u || diasCal_(u, ahora) < 7) return false;
  var clave = sg.s + '|' + String(c.ultimo_sello).slice(0, 10); if (String(c.aviso_cerca) === clave) return false; // una vez por premio y por ausencia
  c.aviso_cerca = clave;
  var amigo = '';
  encolar_(c.correo, falta === 1 ? '¡Te falta 1 sello para tu premio!' : 'Te faltan 2 sellos para tu premio',
    plantilla_(falta === 1 ? '¡Estás a 1 sello!' : '¡Ya casi!', '<p>' + esc_(primerNombre_(c.nombres)) + ', tienes <b>' + s + ' sellos</b>. Te ' + (falta === 1 ? 'falta <b>1 sello</b>' : 'faltan <b>2 sellos</b>') + ' para tu premio de <b style="color:#BA824A">' + dinero_(sg.v) + '</b> de consumo.</p><p>Desde ' + dinero_(A.minimo_factura) + ' sumas sellos, y mientras más consumes, más sellos (hasta 5 por factura). ¡Te esperamos en La Herencia!</p>' + amigo,
      { texto: 'Ver mi libreta', url: urlLibreta_(c) }), 'cerca', 4, c.id);
  return true;
}
/** viernes: si tiene una racha en marcha y esta semana aún no viene (solo campana + push, sin correo) */
/* ---------- frases del aviso de racha (Fabricio 10-dic: temáticas y que no se repitan) ---------- */
function pascua_(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1; return y + '-' + (mes < 10 ? '0' : '') + mes + '-' + (dia < 10 ? '0' : '') + dia; }
function domingoN_(y, mes, n) { var d = parse_(y + '-' + mes + '-01'), u = Number(fmt_(d, 'u')); return hoyStr_(sumarDias_(d, (7 - u) % 7 + 7 * (n - 1))); }
var RACHA_TEMPORADAS = {
  carnaval: { t: '🎉 Carnaval con racha', f: ['Antes de salir a mojarte, pasa por tu café.', 'Feriado o no, tu racha sigue en pie.', 'Que el Carnaval no te corte la racha.'] },
  sanvalentin: { t: '💛 Ven con quien quieres', f: ['Esta semana, una mesa para dos en La Herencia.', 'Un café compartido sabe mejor.', 'Trae a esa persona especial y suma tu semana.'] },
  madre: { t: '💐 Una semana para mamá', f: ['Trae a mamá esta semana y consiéntela.', 'Mamá se merece una mesa en La Herencia.', 'Un desayuno con mamá cuenta para tu racha.'] },
  padre: { t: '☕ Trae a papá esta semana', f: ['Un café con papá nunca está de más.', 'Esta semana la mesa es para papá.', 'Celebra a papá y suma tu semana.'] },
  cisne: { t: '🙏 Loja está de fiesta', f: ['La Churona ya está en Loja y la ciudad se llena de visitas.', 'En la feria de Loja, haz una parada en La Herencia.', 'Loja está de fiesta y tu mesa te espera.'] },
  finados: { t: '🍂 Semana de tradición', f: ['Semana de recordar a los nuestros, en buena compañía.', 'Las tradiciones se viven juntos, en la mesa.', 'Una semana para compartir con la familia.'] },
  loja: { t: '💚 Fiestas de Loja', f: ['Loja celebra su independencia y nosotros también.', 'Celebra a tu ciudad en La Herencia.', 'Lojano de corazón: esta semana se celebra.'] },
  navidad: { t: '🎄 Tu racha navideña te espera', f: ['Diciembre sabe mejor con un cafecito en La Herencia.', 'En estas fiestas, date un gusto con los tuyos.', 'La Navidad se disfruta mejor en buena compañía.'] },
  finanio: { t: '🥂 Cierra el año con tu racha', f: ['Despide el año en La Herencia.', 'Últimos días del año: que no se te escape tu semana.', 'Brinda por lo que viene con nosotros.'] },
  anionuevo: { t: '✨ Año nuevo, racha nueva', f: ['Empieza el año con buen pie y buen café.', 'Año nuevo, mismas ganas de verte.', 'Que este año tu libreta se llene de sellos.'] }
};
function temporadaRacha_(d) {
  var s = hoyStr_(d), y = Number(s.slice(0, 4)), md = s.slice(5), en = function (a, b) { return s >= a && s <= b; };
  var carn = hoyStr_(sumarDias_(parse_(pascua_(y)), -48)), mama = domingoN_(y, '05', 2), papa = domingoN_(y, '06', 3);
  if (en(hoyStr_(sumarDias_(parse_(carn), -7)), hoyStr_(sumarDias_(parse_(carn), 1)))) return 'carnaval';
  if (md >= '02-08' && md <= '02-14') return 'sanvalentin';
  if (en(hoyStr_(sumarDias_(parse_(mama), -7)), mama)) return 'madre';
  if (en(hoyStr_(sumarDias_(parse_(papa), -7)), papa)) return 'padre';
  if (md >= '08-17' && md <= '09-08') return 'cisne';
  if (md >= '10-27' && md <= '11-02') return 'finados';
  if (md >= '11-12' && md <= '11-18') return 'loja';
  if (md >= '12-01' && md <= '12-25') return 'navidad';
  if (md >= '12-26') return 'finanio';
  if (md <= '01-09') return 'anionuevo';
  return '';
}
/** Elige título y texto del aviso del viernes. Rota por semana y por cliente: nunca llega la misma frase dos viernes seguidos. */
function fraseRacha_(c, r, ahora, semHoy) {
  var N = r.N, ll = r.llenas, falta = N - ll, h = 0, idc = String(c.id || c.celular || '');
  for (var i = 0; i < idc.length; i++) h = (h * 31 + idc.charCodeAt(i)) % 9973;
  var k = Math.max(0, semanasEntre_(RACHA_DESDE, semHoy)) + h, elige = function (a, s) { return a[(k + (s || 0)) % a.length]; };
  var etapa = falta <= 1 ? ['Si vienes hasta el sábado, ganas tu sello de racha.', 'Estás a una visita de tu sello extra y tienes hasta el sábado.', 'Última semana: ven hasta el sábado y el sello de racha es tuyo.']
    : falta === 2 ? ['Vas ' + ll + ' de ' + N + ' semanas: ven hasta el sábado y te quedará solo una.', 'Ya vas ' + ll + ' de ' + N + ' semanas. Si vienes hasta el sábado, quedas a un paso de tu sello extra.', 'Vas ' + ll + ' de ' + N + '. Aún tienes el sábado para acercarte a tu sello extra.']
    : ['Vas ' + ll + ' de ' + N + ' semanas. Aún tienes hasta el sábado para seguir.', 'Buen comienzo: ' + ll + ' de ' + N + ' semanas. Ven hasta el sábado para no cortar tu racha.', 'Llevas ' + ll + ' de ' + N + ' semanas. El sábado todavía cuenta.'];
  var tem = RACHA_TEMPORADAS[temporadaRacha_(ahora)], titulo, intro;
  if (tem) { titulo = tem.t; intro = elige(tem.f, 1); }
  else {
    titulo = falta <= 1 ? elige(['🔥 Estás a una visita de tu sello', '🏁 Último paso de tu racha', '🔥 Esta semana ganas tu sello']) : elige(['🔥 Tu racha te espera', '☕ El café ya está listo', '🔥 No cortes tu racha', '👋 El Taita te espera', '🔥 Aún tienes el sábado']);
    intro = elige(['El Taita ya te guardó la mesa.', 'Un cafecito a fin de semana nunca cae mal.', 'Tu libreta se ve mejor con un sello más.', 'Te esperamos hasta el sábado.', 'Pasa a saludar, aunque sea por un café.', 'La semana todavía no termina.', 'Hay mesa, hay café y hay racha.'], 3);
  }
  return { titulo: titulo, cuerpo: intro + ' ' + elige(etapa, 2) + (r.estado === 'pausa' ? ' Tu comodín cubrió la semana que faltaste.' : '') };
}
function avisoRacha_(c, A, ahora, semHoy) {
  if (String(c.aviso_racha) === semHoy) return false;
  var r = rachaCalc_(c, A, ahora); if (r.estado !== 'activa' && r.estado !== 'pausa') return false;
  c.aviso_racha = semHoy;
  var m = fraseRacha_(c, r, ahora, semHoy);
  avisoCliente_(c, 'racha', m.titulo, m.cuerpo);
  return true;
}
/** a los 45 días sin venir: recordatorio SIN regalo que le muestra lo que ya tiene (Fabricio 10-dic). Una vez por ausencia. */
function avisoExtranamos_(c, A, ahora) {
  var o = idxVisitas_()[c.id]; if (!o || !o.ultima) return false;
  var dd = Math.round(num_(A.dias_extranamos)) || 45, ult = new Date(o.ultima), clave = hoyStr_(ult);
  if (diasCal_(ult, ahora) < dd || String(c.aviso45) === clave) return false;
  var s = num_(c.sellos), g = nivelGanado_(c, A), act = codigosDe_(c).filter(function (k) { return k.estado === 'ACTIVO' && k.nivel !== 'R'; }), sg = null;
  niveles_(A).forEach(function (l) { if (!sg && s < l.s) sg = l; });
  var txt;
  if (act.length) txt = 'Tienes tu premio de ' + dinero_(num_(act[0].valor)) + ' listo para usar en caja' + (s ? ' y ' + s + (s === 1 ? ' sello' : ' sellos') + ' en tu libreta' : '') + '.';
  else if (g) txt = 'Tienes ' + s + ' sellos: tu premio de ' + dinero_(niveles_(A)[g - 1].v) + ' de consumo ya está listo' + (sg ? ' y te faltan ' + (sg.s - s) + ' para el de ' + dinero_(sg.v) : '') + '.';
  else if (s && sg) txt = 'Tienes ' + s + (s === 1 ? ' sello' : ' sellos') + ', te ' + (sg.s - s === 1 ? 'falta 1' : 'faltan ' + (sg.s - s)) + ' para tus ' + dinero_(sg.v) + ' de consumo.';
  else return false;
  c.aviso45 = clave;
  avisoCliente_(c, 'extranamos', '📒 Tu libreta te espera', txt + ' Tus sellos no vencen.');
  // si no tiene avisos en el celular, además le llega por correo
  if (!c.push && c.correo_confirmado === 'SI') encolar_(c.correo, primerNombre_(c.nombres) + ', tu libreta te espera', plantilla_('Tu libreta te espera', '<p>' + esc_(primerNombre_(c.nombres)) + ', hace tiempo que no te vemos por La Herencia.</p><p>' + esc_(txt) + '</p><p>Tus sellos no vencen: te esperan para cuando vuelvas.</p>', { texto: 'Ver mi libreta', url: urlLibreta_(c) }), 'extranamos', 4, c.id);
  return true;
}
/** al aprobar su foto, el cliente sabe que ya está en la votación */
function correoFotoAprobada_(c, f) {
  if (!c || c.correo_confirmado !== 'SI') return;
  encolar_(c.correo, 'Tu foto ya está en la votación', plantilla_('¡Tu foto ya está en la votación!', '<p>' + esc_(primerNombre_(c.nombres)) + ', aprobamos tu foto y ya participa en la <b>Foto del mes</b>.</p><p>Pide votos a tus amigos desde tu libreta: pestaña Fotos, botón 📣. Hay 2 premios de sellos: la más votada por el público y la más creativa, elegida por La Herencia.</p>', { texto: 'Ver mi foto', url: urlLibreta_(c) }), 'foto', 3, c.id);
}
/** cada mañana: correo al administrador SOLO si hay algo que necesita su decisión */
function avisoPendientes_(ahora) {
  _tab = {};
  var todas = leer_('Fotos').filas, mes = fmt_(ahora, 'yyyy-MM');
  var fotos = todas.filter(function (f) { return f.estado === 'PENDIENTE'; });
  var regalos = leer_('Regalos').filas.filter(function (g) { return g.estado === 'REVISION'; });
  var pideBorrar = todas.filter(function (f) { return f.pide_eliminar && f.estado !== 'ELIMINADA' && f.estado !== 'RETIRADA'; });
  var manana = sumarDias_(ahora, 1), ultimosDias = fmt_(sumarDias_(ahora, 2), 'yyyy-MM') !== mes;
  var sinLH = ultimosDias && todas.some(function (f) { return f.estado === 'APROBADA' && f.concurso === mes; }) && !todas.some(function (f) { return f.concurso === mes && f.elegida_lh === 'SI'; });
  var items = [];
  if (fotos.length) items.push('<li><b>' + fotos.length + ' foto' + (fotos.length === 1 ? '' : 's') + '</b> por revisar (panel &gt; Fotos &gt; Por revisar).</li>');
  if (regalos.length) items.push('<li><b>' + regalos.length + ' regalo' + (regalos.length === 1 ? '' : 's') + ' por transferencia</b> esperando que confirmes el pago: ' + regalos.map(function (g) { return esc_(primerNombre_(g.de_nombre)) + ' ' + dinero_(g.valor); }).join(', ') + ' (panel &gt; Regalos).</li>');
  if (pideBorrar.length) items.push('<li><b>' + pideBorrar.length + ' foto' + (pideBorrar.length === 1 ? '' : 's') + '</b> que el cliente pidió eliminar (panel &gt; Fotos).</li>');
  if (sinLH) items.push('<li>Todavía no eliges la foto <b>Elegida por La Herencia</b> y el concurso cierra ' + (fmt_(manana, 'yyyy-MM') !== mes ? '<b>esta medianoche</b>' : 'en 2 días') + '.</li>');
  if (!items.length) return false;
  var ayer = hoyStr_(sumarDias_(ahora, -1));
  var sellosAyer = leer_('Sellos').filas.filter(function (s) { return s.estado !== 'ANULADO' && (s.tipo === 'Visita' || s.tipo === 'Primera visita (doble)') && String(s.fecha).slice(0, 10) === ayer; }).length;
  var nuevosAyer = leer_('Clientes').filas.filter(function (c) { return String(c.registrado).slice(0, 10) === ayer; }).length;
  var panel = urlSub_('admin') + '?p=admin';
  enviarAdmin_('Tienes ' + items.length + ' pendiente' + (items.length === 1 ? '' : 's') + ' en la Libreta', plantillaAdmin_('Pendientes de hoy', '<ul>' + items.join('') + '</ul><p><a href="' + panel + '" style="color:#5D6E48;font-weight:bold">Abrir el panel</a></p><p style="font-size:12px;color:#555">Ayer: ' + sellosAyer + ' sello' + (sellosAyer === 1 ? '' : 's') + ' por factura · ' + nuevosAyer + ' cliente' + (nuevosAyer === 1 ? '' : 's') + ' nuevo' + (nuevosAyer === 1 ? '' : 's') + '. Este correo solo llega cuando hay algo que necesita tu decisión.</p>'));
  return true;
}
/* ====================== NOTIFICACIONES EN EL CELULAR (Firebase Cloud Messaging, gratis) ====================== */
var FCM_PROYECTO = 'libreta-del-taita';
function tokenPushValido_(tok) { tok = String(tok || ''); return tok.length >= 100 && tok.length <= 400 && /^[\w:\-]+$/.test(tok); }
/** el cliente activó los avisos en su celular: se guardan hasta 3 celulares por cliente */
function pushGuardar_(d) {
  if (!tokenPushValido_(d.token)) err_('No se pudo activar los avisos. Intenta de nuevo.');
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var l = String(c.push || '').split('|').filter(function (x) { return x && x !== d.token; });
    l.push(String(d.token)); c.push = l.slice(-3).join('|'); guardar_('Clientes', c);
    bitacora_(c.nombres, 'Avisos activados', '');
    return { ok: true, mensaje: '¡Listo! Te avisaremos en este celular.' };
  });
}
/** el administrador activa los avisos en su celular (pendientes, regalos, alertas) */
function pushAdmin_(d) {
  if (!tokenPushValido_(d.token)) err_('No se pudo activar los avisos. Intenta de nuevo.');
  var p = PropertiesService.getScriptProperties(), l = String(p.getProperty('PUSH_ADMIN') || '').split('|').filter(function (x) { return x && x !== d.token; });
  l.push(String(d.token)); p.setProperty('PUSH_ADMIN', l.slice(-3).join('|'));
  return { ok: true, mensaje: 'Listo: este celular recibirá los avisos del sistema.' };
}
/** envía un aviso a una lista de celulares; devuelve los que siguen vivos */
function pushEnviar_(toks, titulo, cuerpo, url) {
  if (typeof UrlFetchApp === 'undefined' || !toks.length) return { vivos: toks, enviados: 0 };
  var vivos = [], n = 0, auth = 'Bearer ' + ScriptApp.getOAuthToken();
  var reqs = toks.map(function (tok) {
    return { url: 'https://fcm.googleapis.com/v1/projects/' + FCM_PROYECTO + '/messages:send', method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: auth, 'x-goog-user-project': FCM_PROYECTO },
      payload: JSON.stringify({ message: { token: tok, webpush: { headers: { Urgency: 'high', TTL: '86400' }, data: { titulo: String(titulo).slice(0, 80), cuerpo: String(cuerpo).slice(0, 180), url: String(url || '') } } } }) };
  });
  var rs = UrlFetchApp.fetchAll(reqs);
  rs.forEach(function (r, i) {
    var code = r.getResponseCode(), txt = String(r.getContentText() || '');
    if (code === 200) { n++; vivos.push(toks[i]); }
    else if (code === 404 || /UNREGISTERED|INVALID_ARGUMENT|registration-token-not-registered/.test(txt)) { /* celular ya no recibe: se borra */ }
    else { vivos.push(toks[i]); console.error('FCM ' + code + ' ' + txt.slice(0, 300)); }
  });
  return { vivos: vivos, enviados: n };
}
/** aviso al celular del cliente (si activó los avisos). Nunca rompe el flujo si falla. */
function pushCliente_(c, titulo, cuerpo, url) {
  try {
    if (!c || !c.push) return 0;
    var toks = String(c.push).split('|').filter(String), r = pushEnviar_(toks, titulo, cuerpo, url || urlLibreta_(c));
    if (r.vivos.length !== toks.length) { c.push = r.vivos.join('|'); guardar_('Clientes', c); }
    return r.enviados;
  } catch (e) { console.error(e); return 0; }
}
function pushAdminEnviar_(titulo, cuerpo) {
  try {
    var p = PropertiesService.getScriptProperties(), toks = String(p.getProperty('PUSH_ADMIN') || '').split('|').filter(String);
    if (!toks.length) return 0;
    var r = pushEnviar_(toks, titulo, cuerpo, urlSub_('admin') + '?p=admin');
    if (r.vivos.length !== toks.length) p.setProperty('PUSH_ADMIN', r.vivos.join('|'));
    return r.enviados;
  } catch (e) { console.error(e); return 0; }
}
/** texto corto para el aviso a partir del correo */
function textoAviso_(html) {
  return texto_(html).split('\n').filter(function (l) { return l && !/https?:\/\//.test(l); }).slice(0, 2).join(' ').slice(0, 170);
}
/** prueba desde el editor: envía un aviso a los celulares del administrador */
function probarAvisos() { Logger.log('Enviados: ' + pushAdminEnviar_('Prueba de avisos', 'Si ves esto, las notificaciones de la Libreta funcionan.')); }
function revisarCupo3Dias_() {
  var A = aj_(), ahora = new Date(), n = [1, 2, 3].map(function (k) { return correosEnviadosDia_(hoyStr_(sumarDias_(ahora, -k))); });
  if (n[0] > A.alerta_dia && PropertiesService.getScriptProperties().getProperty('ALERTA_DIA') !== hoyStr_(sumarDias_(ahora, -1))) {
    enviarAdmin_('Alerta de cupo de correos', plantillaAdmin_('Alerta de cupo', '<p>Ayer se enviaron <b>' + n[0] + ' correos</b>.</p>' + textoWorkspace_()));
  } else if (n[0] > A.alerta_3dias && n[1] > A.alerta_3dias && n[2] > A.alerta_3dias) {
    enviarAdmin_('Alerta de cupo de correos', plantillaAdmin_('Alerta de cupo', '<p>Los últimos 3 días se enviaron <b>' + n.reverse().join(', ') + ' correos</b> (más de ' + A.alerta_3dias + ' cada día).</p>' + textoWorkspace_()));
  }
}
function gmailOrden_() {
  var lab = GmailApp.getUserLabelByName(ETIQUETA) || GmailApp.createLabel(ETIQUETA);
  var hilos = GmailApp.search('in:sent subject:"La Libreta del Taita" newer_than:3d', 0, 300);
  for (var i = 0; i < hilos.length; i += 100) lab.addToThreads(hilos.slice(i, i + 100));
  var viejos = GmailApp.search('label:' + ETIQUETA.replace(/ /g, '-').toLowerCase() + ' older_than:6m', 0, 100);
  if (viejos.length) GmailApp.moveThreadsToTrash(viejos);
}

/* ====================== RESÚMENES PARA FABRICIO ====================== */
function tabla_(cab, filas) {
  return '<table cellpadding="5" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:12.5px;background:#fff">' +
    '<tr>' + cab.map(function (h) { return '<th style="background:#5D6E48;color:#fff;text-align:left;border:1px solid #5D6E48">' + esc_(h) + '</th>'; }).join('') + '</tr>' +
    (filas.length ? filas.map(function (f) { return '<tr>' + f.map(function (v) { return '<td style="border:1px solid #d8cfae">' + esc_(v) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + cab.length + '" style="border:1px solid #d8cfae">—</td></tr>') + '</table>';
}
function resumenSemanal_() {
  _tab = {};
  var ahora = new Date(), desde = sumarDias_(parse_(hoyStr_(ahora)), -7), hasta = parse_(hoyStr_(ahora));
  var enRango = function (f) { var d = parse_(f); return d && d.getTime() >= desde.getTime() && d.getTime() < hasta.getTime(); };
  var sellos = leer_('Sellos').filas.filter(function (s) { return s.estado !== 'ANULADO' && (s.tipo === 'Visita' || s.tipo === 'Primera visita (doble)') && enRango(s.fecha); });
  var canjes = leer_('Codigos').filas.filter(function (k) { return k.estado === 'CANJEADO' && enRango(k.canjeado); });
  var nuevos = leer_('Clientes').filas.filter(function (c) { return enRango(c.registrado); });
  var compadres = leer_('Sellos').filas.filter(function (s) { return s.tipo === 'Compadre' && enRango(s.fecha); }).length;
  var porTrab = {}; sellos.forEach(function (s) { porTrab[s.trabajador] = porTrab[s.trabajador] || { s: 0, c: 0, v: 0 }; porTrab[s.trabajador].s++; });
  canjes.forEach(function (k) { porTrab[k.trabajador] = porTrab[k.trabajador] || { s: 0, c: 0, v: 0 }; porTrab[k.trabajador].c++; porTrab[k.trabajador].v += num_(k.valor); });
  var alertas = [], porDia = {};
  sellos.forEach(function (s) { var k = s.cliente_id + '|' + String(s.fecha).slice(0, 10); porDia[k] = porDia[k] || { n: 0, c: s.cliente, d: String(s.fecha).slice(0, 10), cel: s.celular }; porDia[k].n++; });
  Object.keys(porDia).forEach(function (k) { if (porDia[k].n >= 3) alertas.push(porDia[k].c + ' (' + porDia[k].cel + ') juntó ' + porDia[k].n + ' sellos el ' + porDia[k].d + '.'); });
  var trabs = Object.keys(porTrab), totC = 0; trabs.forEach(function (t) { totC += porTrab[t].c; });
  var prom = trabs.length ? totC / trabs.length : 0;
  trabs.forEach(function (t) { if (porTrab[t].c >= 3 && porTrab[t].c > 2 * prom && trabs.length > 1) alertas.push(t + ' hizo ' + porTrab[t].c + ' canjes (el promedio es ' + prom.toFixed(1) + '). Revisa.'); });
  leer_('Bitacora').filas.forEach(function (b) { if (enRango(b.fecha) && (b.accion === 'Clave bloqueada')) alertas.push(b.quien + ': clave bloqueada por intentos fallidos (' + b.fecha + ').'); });
  var bloq = leer_('Codigos').filas.filter(function (k) { return k.estado === 'BLOQUEADO'; }); if (bloq.length) alertas.push(bloq.length + ' código(s) bloqueado(s) por intentos fallidos.');
  var tc = {}; sellos.forEach(function (s) { var k = s.trabajador + '|' + s.cliente_id; tc[k] = tc[k] || { t: s.trabajador, c: s.cliente, n: 0 }; tc[k].n++; });
  Object.keys(tc).forEach(function (k) { if (tc[k].n >= 4) alertas.push(tc[k].t + ' le cargó ' + tc[k].n + ' sellos a ' + tc[k].c + ' en la semana. Revisa si es cliente frecuente real.'); });
  sellos.forEach(function (s) { if (/^REVISAR/.test(String(s.nota))) alertas.push('Factura ' + s.factura + ' (' + s.cliente + ', cargó ' + s.trabajador + ') tiene un número más antiguo de lo normal: compruébala en facturación.'); });
  leer_('Bitacora').filas.forEach(function (b) { if (!enRango(b.fecha)) return;
    if (b.accion === 'Canje sin código') alertas.push('Canje sin código: ' + b.detalle + ' (atendió ' + b.quien + ').');
    if (b.accion === 'Entrada fallida' && /\(5 de 5\)/.test(b.detalle)) alertas.push('Alguien se equivocó 5 veces al entrar a la libreta de ' + b.quien + ' (' + b.detalle + '). Quedó bloqueada unas horas.');
    if (b.accion === 'Verificación fallida') alertas.push('Fecha de nacimiento equivocada al canjear sin código: ' + b.detalle + ' (' + b.quien + ').');
    if (b.accion === 'Enlace de libreta enviado') alertas.push(b.quien + ' envió el enlace de libreta a ' + b.detalle + '.'); });
  var azar = sellos.filter(function (s) { return !/^REVISAR/.test(String(s.nota)); }), muestra = sellos.filter(function (s) { return /^REVISAR/.test(String(s.nota)); }).slice(0, 10);
  while (azar.length && muestra.length < 10) { var i = bytesAzar_(1)[0] % azar.length; muestra.push(azar.splice(i, 1)[0]); }
  var dias = []; for (var d = 7; d >= 1; d--) { var f = hoyStr_(sumarDias_(ahora, -d)); dias.push([f, correosEnviadosDia_(f)]); }
  var totalCanje = 0; canjes.forEach(function (k) { totalCanje += num_(k.valor); });
  var cuerpo = '<p>Semana del <b>' + fechaCorta_(desde) + '</b> al <b>' + fechaCorta_(sumarDias_(hasta, -1)) + '</b>.</p>' +
    tabla_(['Sellos (facturas)', 'Canjes', 'Total canjeado', 'Clientes nuevos', 'Sellos Compadre'], [[sellos.length, canjes.length, dinero_(totalCanje), nuevos.length, compadres]]) +
    '<h3 style="color:#BA824A;margin:18px 0 6px">Alertas</h3>' + (alertas.length ? '<ul>' + alertas.map(function (a) { return '<li>' + esc_(a) + '</li>'; }).join('') + '</ul>' : '<p>Sin alertas. ✔</p>') +
    '<h3 style="color:#BA824A;margin:18px 0 6px">10 facturas al azar para comparar con el programa de facturación</h3>' +
    tabla_(['Fecha', 'Factura', 'Monto', 'Cliente', 'Atendió'], muestra.map(function (s) { return [String(s.fecha).slice(0, 16), s.factura, dinero_(s.monto), s.cliente, s.trabajador]; })) +
    '<h3 style="color:#BA824A;margin:18px 0 6px">Por trabajador</h3>' + tabla_(['Trabajador', 'Sellos', 'Canjes', 'Valor canjeado'], trabs.map(function (t) { return [t, porTrab[t].s, porTrab[t].c, dinero_(porTrab[t].v)]; })) +
    '<h3 style="color:#BA824A;margin:18px 0 6px">Correos enviados por día</h3>' + tabla_(['Día', 'Correos'], dias) +
    '<p style="font-size:12px;color:#555">Límite gratuito ≈ 100 por día.</p>';
  enviarAdmin_('Resumen semanal', plantillaAdmin_('Resumen semanal', cuerpo));
}
function reporteMensual_(mesTxt) {
  _tab = {};
  var ahora = new Date();
  var mes = mesTxt || fmt_(sumarDias_(parse_(fmt_(ahora, 'yyyy-MM') + '-01'), -1), 'yyyy-MM');
  var canjes = leer_('Codigos').filas.filter(function (k) { return k.estado === 'CANJEADO' && String(k.canjeado).slice(0, 7) === mes; });
  var vencidos = leer_('Codigos').filas.filter(function (k) { return k.estado === 'VENCIDO' && String(k.vence).slice(0, 7) === mes; });
  var total = 0; canjes.forEach(function (k) { total += num_(k.valor); });
  var filas = canjes.map(function (k) { var d = parse_(k.canjeado); return [fmt_(d, 'yyyy-MM-dd'), fmt_(d, 'HH:mm'), k.cliente, k.celular, k.codigo, num_(k.valor), k.factura, k.trabajador]; });
  var nombre = 'Descuentos ' + mes, sh = ss_().getSheetByName(nombre);
  if (sh) sh.clear(); else sh = ss_().insertSheet(nombre);
  var cab = ['Fecha', 'Hora', 'Cliente', 'Celular', 'Código', 'Valor', 'N.º factura', 'Trabajador'];
  var datos = [['Descuentos Libreta del Taita – ' + mes, '', '', '', '', '', '', ''], cab].concat(filas.map(function (f) { return f.map(function (v) { return typeof v === 'string' ? "'" + v : v; }); }));
  datos.push(['TOTAL', '', '', '', '', total, '', '']); datos.push(['', '', '', '', '', '', '', '']);
  datos.push(['Códigos vencidos sin usar', '', '', '', '', '', '', '']);
  vencidos.forEach(function (k) { datos.push(["'" + String(k.vence).slice(0, 10), '', "'" + k.cliente, "'" + k.celular, "'" + k.codigo, num_(k.valor), '', '']); });
  sh.getRange(1, 1, datos.length, 8).setValues(datos);
  sh.getRange(2, 1, 1, 8).setFontWeight('bold').setBackground('#5D6E48').setFontColor('#ffffff');
  sh.getRange(1, 1).setFontWeight('bold').setFontSize(13);
  var url = ss_().getUrl() + '#gid=' + sh.getSheetId();
  var cuerpo = '<p>Mes: <b>' + mes + '</b>. Canjes: <b>' + canjes.length + '</b> · Total: <b>' + dinero_(total) + '</b>. Códigos vencidos sin usar: <b>' + vencidos.length + '</b>.</p>' +
    tabla_(cab, filas.map(function (f) { f[5] = dinero_(f[5]); return f; })) +
    '<p><a href="' + url + '" style="color:#5D6E48;font-weight:bold">Abrir el reporte en la hoja</a> (pestaña "' + nombre + '").</p>';
  enviarAdmin_('Reporte mensual: Descuentos Libreta del Taita ' + mes, plantillaAdmin_('Descuentos Libreta del Taita', cuerpo));
}

/* ====================== INSTALACIÓN ====================== */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Libreta del Taita')
    .addItem('Instalar / reparar', 'instalar')
    .addItem('Enviar resumen semanal ahora', 'enviarResumenAhora')
    .addItem('Enviar correos pendientes', 'procesarCola')
    .addToUi();
}
function instalar() {
  var ss = SpreadsheetApp.openById(HOJA_ID), props = PropertiesService.getScriptProperties();
  props.setProperty('SHEET_ID', ss.getId()); _ss = ss; _tab = {};
  ss.setSpreadsheetTimeZone(TZ);
  Object.keys(HOJAS).forEach(function (n) {
    var sh = ss.getSheetByName(n) || ss.insertSheet(n);
    var cab = HOJAS[n];
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold').setBackground('#5D6E48').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  });
  var t = leer_('Ajustes'), hay = {};
  t.filas.forEach(function (f) { hay[f.clave] = 1; });
  AJUSTES_BASE.forEach(function (a) { if (!hay[a[0]]) agregar_('Ajustes', { clave: a[0], valor: a[1], descripcion: a[2] }); });
  ['Hoja 1', 'Sheet1', 'Hoja1'].forEach(function (n) { var sh = ss.getSheetByName(n); if (sh && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh); });
  ScriptApp.getProjectTriggers().forEach(function (tr) { if (['tareaDiaria', 'procesarCola'].indexOf(tr.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(tr); });
  ScriptApp.newTrigger('tareaDiaria').timeBased().everyDays(1).atHour(8).nearMinute(0).inTimezone(TZ).create();
  ScriptApp.newTrigger('procesarCola').timeBased().everyHours(1).create();
  if (props.getProperty('IG_TOKEN')) instalarRelojInstagram_();
  if (!props.getProperty('ADMIN_HASH')) props.setProperty('ADMIN_SETUP_OPEN', '1');
  if (!GmailApp.getUserLabelByName(ETIQUETA)) GmailApp.createLabel(ETIQUETA);
  try { bitacora_('Sistema', 'Instalado', 'Versión ' + VERSION); } catch (e) { }
  return 'Instalado. Versión ' + VERSION;
}
function enviarResumenAhora() { resumenSemanal_(); }
/** Si Fabricio olvida la clave de administrador: ejecutar esta función desde el editor y entrar a ?p=admin para crear una nueva */
function resetearClaveAdmin() {
  var p = PropertiesService.getScriptProperties();
  p.deleteProperty('ADMIN_HASH'); p.deleteProperty('ADMIN_SAL'); p.deleteProperty('ADMIN_BLOQ'); p.deleteProperty('ADMIN_TOTP'); p.deleteProperty('ADMIN_TOTP_PEND'); p.setProperty('ADMIN_SETUP_OPEN', '1');
  return 'Listo: entra al panel de administrador y crea una clave nueva.';
}


/* ====================== GIFT CARD DE REGALO ====================== */
/* Un cliente compra una gift card para otra persona. Paga en efectivo (lo confirma el personal con el código de pedido)
   o por transferencia (sube el comprobante y lo aprueba el administrador). Al confirmarse el pago nace el código de regalo,
   que el cliente envía por WhatsApp. Quien lo recibe lo reclama al registrarse (link) o diciéndolo en caja con su celular. */
/** quien regaló gana 1 sello cuando su gift card se usa (una vez por gift card, desde el mínimo de factura, no a sí mismo) */
function selloRegalo_(g, receptor) {
  try {
    var A = aj_(), ahora = new Date();
    if (/\[sello\]/.test(String(g.nota || '')) || num_(g.valor) < num_(A.minimo_factura)) return false;
    var de = clientePorId_(g.de_id); if (!de || de.estado === 'INACTIVO') return false;
    if (receptor && (receptor.id === de.id || receptor.celular === de.celular)) return false;
    aplicarVencimiento_(de, A, ahora);
    var antes = num_(de.sellos), nuevo = Math.min(maxSellos_(A), antes + 1);
    g.nota = (g.nota ? g.nota + ' ' : '') + '[sello]'; guardar_('Regalos', g);
    if (nuevo === antes) return false;
    de.sellos = nuevo; reiniciarReloj_(de, A, ahora);
    agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: de.id, celular: de.celular, cliente: de.nombres, tipo: 'Sello Regalo', cantidad: 1, factura: '', monto: '', trabajador: 'Sistema', sellos_despues: nuevo, estado: 'OK', nota: 'Gift card ' + g.id + ' usada por ' + (receptor ? receptor.nombres : g.para_nombre) });
    revisarNivel_(de, A); guardar_('Clientes', de);
    avisoCliente_(de, 'regalo', '🎁 ¡Ganaste 1 sello por regalar!', 'Tu gift card para ' + primerNombre_(g.para_nombre || '') + ' ya se usó en La Herencia. Ya tienes ' + nuevo + ' sellos. ¡Gracias por regalar!');
    return true;
  } catch (e) { console.error(e); return false; }
}
/** en caja, gift card de regalo para alguien sin libreta: modo 'registrar' (activa su libreta, recibe la gift card y 1 sello de bienvenida) o 'sinRegistro' (solo se aplica) */
function regaloActivar_(w, d) {
  var cod = normCod_(d.codigo); if (cod.length !== 9) err_('El código tiene 8 caracteres, por ejemplo 7KX4-M9PQ.');
  var g0 = regaloPorCodigo_(cod); if (!g0 || g0.estado !== 'PAGADO') err_('Esta gift card ya no está disponible.');
  if (parse_(g0.vence) && new Date().getTime() > parse_(g0.vence).getTime()) err_('Esta gift card venció.');
  if (d.modo === 'sinRegistro') {
    return conCandado_(function () {
      var g = regaloPorCodigo_(cod), ahora = new Date(); if (!g || g.estado !== 'PAGADO') err_('Esta gift card ya no está disponible.');
      g.estado = 'USADO'; g.reclamado = fmt_(ahora); g.nota = (g.nota ? g.nota + ' ' : '') + 'Usada sin registro (' + w.nombre + ')'; guardar_('Regalos', g);
      agregar_('Codigos', { codigo: g.codigo, cliente_id: '', celular: '', cliente: (g.para_nombre || 'Invitado') + ' (sin libreta)', nivel: 'R', valor: num_(g.valor), creado: fmt_(ahora), vence: g.vence, estado: 'CANJEADO', intentos: 0, aviso5: '', aviso1: '', canjeado: fmt_(ahora), factura: '', trabajador: w.nombre });
      bitacora_(w.nombre, 'Gift card sin registro', g.id + ' ' + dinero_(g.valor));
      selloRegalo_(g, null);
      var tc = '✓ Validado: ' + (g.para_nombre || 'un invitado') + ' usó su gift card de regalo de ' + dinero_(g.valor), cc2 = 'Sin libreta · lo validó ' + w.nombre + '. Descuenta ' + dinero_(g.valor) + ' de su cuenta.';
      avisoEquipo_('ADMIN', 'canje', tc, cc2); avisoEquipo_('PERSONAL', 'canje', tc, cc2);
      return { ok: true, valido: true, valor: num_(g.valor), nombre: g.para_nombre || 'invitado', minimo: aj_().minimo_factura };
    });
  }
  // activar su libreta con el código: queda como amigo invitado por quien regaló (cuenta para el premio de nivel 3, sin sello Compadre extra)
  var x = {}; Object.keys(d).forEach(function (k) { x[k] = d[k]; }); x._asistido = w.nombre; x.inv = g0.de_id; x.invito = ''; x.regalo = cod;
  if (!x.acepto) err_('Lee al cliente el aviso de privacidad y marca que lo aceptó.');
  registrar_(x);
  var cel = normCel_(d.celular), A = aj_();
  conCandado_(function () {
    var c = clientePorCel_(cel), g = regaloPorCodigo_(cod), ahora = new Date(), de = clientePorId_(g.de_id);
    if (g.para_id && g.para_id !== c.id) err_('Esta gift card ya está asignada a otra persona.');
    c.compadre_dado = 'SI';
    if (de) { de.referidos_ciclo = num_(de.referidos_ciclo) + 1; de.referidos_total = num_(de.referidos_total) + 1; guardar_('Clientes', de); }
    var nuevo = Math.min(maxSellos_(A), num_(c.sellos) + 1); c.sellos = nuevo; reiniciarReloj_(c, A, ahora);
    agregar_('Sellos', { fecha: fmt_(ahora), cliente_id: c.id, celular: c.celular, cliente: c.nombres, tipo: 'Activación con gift card', cantidad: 1, factura: '', monto: '', trabajador: w.nombre, sellos_despues: nuevo, estado: 'OK', nota: 'Activó su libreta con la gift card ' + g.id });
    guardar_('Clientes', c);
    reclamarRegalo_(g, c, ahora);
    avisoCliente_(c, 'sello', '🎉 ¡Bienvenido a La Libreta del Taita!', 'Activaste tu libreta con tu gift card y ganaste 1 sello de bienvenida.');
  });
  var r = canjear_(w, { celular: cel, codigo: cod });
  r.activada = true; r.celular = cel;
  return r;
}
function regaloPorCodigo_(cod) { var r = null; leer_('Regalos').filas.forEach(function (g) { if (g.codigo && g.codigo === cod) r = g; }); return r; }
function regaloPorId_(id) { var r = null; leer_('Regalos').filas.forEach(function (g) { if (g.id === id) r = g; }); return r; }
function codigoUnico_() {
  var usados = {}; leer_('Codigos').filas.forEach(function (k) { usados[k.codigo] = 1; }); leer_('Regalos').filas.forEach(function (g) { if (g.codigo) usados[g.codigo] = 1; if (g.pedido) usados[g.pedido] = 1; });
  var c; do { c = codigoAzar_(); } while (usados[c]); return c;
}
function pedidoUnico_() {
  var usados = {}; leer_('Regalos').filas.forEach(function (g) { usados[g.pedido] = 1; });
  var p; do { p = 'P-' + codigoAzar_().replace('-', '').slice(0, 4); } while (usados[p]); return p;
}
function misRegalos_(c) {
  return leer_('Regalos').filas.filter(function (g) { return g.de_id === c.id && g.estado !== 'ANULADO'; }).slice(-8).reverse().map(function (g) {
    var x = { id: g.id, para: g.para_nombre, valor: num_(g.valor), mensaje: g.mensaje, estado: g.estado, metodo: g.metodo, fecha: fechaCorta_(parse_(g.fecha)), nota: g.nota };
    if (g.estado === 'ESPERA_PAGO') x.pedido = g.pedido;
    if (g.estado === 'PAGADO' || g.estado === 'RECLAMADO') { x.codigo = g.codigo; x.venceTxt = fechaCorta_(parse_(g.vence)); x.link = urlSub_('cliente') + '?p=regalo&c=' + g.codigo.replace('-', ''); }
    return x;
  });
}
function regaloCrear_(d) {
  var A = aj_(), min = num_(A.regalo_min) || 10;
  var para = String(d.para || '').replace(/\s+/g, ' ').trim().slice(0, 40), valor = Math.round(num_(d.valor) * 100) / 100, msg = String(d.mensaje || '').trim().slice(0, 300);
  var metodo = d.metodo === 'TRANSFERENCIA' ? 'TRANSFERENCIA' : 'EFECTIVO';
  if (para.length < 2 || !/^[A-Za-zÀ-ÿ' -]+$/.test(para)) err_('Escribe el nombre de quien recibe el regalo solo con letras.');
  if (textoSospechoso_(msg)) err_('El mensaje no puede llevar enlaces, correos ni números de teléfono.');
  if (!(valor >= min)) err_('El valor mínimo de un regalo es ' + dinero_(min) + '.');
  if (valor > 500) err_('El valor máximo de un regalo es $500. Para montos mayores habla con nosotros.');
  var img = String(d.comprobante || '');
  if (metodo === 'TRANSFERENCIA') {
    if (!/^data:image\/jpeg;base64,/.test(img)) err_('Sube la foto o captura del comprobante de tu transferencia.');
    if (img.length > 2800000) err_('La imagen del comprobante es muy pesada. Intenta con otra.');
  }
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var pend = leer_('Regalos').filas.filter(function (g) { return g.de_id === c.id && (g.estado === 'ESPERA_PAGO' || g.estado === 'REVISION'); }).length;
    if (pend >= 3) err_('Tienes 3 regalos esperando pago. Completa o anula alguno antes de pedir otro.');
    var ahora = new Date(), id = idNuevo_('Regalos', 'R', 5), arch = '';
    if (metodo === 'TRANSFERENCIA') {
      arch = guardarArchivo_(Utilities.newBlob(Utilities.base64Decode(img.split(',')[1]), 'image/jpeg', id + ' ' + primerNombre_(c.nombres) + ' ' + dinero_(valor) + '.jpg'), 'Comprobante regalo ' + id + ' · ' + c.nombres, 'Regalo ' + id + ' de ' + c.nombres + ' (' + c.celular + ') para ' + para + ' · ' + dinero_(valor));
    }
    var g = agregar_('Regalos', { id: id, fecha: fmt_(ahora), de_id: c.id, de_nombre: c.nombres, de_celular: c.celular, para_nombre: para, valor: valor, mensaje: msg, metodo: metodo,
      estado: metodo === 'EFECTIVO' ? 'ESPERA_PAGO' : 'REVISION', pedido: metodo === 'EFECTIVO' ? pedidoUnico_() : '', codigo: '', comprobante_id: arch, pagado_por: '', pagado_fecha: '', factura: '', para_id: '', para_celular: '', reclamado: '', vence: '', nota: '' });
    bitacora_(c.nombres, 'Regalo pedido', id + ' ' + dinero_(valor) + ' ' + metodo);
    if (metodo === 'TRANSFERENCIA') enviarAdmin_('Regalo por transferencia para revisar: ' + dinero_(valor), plantillaAdmin_('Nuevo regalo por transferencia', '<p>' + esc_(c.nombres) + ' (' + c.celular + ') pidió una gift card de <b>' + dinero_(valor) + '</b> para ' + esc_(para) + ' y subió su comprobante.</p><p>Revísalo en el panel del administrador, sección Regalos, y apruébalo cuando veas el dinero en la cuenta.</p><p>Míralo en el panel de administración, sección <b>Regalos</b>.</p>'));
    return { ok: true, mensaje: metodo === 'EFECTIVO' ? 'Listo. Paga ' + dinero_(valor) + ' en caja y muestra el código ' + g.pedido + '. Apenas se confirme, aparece tu regalo para enviarlo.' : 'Recibimos tu comprobante. Cuando confirmemos la transferencia aparece tu regalo para enviarlo (te avisamos por correo).', libreta: estadoLibreta_(c, A, ahora) };
  });
}
/** pago confirmado: nace el código del regalo */
function pagarRegalo_(g, quien, fac, ahora) {
  var A = aj_();
  g.estado = 'PAGADO'; g.codigo = codigoUnico_(); g.pagado_por = quien; g.pagado_fecha = fmt_(ahora); g.factura = fac || ''; g.vence = fmt_(sumarDias_(ahora, num_(A.regalo_dias) || 90));
  guardar_('Regalos', g);
  bitacora_(quien, 'Regalo pagado', g.id + ' ' + dinero_(g.valor) + ' ' + g.metodo + (fac ? ' factura ' + fac : ''));
  var c = clientePorId_(g.de_id);
  if (c && c.correo_confirmado === 'SI') encolar_(c.correo, 'Tu regalo para ' + g.para_nombre + ' está listo 🎁', plantilla_('Tu regalo está listo', '<p>Confirmamos tu pago de <b>' + dinero_(g.valor) + '</b>. El regalo para <b>' + esc_(g.para_nombre) + '</b> ya está listo.</p><p>Abre tu libreta, entra a <b>Regalar</b> y toca <b>"Enviar por WhatsApp"</b>: le llega desde tu número, con una tarjeta y tu mensaje.</p><p style="font-size:13px">Vale hasta el ' + fechaCorta_(parse_(g.vence)) + '.</p>', { texto: 'Enviar mi regalo', url: urlLibreta_(c) }), 'regalo', 1, c.id);
}
function reclamarRegalo_(g, c, ahora) {
  if (g.de_id === c.id) err_('Este regalo lo compraste tú: envíalo a la persona que lo va a recibir.');
  agregar_('Codigos', { codigo: g.codigo, cliente_id: c.id, celular: c.celular, cliente: c.nombres, nivel: 'R', valor: num_(g.valor), creado: fmt_(ahora), vence: g.vence, estado: 'ACTIVO', intentos: 0, aviso5: '', aviso1: '', canjeado: '', factura: '', trabajador: primerNombre_(g.de_nombre) });
  g.estado = 'RECLAMADO'; g.para_id = c.id; g.para_celular = c.celular; g.reclamado = fmt_(ahora); guardar_('Regalos', g);
  bitacora_(c.nombres, 'Regalo recibido', g.id + ' de ' + g.de_nombre);
  var de = clientePorId_(g.de_id);
  if (de && de.correo_confirmado === 'SI') encolar_(de.correo, primerNombre_(c.nombres) + ' recibió tu regalo 🤍', plantilla_('Tu regalo llegó', '<p>' + esc_(primerNombre_(c.nombres)) + ' ya recibió tu gift card de <b>' + dinero_(g.valor) + '</b>. Gracias por regalar un momento en La Herencia.</p>', { texto: 'Ver mi libreta', url: urlLibreta_(de) }), 'regalo', 3, de.id);
}
function regaloVer_(d) {
  var cache = CacheService.getScriptCache(), k = 'rv_' + fmt_(new Date(), 'yyyyMMddHH'), n = num_(cache.get(k));
  if (n >= 300) err_('Intenta en unos minutos.'); cache.put(k, String(n + 1), 3600);
  var g = regaloPorCodigo_(normCod_(d.c));
  if (!g) return { ok: true, valido: false, motivo: 'No encontramos ese regalo. Revisa el código o pregunta en La Herencia.' };
  if (g.estado === 'RECLAMADO') return { ok: true, valido: false, motivo: 'Este regalo ya fue recibido. Si fuiste tú, lo tienes en tu libreta.' };
  if (g.estado !== 'PAGADO') return { ok: true, valido: false, motivo: 'Este regalo ya no está disponible.' };
  return { ok: true, valido: true, de: primerNombre_(g.de_nombre), para: g.para_nombre, valor: num_(g.valor), mensaje: g.mensaje, venceTxt: fechaCorta_(parse_(g.vence)), codigo: g.codigo };
}
/** quien ya tiene libreta en su celular agrega el regalo con un toque */
function regaloReclamar_(d) {
  return conCandado_(function () {
    var c = clientePorToken_(d.t); if (!c || c.estado === 'INACTIVO') err_('Enlace no válido.');
    var g = regaloPorCodigo_(normCod_(d.c)); if (!g || g.estado !== 'PAGADO') err_('Este regalo ya no está disponible.');
    var ahora = new Date(); reclamarRegalo_(g, c, ahora);
    return { ok: true, libreta: estadoLibreta_(c, aj_(), ahora) };
  });
}
/** personal: ver un pedido y confirmar el pago en efectivo */
function staffRegalo_(w, d) {
  var ped = String(d.pedido || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (ped.indexOf('P') === 0) ped = ped.slice(1); ped = 'P-' + ped;
  return conCandado_(function () {
    var g = null; leer_('Regalos').filas.forEach(function (x) { if (x.pedido === ped) g = x; });
    if (!g) err_('No existe el pedido ' + ped + '.');
    if (g.estado !== 'ESPERA_PAGO') err_('Ese pedido ya fue ' + (g.estado === 'ANULADO' ? 'anulado.' : 'pagado.'));
    var info = { ok: true, pedido: ped, de: g.de_nombre, para: g.para_nombre, valor: num_(g.valor) };
    if (!d.confirmar) return info;
    var fac = normFac_(d.factura); if (!fac) err_('Escribe el número de factura o recibo del pago.');
    pagarRegalo_(g, w.nombre, fac, new Date());
    info.pagado = true; info.mensaje = 'Pago confirmado. El regalo de ' + primerNombre_(g.de_nombre) + ' ya aparece en su libreta para enviarlo.';
    return info;
  });
}
function adminRegalos_(d) {
  var est = String(d.estado || 'REVISION');
  var l = leer_('Regalos').filas.filter(function (g) { return est === 'TODOS' || g.estado === est; }).slice(-50).reverse();
  return { ok: true, regalos: l.map(function (g) { return { id: g.id, fecha: String(g.fecha).slice(0, 16), de: g.de_nombre, cel: g.de_celular, para: g.para_nombre, valor: num_(g.valor), metodo: g.metodo, estado: g.estado, pedido: g.pedido, codigo: g.codigo, comprobante: g.comprobante_id ? 1 : '', pagadoPor: g.pagado_por, vence: String(g.vence).slice(0, 10) }; }) };
}
function adminRegalo_(d) {
  return conCandado_(function () {
    var g = regaloPorId_(String(d.id || '')); if (!g) err_('Regalo no encontrado.');
    var op = String(d.op), ahora = new Date();
    if (op === 'aprobar') { if (g.estado !== 'REVISION' && g.estado !== 'ESPERA_PAGO') err_('Ese regalo ya no está esperando pago.'); pagarRegalo_(g, 'Administrador', '', ahora); return { ok: true, mensaje: 'Pago aprobado: el regalo ya está en la libreta de ' + primerNombre_(g.de_nombre) + '.' }; }
    if (op === 'rechazar' || op === 'anular') {
      if (g.estado === 'RECLAMADO') err_('Ese regalo ya fue recibido: anula el código desde la ficha del cliente.');
      g.estado = 'ANULADO'; g.nota = String(d.motivo || (op === 'rechazar' ? 'Transferencia no confirmada' : 'Anulado')).slice(0, 120); guardar_('Regalos', g);
      bitacora_('Administrador', 'Regalo anulado', g.id + ' ' + g.nota);
      var c = clientePorId_(g.de_id);
      if (c && c.correo_confirmado === 'SI' && op === 'rechazar') encolar_(c.correo, 'No pudimos confirmar tu transferencia', plantilla_('Revisemos tu pago', '<p>No pudimos confirmar la transferencia de tu regalo de ' + dinero_(g.valor) + ' para ' + esc_(g.para_nombre) + '. Escríbenos al 099 746 6476 y lo revisamos juntos.</p>', null), 'regalo', 1, c.id);
      return { ok: true, mensaje: 'Regalo anulado.' };
    }
    err_('Acción no válida.');
  });
}
function vencerRegalos_(ahora) {
  leer_('Regalos').filas.forEach(function (g) {
    if (g.estado === 'PAGADO' && parse_(g.vence) && ahora.getTime() > parse_(g.vence).getTime()) { g.estado = 'VENCIDO'; guardar_('Regalos', g); }
    if ((g.estado === 'ESPERA_PAGO') && ahora.getTime() - parse_(g.fecha).getTime() > 30 * DIA) { g.estado = 'ANULADO'; g.nota = 'Sin pago en 30 días'; guardar_('Regalos', g); }
  });
}


/* ====================== SEGURIDAD Y MODO ASISTIDO ====================== */
/** una factura cuyo número es menor que el mayor número cargado hace más de 3 días probablemente es vieja (se marca para revisar) */
function facturaAntigua_(fac, ahora) {
  var lim = sumarDias_(ahora, -3).getTime(), max = 0, n = Number(fac);
  leer_('Sellos').filas.forEach(function (x) { if (x.factura && parse_(x.fecha) && parse_(x.fecha).getTime() < lim) { var v = Number(x.factura); if (v > max) max = v; } });
  return max > 0 && n > 0 && n < max;
}
/** registro hecho por el trabajador para quien no puede usar su celular (correo opcional) */
function staffRegistrar_(w, d) {
  if (!d.acepto) err_('Lee al cliente el aviso de privacidad y marca que lo aceptó.');
  var x = {}; Object.keys(d).forEach(function (k) { x[k] = d[k]; }); x._asistido = w.nombre; x.inv = ''; x.regalo = '';
  return registrar_(x);
}
/** el cliente olvidó su código o no usa la app: se verifica con su fecha de nacimiento y queda registrado */
function staffSinCodigo_(w, d) {
  var cel = normCel_(d.celular); if (!cel) err_('Celular no válido.');
  var fac = normFac_(d.factura);
  var nac = String(d.nacimiento || '');
  var c = clientePorCel_(cel); if (!c || c.estado === 'INACTIVO') err_('Ese celular no está registrado.');
  var cache = CacheService.getScriptCache(), kf = 'vf_' + c.id, fallos = num_(cache.get(kf));
  if (fallos >= 3) err_('Por seguridad, el canje sin código de este cliente quedó bloqueado por hoy (3 intentos). Que use su código o hable con el administrador.');
  if (nac !== String(c.nacimiento)) {
    cache.put(kf, String(fallos + 1), 21600);
    bitacora_(w.nombre, 'Verificación fallida', c.nombres + ' (' + cel + ')');
    err_('La fecha de nacimiento no coincide (' + (fallos + 1) + ' de 3). Pregúntasela de nuevo.');
  }
  var A = aj_(), ahora = new Date();
  vencerCodigos_(c, ahora);
  var act = codigosDe_(c).filter(function (k) { return k.estado === 'ACTIVO'; }).sort(function (a, b) { return parse_(a.vence).getTime() - parse_(b.vence).getTime(); });
  var cod = act.length ? act[0].codigo : '';
  if (!cod) {
    aplicarVencimiento_(c, A, ahora);
    if (!nivelGanado_(c, A)) err_('Este cliente no tiene premio ni gift card para usar todavía.');
    cod = usarNivel_(c.token).codigo;
  }
  var r = canjear_(w, { celular: cel, codigo: cod, factura: fac });
  if (r.valido) {
    bitacora_(w.nombre, 'Canje sin código', c.nombres + ' (' + cel + ') ' + dinero_(r.valor) + ' factura ' + fac);
    enviarAdmin_('Canje sin código: ' + dinero_(r.valor), plantillaAdmin_('Canje sin código', '<p>' + esc_(w.nombre) + ' aplicó ' + dinero_(r.valor) + ' a ' + esc_(c.nombres) + ' (' + cel + ') verificando su fecha de nacimiento. Factura ' + fac + '.</p><p>Si no te parece normal, revísalo con tu equipo.</p>'));
  }
  return r;
}
/** enviar el enlace de la libreta por WhatsApp a quien no tiene correo */
function staffEnlace_(w, d) {
  var c = clientePorCel_(normCel_(d.celular)); if (!c || c.estado === 'INACTIVO') err_('Ese celular no está registrado.');
  if (c.correo && c.correo_confirmado === 'SI') err_('Este cliente tiene su correo confirmado: que use "Recuperar mi libreta" en la página de registro.');
  bitacora_(w.nombre, 'Enlace de libreta enviado', c.nombres + ' (' + c.celular + ')');
  return { ok: true, url: urlLibreta_(c), wa: '593' + String(c.celular).slice(1) };
}

/** bloquea enlaces, correos y teléfonos en textos que ven otras personas (evita estafas usando la app) */
function textoSospechoso_(t) {
  t = String(t || '');
  return /(https?:|www\.|bit\.ly|wa\.me|@|\.(com|ec|net|org|io|me|ly|link|app|site|xyz)\b)/i.test(t) || /\d[\d\s.-]{6,}\d/.test(t);
}



var PAGINAS={app:'<script>/*CONFIG*/</script>'};var IMG={logo:'AA==',taita:'AA==',plato:'AA==',salon:'AA=='};
