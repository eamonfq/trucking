# Guion · Cómo enviar con A&L, paso a paso

Video para los clientes finales de A&L. **Reescrito el 2026-12-26** a pedido de Freddy: enseña los dos caminos, registrarse en el sitio y llegar directo a ventanilla. Reemplaza al guion de «El recibo de doña Carmen», que solo mostraba ventanilla (está en el historial de git). El texto que se narra vive en `videos/videos/al-clientes/manifiesto.json`.

## Reglas

- **Todo desde el lado del cliente:** ninguna pantalla del admin ni del almacén, salvo que sea imprescindible.
- **Sin precios:** ni en la voz ni en pantalla. Los verá en su factura.
- **Público mayor:** una idea por pantalla, letra grande, ritmo pausado y subtítulos siempre. De usted.
- **Datos ficticios:** Marta Lara, casillero `AL-MX-0000`, recibo `BX-260000` (el sistema no asigna esos números).
- **Formato:** horizontal, 1920 × 1080, con la apertura del camión. La versión vertical para WhatsApp se hace cuando se apruebe esta.

## Por qué el flujo es correcto

- **Con cuenta:** se registra, confirma su correo, entra y dice su número de casillero al dejar el paquete. Así sus cajas aparecen en «Mis cajas».
- **En ventanilla:** no necesita cuenta. Rastrea con el código del recibo, con el número o desde el correo.
- **No se le pide registrarse aparte a quien ya fue atendido en ventanilla:** se crearía otra cuenta sin sus cajas. Si deja su correo, recibe una invitación para activar la suya.

## Escenas

### Entrada

- **01 · Dos maneras de enviar:** Con A&L envía sus paquetes a México de dos maneras. Con su cuenta en el sitio, o directo en ventanilla.

### Camino 1 · Con su cuenta

- **02 · Cree su cuenta:** Primera manera: con su cuenta. Entre a la página de A&L y toque «Crear mi cuenta». Escriba su nombre, su correo y su teléfono. Elija una contraseña y toque «Continuar». Si quiere, agregue su dirección en México. Después toque «Crear mi cuenta».
- **03 · Su número de casillero:** Listo. Este es su número de casillero. Apúntelo.
- **04 · Confirme su correo:** Le llega un correo. Ábralo y toque «Confirmar mi correo». Confirme en la página, y su cuenta queda activa.
- **05 · Entre a su cuenta:** Ahora entre con su correo y su contraseña. Aquí tiene siempre su número de casillero.
- **06 · Lleve su paquete:** Lleve su paquete a A&L y diga su número de casillero. Dé también el nombre y el teléfono de quien recibe en México.
- **07 · Rastree desde su cuenta:** Cuando lo recibimos, su paquete aparece en su cuenta. Abra el menú y toque «Mis cajas». Toque la caja que quiere ver. Ahí mira por dónde va, paso a paso.

### Camino 2 · En ventanilla

- **08 · Directo en ventanilla:** Segunda manera: directo en ventanilla. No necesita cuenta. Lleve su paquete, y el nombre y el teléfono de quien recibe en México.
- **09 · Guarde su recibo:** Le entregamos su recibo. Guárdelo bien. Trae un código y su número de rastreo.
- **10 · Rastree con la cámara:** Para rastrear, apunte la cámara de su teléfono al código y toque el aviso. Y listo: ya ve dónde está su carga.
- **11 · Rastree con su número:** También puede entrar a la página, escribir su número y tocar «Rastrear». Si no lo tiene, pídalo en ventanilla.
- **12 · Rastree desde su correo:** Si deja su correo, ahí le llega su número, con un botón para rastrear. También recibe una invitación para activar su cuenta.

### Final

- **13 · Dónde va su carga:** Así ve cada etapa. Está en bodega. Ya está en el camión. Va en camino a México. Ya llegó a México. Y ya fue entregada.
- **14 · Cierre:** Con su cuenta o en ventanilla, siempre sabe dónde va su carga. A&L Trucking Logistics, de Estados Unidos a México.

## Lo que el dueño debe confirmar

- [ ] **Dirección de la bodega en USA:** el cliente lee «por confirmar» al registrarse y en su panel. En el video se ocultó.
- [ ] **Teléfono de A&L** para el cierre.
- [ ] **Quién avisa cuando llega la carga:** el sistema solo le escribe al cliente que tiene correo, y nunca a quien recibe.
- [ ] **Si quien recibe debe llevar identificación** y si hay entrega a domicilio.

## Antes de la versión final

- [x] Desplegar el rastreo por recibo, el código QR, el botón del correo y la hora de Chicago (2026-12-26).
- [ ] Aprobar este guion y el borrador.
- [ ] Generar la voz (requiere aprobación: 1.637 caracteres, unos 821 créditos de ElevenLabs).
- [ ] Imprimir un recibo en la impresora térmica y leer el código con un iPhone y un Android.
- [ ] Al publicar, citar el modelo del camión: «FREIGHTLINER CASCADIA» de liebherr996litronic (Sketchfab), CC BY 4.0.
