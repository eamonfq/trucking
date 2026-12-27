# Flujo del cliente, recorrido y mapeado para el video

_Recorrido el 2026-12-26 con la versión de producción (`4923042`), en local, sobre la base aislada `ayl_recorrido` (configuración y almacenes reales, clientes ficticios). Capturas en `.local/recorrido-cliente/`, sin versionar._

## Qué camino mostrar

De los 88 clientes de producción, 64 no tienen correo y solo 3 activaron su cuenta. Freddy decidió el 2026-12-26 que el video enseñe los **dos caminos**: registrarse en el sitio, entrar y rastrear; y llegar directo a ventanilla. El guion vigente es docs/guion-video-clientes.md; la columna «Escena del guion» de abajo se refiere a la versión anterior, solo de ventanilla.

## Mapa para el video principal

| # | Qué hace la clienta | Qué pasa en A&L | Qué ve en el rastreo | Escena del guion |
|---|---|---|---|---|
| 1 | Apunta el nombre y el teléfono de quien recibe en México | — | — | 1 y 2 |
| 2 | Deja sus cajas en el mostrador; no necesita correo | Alta de cliente, destinatario y medidas; una etiqueta por caja | «Tu carga está en nuestra bodega.» | 3 |
| 3 | Recibe y guarda su recibo; el precio está en su factura | Recibo térmico con código QR y número grande al pie | — | 4 |
| 4 | Rastrea: cámara al código, número recibido por correo o número pedido en ventanilla | Si dejó correo, le llega el número `BX-…` | La etapa en la que va | 5, 6 y 7 |
| 5 | Vuelve a mirar cuando quiere | Se escanea cada caja al subirla al camión | «Tu carga ya está en el camión.» | 8 |
| 6 | Igual | Camión despachado; cruce de frontera | «Tu carga va en camino a México.» (el cruce no cambia nada) | 8 |
| 7 | Avisa a su familiar | Se escanea la descarga en la bodega de México | «Tu carga ya llegó a México.» | 8 |
| 8 | Su familiar recibe las cajas | Entrega caja por caja, con el nombre de quien recibe | «Tu carga ya fue entregada.» | 9 |

- Si quedó saldo, el sistema bloquea la entrega hasta cobrarlo. No sale en el video.
- Si las cajas viajan separadas: «Tus piezas van en etapas distintas.», con el estado de cada una.
- El guion coincide con el sistema. La escena 8 depende de una respuesta del dueño: el sistema **no avisa** a quien recibe, ni a la clienta si no tiene correo.

## Fallas encontradas

**Corregidas y desplegadas el 2026-12-26** (`0493118`): 1, 2, 3 y 7.

### Graves
1. **El registro mezcla los datos.** Al pasar al paso 2, «Calle» aparece con el nombre, «Número exterior» con el apellido, «Colonia» con el correo y «Código postal» con el teléfono. El teléfono no cabe en el código postal y el registro se bloquea; si se borra solo ese campo, la dirección se guarda mal. En producción, 2 de las 10 direcciones guardadas tienen ese patrón. Causa: `register-form.tsx` reutiliza los mismos campos entre pasos (falta un `key` por paso).
2. **Entregas no muestra quién recibe.** Dice «Sin destinatario asociado» en toda caja del mostrador, aunque el destinatario se registró en recepción. Causa: `admin/entregas/page.tsx` solo mira el envío y no `box.recipientSnapshot`.
3. **Las fechas y horas salen en UTC.** Una recepción de las 9:17 p. m. del 26 aparece como 3:17 a. m. del 27, en el rastreo, el panel y el recibo. Desde las 6 p. m. de Chicago sale el día siguiente. Causa: `timeZone: "UTC"` en `utils/format.ts`; el recibo imprime la fecha UTC aparte.

### Medias
4. **Dirección de bodega sin definir:** al registrarse y en su panel, el cliente lee «Dirección de bodega en USA por confirmar» junto a la indicación de usarla en sus compras (`config/company.ts`).
5. **Cuenta duplicada:** si una clienta del mostrador se registra en la web con el mismo teléfono, recibe otro casillero y no ve sus cajas.
6. **Crear envío desde el panel falla** («Selecciona un destinatario con dirección vigente.») si el destinatario se registró sin dirección, aunque se elija recoger en sucursal.
7. **El botón de los correos pide contraseña:** «Ver mis paquetes» lleva al panel, no al rastreo público. El número sí llega, en el asunto. Quien no activó su cuenta no puede entrar.
8. **«Guardar recepción» se apaga sin explicar** que falta el destinatario (ya anotado en progreso.md).

### Menores
- El ejemplo de teléfono es de Guatemala (`+502`), en el registro y en el alta del mostrador.
- «Acepto los términos y el aviso de privacidad» no enlaza a ningún texto.
- La portada y «Cómo funciona» muestran lenguaje técnico («cola de correos», «Resend», «configuración de despliegue»).
- El correo de recepción dice `pendiente-pago-destino` y el de avance `en-frontera`; el historial de la factura muestra el identificador interno del empleado.
- Se emite una factura por caja: tres cajas, tres facturas y un recibo más largo.
- El almacén de Jalisco tiene como dirección «direccion 1» y el de Michigan no tiene.

## Preguntas para el dueño
- **Precios:** la misma caja cuesta distinto según la modalidad. Precio fijo y por volumen: Small 80 y 36.48; Medium 110 y 91.20; Large 180 y 118.56; X Large 230 y 182.40; Cubo 260 y 262.66 USD. ¿Cuál se cobra? No afecta al video, que no muestra precios (decidido el 2026-12-26).
- ¿Quién avisa a la clienta y a su familiar cuando la carga llega?
- ¿Se recoge siempre en bodega o también hay entrega a domicilio? ¿Piden identificación?

## Qué no se probó
Cobro con Clover, envío real de correos, impresora térmica y lectura del código QR con teléfonos reales.
